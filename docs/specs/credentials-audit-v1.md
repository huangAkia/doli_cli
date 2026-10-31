# 凭据与审计规格 v0（provisional）

> 状态：**provisional**（2026-10-31）。依据票 #13 五项推荐 + PRD v1 §5/§12。
> 未签字项集中在 §8；签字前可施工，但不得删 `provisional` 标记。

## 1. 三类凭据，别混

| 凭据 | 持有者 | 用途 | 存储位置 | 能否轮换 |
|---|---|---|---|---|
| 控制台账号密码 | 人 | 登录控制面 | `users.password_hash`（bcrypt/argon2id） | 是（改密） |
| MCP API key | agent | 调 `/mcp` | `api_key.secret_hash`（HMAC-SHA256 + 服务端 pepper） | 是（滚动） |
| 上游系统凭据（如 `DOLAPIKEY`） | 网关 | 调上游 API | **只在 secret store / 环境变量**，YAML 里只出现引用名 | 是（双活切换） |

铁律：**上游凭据的明文永不进数据库、永不进日志、永不进 MCP 上下文**（PRD §12 第 6 条）。

## 2. API key 形态与校验

- 形态：`mcp_<key_id 8 字符 base32>_<secret 32 字符 base64url>`；`key_id` 可明文出现在审计里，`secret` 只显示一次。
- 存储：`api_key(key_id, user_id, name, secret_hmac, scopes..., created_at, expires_at, revoked_at, last_used_at)`；`secret_hmac = HMAC-SHA256(pepper, secret)`。
- 为什么不用 bcrypt：每次 `tools/call` 都要校验，bcrypt 成本会吃掉 800 ms 预算；HMAC + pepper 在"pepper 不在库里"前提下等价于不可离线爆破。
- 校验：先按 `key_id` 定位（O(1)），再**常量时间**比对 HMAC；`revoked_at IS NULL AND (expires_at IS NULL OR expires_at > now())`。
- 滚动轮换：同一 user 可有多把 key；新建 → agent 切过去 → 旧 key 吊销；**不提供"原地改密"**（无法通知旧 agent）。
- 吊销生效：边缘层快照 ≤60 s 刷新（PRD M3）；吊销同时还写一条 `audit_event(decision=revoke)`。

## 3. 上游凭据轮换（双活切换）

1. 在上游系统新建一个同权限 key，准备两个凭据引用名 `dolibarr.key.v1` / `dolibarr.key.v2`。
2. `PUT /admin/config?dry_run=true` 把 `auth.credential_ref` 改成 v2，校验通过后正式 PUT。
3. 观察 24 h（审计里 `upstream_status=401/403` 计数为 0）。
4. 网关 `POST /admin/reload` 生效（无需重建工具目录——凭据引用名不在工具 schema 里，属**只换引用**的变更）。
5. 删除 v1。

**轮换不改 `configVersion` 之外的任何东西**；若误改工具目录字段则必须重跑 dry_run 校验（见 `docs/research/control-plane-gateway-contract.md`）。

## 4. 日志脱敏

- 结构化日志只写白名单字段：`ts, level, request_id, key_id, user_id, tool, decision, reason_code, latency_ms, upstream_status`。
- **禁止**写入：`Authorization`/`Cookie`/`DOLAPIKEY` 任何形式的头、请求体原文、响应体原文、上游完整 URL。
- 错误对象统一走 `sanitize_upstream_error()`（白名单重建，见 `docs/specs/error-codes.md` §6）。
- 调试开关 `LOG_VERBOSE` 只允许在**本地**打开，启动时若检测到非 localhost 且 `LOG_VERBOSE=1` 直接拒绝启动。
- 应用日志保留 14 天（滚动 + 压缩）。

## 5. 审计 `audit_event` 字段口径

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | uuid | 主键 |
| `ts` | timestamptz | 服务端接收时间（非调用方时间） |
| `request_id` | text | 与错误 `data.request_id` 一致 |
| `key_id` / `user_id` | text / uuid | 谁调的 |
| `app` / `tool` | text | 调了什么 |
| `decision` | enum | `allow` / `deny` / `revoke` / `config_change` |
| `reason_code` | enum | 13 个，见 `error-codes.md` §7 |
| `args_hash` | text | `sha256(canonical_args)`，**NFC 归一化后** |
| `field_names` | text[] | 实际用到/请求的字段名（不含值） |
| `grant_version` | int | 授权矩阵版本 |
| `upstream_status` | int null | 上游 HTTP 码 |
| `latency_ms` | int | 端到端 |
| `duplicate` | bool | 幂等命中回放 |
| `ip` / `user_agent` | text | 来源指纹（截断 256 字符） |

- 分区：按天 `PARTITION BY RANGE (ts)`；保留 90 天，过期分区直接 `DROP`（比 DELETE 快且不膨胀）。
- 导出：`GET /admin/audit/export?...` 返回 CSV 流，字段与上表一致。
- **不可删改**：应用层不提供删除接口；只有 DBA 能做，且任何删除要在运维记录里留痕（PRD §12 第 9 条）。

## 6. 限速

| 维度 | 默认 | 超限响应 |
|---|---|---|
| key 级 | 60 次/分钟，突发 20 | `429` + `Retry-After: <秒>` |
| IP 级 | 300 次/分钟 | `429` |
| 全局上游并发 | 20 | 排队，超 5 s 返回 `-32603` `{retryable:true}` |

区分：**我方限速回 429（HTTP 层）**，**上游限速回 `-32603 upstream_rate_limited`（JSON-RPC 层）**——两者在审计里 `reason_code` 不同，便于定位是谁的锅。

限速计数在边缘层内存（单实例 v1）；多实例时换 PG 或 Redis，接口不变。

## 7. 清理任务一览

| 数据 | 保留 | 清理方式 |
|---|---|---|
| `audit_event` | 90 天 | 删分区 |
| `idempotency` | 24 h | 定时 DELETE + 索引 |
| `confirm_token` | 10 min（过期即无效） | 定时 DELETE 已过期 |
| 应用日志 | 14 天 | 日志轮转 |

## 8. 待定（挂票 #13 签字）

| 待定项 | 默认取值 |
|---|---|
| key secret `pepper` 存放位置 | 环境变量 `HUB_KEY_PEPPER`（部署时生成一次） |
| key 默认过期 | 90 天，可设永久（需 admin 显式勾选） |
| 审计保留期 | 90 天 |
| 应用日志保留 | 14 天 |
| key 级限速 | 60/min，突发 20 |
| IP 级限速 | 300/min |
| 上游并发上限 | 20 |

## 9. 验收断言

- 用同一把 key 连发 100 次只读调用：前 60 次成功、之后 `429`，`Retry-After` 存在。
- 吊销后 ≤60 s 内 401（M3），且审计出现 `decision=revoke`。
- `grep -rl "DOLAPIKEY" /var/log/hub/` 必须为空。
- 审计导出 CSV 的行数 = 期间调用数（含 deny）。
- 篡改 `args_hash` 前的参数空白字符不影响哈希（NFC + 规范化生效）。
