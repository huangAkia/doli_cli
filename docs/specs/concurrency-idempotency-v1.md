# 并发与幂等规格 v0（provisional）

> 状态：**provisional**（2026-10-31）。依据票 #11 的五项推荐 + PRD v1 §6.3/§7/§12。
> 签字前可施工；`provisional` 不得删除（见 `docs/workflow/human-decision-points.md`）。

## 1. 范围

| 场景 | 在哪发生 | 失败长什么样 | 本文对策 |
|---|---|---|---|
| S1 同一写工具被重放 | agent 超时重试 / 用户双击 | 上游建出两条单据 | 请求级幂等键 |
| S2 `guard()` 先读后写之间状态变了 | 边缘层→网关→上游三步 | 改到了不该改的状态 | 乐观锁 + 冲突重读 |
| S3 授权矩阵两人同时编辑 | 控制面 | 后写覆盖先写 | `If-Match` + 409 |
| S4 确认令牌被重放 | MRTR 确认流程 | 一次确认执行两次写 | 令牌一次性 + TTL |
| S5 迁移不可回滚 | 部署 | 回滚后库与代码不一致 | 迁移必须可逆并进 G3 |

非目标：跨进程分布式事务、上游侧的强一致（Dolibarr 不提供）、消息队列重投递语义。

## 2. S1 请求级幂等键

**键**：`idem = sha256(key_id || "\n" || tool_name || "\n" || canonical_args_hash)`，取十六进制全串。

**规范化**（`canonical_args_hash`）：① JSON 对象键按字典序；② 数字转字符串后去尾零、`-0`→`0`；③ 字符串先 NFC 归一化；④ `null` 与"不传"**视为不同**（`null` 表示显式清空，见 PRD §7）；⑤ 数组保序；⑥ 布尔小写。

**存储**：PG 表 `idempotency(key text primary key, key_id uuid, tool_name text, request_hash text, status text, response_json jsonb null, error_json jsonb null, created_at timestamptz, expires_at timestamptz)`，`expires_at = created_at + 24h`。

**流程**（写工具，且 `risk ∈ {write, destructive}`）：
1. 算 `idem`；`INSERT ... ON CONFLICT DO NOTHING` 抢坑。抢到 → 执行；没抢到 → 读已有行。
2. 已有行 `status=in_flight` 且 `age < 60s` → 返回 `-32603` `{family:"internal", retryable:true}`（另一次请求正在跑，别同时打上游）。
3. 已有行 `status=done` → 直接回放 `response_json`/`error_json`，审计记 `duplicate=true`。
4. 执行完写回 `status=done` + 结果快照（响应体 ≤64KB 存原文，超限只存 `{truncated:true, summary}`）。
5. 调用方想强制重放（改了参数）不需要新语义——参数变了 `idem` 自然不同。

**不引 Redis**：单 PG 唯一索引足够；24h 后由定时任务按 `expires_at` 清理。

**只读工具不做幂等键**（幂等天然成立，避免无谓写入）。

## 3. S2 `guard()` 三步与 TOCTOU

现状（`dolibarr-domain.mjs`）：先读实时状态 → 判状态机是否允许 → 执行 → 再读回确认。中间窗口可被并发改状态。

对策（按优先级）：
1. **乐观锁优先**：上游实体若有版本字段（Dolibarr 的 `date_modification`/`tms`）→ 执行请求带上读取时的值做条件；上游不认版本时，用"读回比对"兜底：执行后读回，若状态不是从 `A` 变到 `B` 的预期路径，返回 `-32602 {reason:"conflict"}` 并审计 `state_conflict`。
2. **本地锁**：同 `(app, collection, object_id)` 在边缘层做进程内互斥（v1 单实例，够用）；多实例阶段换成 PG advisory lock（`pg_try_advisory_xact_lock(hashtext(obj))`）。
3. **冲突重读**：命中冲突时重读一次状态再判；最多 2 次，仍冲突返回 `-32602` 并提示"重新读取后再试"。

**不做**：把状态机判定搬到上游 SQL 层（上游不提供钩子）。

## 4. S3 授权矩阵并发（控制面）

- 矩阵/策略文档的每次读返回 `ETag: sha256(内容规范化)`。
- `PUT` 必须带 `If-Match`；不匹配 → `409`，body 给 `current_etag` + 当前内容摘要；前端提示"别人刚改过，重新加载"。
- 矩阵保存成功后**版本号 +1** 并入审计（谁、旧 etag、新 etag）。
- 边缘层快照里带 `grant_version`；确认令牌绑定该版本（见 S4），矩阵升级后旧令牌自动失效。

## 5. S4 确认令牌（MRTR）

- 生成：`token = 32 字节随机 → base64url`，只存 `sha256(token)` 到 PG；明文只回给调用方一次。
- 绑定：`(key_id, tool_name, args_hash, grant_version)`，四者任一变化即不匹配。
- 生命周期：`expires_in = 600s`；消费时 `UPDATE confirm_token SET consumed_at=now() WHERE token_hash=$1 AND consumed_at IS NULL AND expires_at>now() RETURNING id` —— 单语句原子，零行即视为重放或过期。
- 结果：过期/重放 → `-32002` 并给新的 `confirm_token`（不报错式拒绝，让 agent 能继续）。

## 6. S5 迁移可逆

- 每个 Alembic 迁移必须实现 `downgrade()`，且 CI 执行 `upgrade head → downgrade -1 → upgrade head`（G3 第 5 项）。
- 破坏性变更（删列/改类型）拆两段：先加新列双写 → 数据回填 → 后一次删除旧列（两次发布之间可回滚）。
- 数据回填脚本必须幂等（`WHERE 新列为空`）。

## 7. 审计字段（与本文相关）

`audit_event` 增列：`idempotency_key`（命中回放时可查）、`duplicate boolean`、`state_conflict boolean`、`grant_version int`、`confirm_consumed_at`。

## 8. 验收断言（并入 `docs/acceptance/m1-dolibarr-readonly.md` 的 M2 扩展）

- 同一写工具连发 2 次相同参数 → 上游只产生 1 条单据，第二次响应与第一次字节级等价（`sha256` 相等）。
- 制造状态竞争（两个请求同对象、不同目标状态）→ 恰好一个成功，另一个 `-32602 conflict`。
- 矩阵并发保存 → 后者 `409`，且服务端内容仍是前者那版。
- 确认令牌用两次 → 第二次 `-32002` 或 `-32602`（由实现选，须一致）。
- `downgrade -1` 后重跑 `upgrade head` 成功。

## 9. 待定（挂票 #11）

| 待定项 | 默认取值（待签字） |
|---|---|
| 幂等窗口 | 24 h |
| `in_flight` 超时 | 60 s |
| 结果快照上限 | 64 KB |
| 冲突重读次数 | 2 |
| 确认令牌 TTL | 600 s |
| 双写期长度 | 1 个发布周期 |
