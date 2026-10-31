# M1 只读验收 · 可执行形式

> 对应 PRD v1 §8。目标：**AI 或人都能照着跑，跑完能给出一份可归档的证据**。
> 适用范围：M1（Dolibarr 只读通道打通：接入 → key → tools/list 过滤 → tools/call 成功 → 越权被拦 → 失效降级 → 写操作确认）。
> 与 `docs/workflow/verification-gates.md` G4 的关系：本文件是 G4 的**用例来源**，G4 判据是"本文件全部用例有最近一次 `pass` 记录"。

## 0. 前置条件（缺任何一条都不许开始）

| # | 条件 | 自检命令 |
|---|---|---|
| P1 | 控制面/网关/边缘层/PG 已起 | `curl -fsS $HUB_URL/healthz` |
| P2 | Dolibarr 可达 | `curl -fsS -o /dev/null -w '%{http_code}' $DOLI_BASE/api/index.php/status` |
| P3 | Dolibarr spec 已导入并激活 | `curl -fsS -H "Authorization: Bearer $ADMIN_TOKEN" $HUB_URL/admin/apps` 里 `dolibarr.status=active` |
| P4 | 有两把 key：`readonly`（只授只读工具）与 `confirm`（授一个写工具且 `policy=confirm`） | 见 §0.1 |
| P5 | 能力清单实例已落盘（`specs/dolibarr/<ver>/capabilities.json`） | 因为用例里的工具名/字段名要从中取，**不允许凭空写** |

### 0.1 环境变量（写进 `docs/acceptance/runs/<date>.env.example`，真 key 不入库）

```bash
export HUB_URL=http://127.0.0.1:8080
export DOLI_BASE=http://127.0.0.1:30080
export ADMIN_TOKEN=<控制面管理 token>
export KEY_RO=<只读 key 明文>
export KEY_WRITE_CONFIRM=<需确认的写 key 明文>
export TOOL_READ=dolibarr__<只读工具码>      # 见能力清单实例，勿硬编码
export TOOL_WRITE=dolibarr__<写工具码>
export TOOL_DENIED=dolibarr__<本 key 未授权的工具码>
export FIELD_ALLOWED=<已授权字段名>
export FIELD_DENIED=<未授权字段名>
```

## 1. 用例 A1 — `tools/list` 按 key 裁剪

**目的**：验证 MCP 侧"看不见即拿不到"（PRD §7 规则 2）。

```bash
curl -fsS -X POST "$HUB_URL/mcp" \
  -H "Authorization: Bearer $KEY_RO" \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}' | tee /tmp/a1.json
```

期望（任一不满足即 fail）：

```bash
# 1) 只出现已授权工具
! grep -q "$TOOL_DENIED" /tmp/a1.json
# 2) 必填但未授权的字段不得出现在 inputSchema.required
# 3) 非必填未授权字段不得出现在 properties
```

**失败含义**：裁剪发生在生成期还是调用期没分清，或快照没按 key 生成。

## 2. 用例 A2 — 只读 `tools/call` 成功

**目的**：验证边缘层→网关→上游整条链路 + 响应只含授权字段（PRD §7 规则 4）。

```bash
curl -fsS -X POST "$HUB_URL/mcp" \
  -H "Authorization: Bearer $KEY_RO" -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d "{\"jsonrpc\":\"2.0\",\"id\":2,\"method\":\"tools/call\",\"params\":{\"name\":\"$TOOL_READ\",\"arguments\":{}}}" | tee /tmp/a2.json
```

期望：`result.isError != true`；`result.structuredContent` 或文本结果可解析为 JSON；**响应中不含 `$FIELD_DENIED`**（用 `grep -c` 断言 0 次）；审计新增一条 `decision=allow`。

## 3. 用例 A3 — 写操作需确认（MRTR）

**目的**：验证 `policy=confirm` 不会静默执行（PRD §7 规则 6）。

```bash
curl -sS -X POST "$HUB_URL/mcp" -H "Authorization: Bearer $KEY_WRITE_CONFIRM" \
  -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -d "{\"jsonrpc\":\"2.0\",\"id\":3,\"method\":\"tools/call\",\"params\":{\"name\":\"$TOOL_WRITE\",\"arguments\":{...}}}" | tee /tmp/a3.json
```

期望：`error.code == -32002`，`data.confirm_token` 存在；**上游未收到请求**（用 Dolibarr 侧访问日志或审计 `upstream_called=false` 断言）。
第二步：带 `confirm_token` 重发，期望成功且 `confirm_token` 复用返回 `-32602`（一次性）。

## 4. 用例 C1 — 越权被拦且审计可查（PRD §12 第 1/3 条）

```bash
# C1a 调用未授权工具 → -32601（不泄露存在性）
# C1b 构造含未授权必填字段的 arguments → -32602，violations[].reason=not_granted
# C1c 审计：curl -fsS -H "Authorization: Bearer $ADMIN_TOKEN" "$HUB_URL/admin/audit?request_id=<id>"
```

期望：C1a `-32601`；C1b `-32602` 且 `data.violations[0].field == $FIELD_DENIED`；C1c 审计 `decision=deny`、`reason_code=not_granted`、`args_hash` 存在而参数原文不存在。

## 5. 用例 D1 — 策略失效 fail-closed（PRD §12 第 10 条）

**步骤**：停掉策略刷新任务（或让快照时间戳回拨 >10 min），保留边缘层进程。

```bash
curl -sS -o /tmp/d1.json -w '%{http_code}\n' -X POST "$HUB_URL/mcp" \
  -H "Authorization: Bearer $KEY_RO" -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":5,"method":"tools/list","params":{}}'
```

期望：HTTP `503` 且 body `error.code == -32001`；**不得**返回 200 或使用旧快照放行。

## 6. 用例 E1 — 吊销 ≤60 s 生效（PRD M3）

```bash
# 1) 控制面吊销 KEY_RO（or 过期）
# 2) 立刻循环调用，记下首次返回 401 的时间差
for i in $(seq 1 12); do
  code=$(curl -sS -o /dev/null -w '%{http_code}' -X POST "$HUB_URL/mcp" \
    -H "Authorization: Bearer $KEY_RO" -H 'Content-Type: application/json' \
    -d '{"jsonrpc":"2.0","id":6,"method":"tools/list","params":{}}')
  echo "$(date +%s) $code"; sleep 5
done
```

期望：≤60 s 内从 `200` 变 `401`，且此后不再回到 `200`（快照回退不算通过）。

## 7. 用例 F1 — 上游故障时的错误面（配合 `docs/specs/error-codes.md`）

**步骤**：把 Dolibarr 停掉或指向不可达端口。

期望：`-32603` 且 `data.upstream.timeout` 或 `data.upstream.status` 存在；`data` 中**无上游 URL、无 `DOLAPIKEY`、无堆栈**（`grep -c DOLAPIKEY /tmp/f1.json` 必须为 0）；审计 `reason_code ∈ {timeout, upstream_error}`。

## 8. 判定与留档

- 每个用例产出两样：**命令原文 + 原始响应**（存 `docs/acceptance/runs/<date>/a1.json` 等），以及一行判定 `A1 pass`。
- 汇总表写进 `docs/acceptance/runs/<date>.md`：用例 | 结论 | 证据文件 | 执行人 | 时间 | 备注（失败必须写"卡在哪一层"）。
- **只有人能宣布 G4 通过**：人在 PR 或票里留 `gate: G4 passed by <人> @ <日期>`（见 `docs/workflow/human-decision-points.md` 第 9 类）。

### 8.1 `scripts/acceptance-m1.sh` 骨架（M1 落地时补齐断言）

```bash
#!/usr/bin/env bash
set -uo pipefail
mkdir -p "docs/acceptance/runs/$(date +%F)"
./scripts/acceptance/a1_list.sh && echo "A1 pass" || echo "A1 FAIL"
./scripts/acceptance/a2_readonly.sh && echo "A2 pass" || echo "A2 FAIL"
./scripts/acceptance/a3_confirm.sh && echo "A3 pass" || echo "A3 FAIL"
./scripts/acceptance/c1_denied.sh && echo "C1 pass" || echo "C1 FAIL"
./scripts/acceptance/d1_policy_down.sh && echo "D1 pass" || echo "D1 FAIL"
./scripts/acceptance/e1_revoke.sh && echo "E1 pass" || echo "E1 FAIL"
./scripts/acceptance/f1_upstream_down.sh && echo "F1 pass" || echo "F1 FAIL"
```

脚本**不自动宣布通过**：它只打印 pass/FAIL 并留证据，签字的仍然是人。

## 9. 未覆盖（明确写出来，避免误以为验收完整）

- 并发/幂等：等票 #11 结论（`docs/specs/concurrency-idempotency-v1.md`）。
- 超时预算与输入上限的具体阈值：等票 #12 签字。
- 审计字段口径与保留期、限速阈值：等票 #13。
- `cover:ui` 类能力的执行：M1 不含（PRD §2 非目标）。
