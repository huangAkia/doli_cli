# 错误码表 v0（provisional）

> 状态：**provisional**（2026-10-31）。依据 PRD v1 §6.2 与 `docs/research/mcp-hub-protocol-facts.md`。
> **哪些还待票 #12 签字**：① 超时预算分层（30/25/20 s）；② 上游状态映射的细分（尤其 404 与 409）；③ 错误信息脱敏白名单；④ 输入上限数值（256KB / 8KB / 数组长度）；⑤ `AMOUNT` 精度表达。
> 签字前本文可施工，但 `provisional` 标记不得删除——见 `docs/workflow/human-decision-points.md`。

## 1. 分层与责任

| 层 | 负责的错误 | 判定依据 |
|---|---|---|
| 边缘层（`apps/edge`） | 入站 key、工具可见性、字段授权、策略快照、限速、确认流程 | 持有 key→grant 快照 |
| 数据面网关（`vendor/openapi-mcp-gateway` + patch） | OpenAPI 入参校验、上游调用、上游错误 | 持有 OpenAPI 文档 |
| 控制面（`apps/api`） | 管理类 REST 的校验与并发冲突 | 只做表单/一致性校验 |

规则：**入站拒绝归边缘层，上游参数拒绝归网关**；同一个错误不要两层都包装（避免 `data` 嵌套两层）。

## 2. MCP（JSON-RPC）错误码

| 码 | MCP 含义 | 本项目触发条件 | 返回者 | `data` 形状 | 调用方动作 | 可重试 |
|---|---|---|---|---|---|---|
| `-32600` | Invalid Request | 协议版本不符、JSON-RPC 结构非法、HTTP 401 时的 key 无效 | 边缘层 | `{family:"protocol"}` | 修请求/换 key | 否 |
| `-32601` | Method or tool not found | 未知方法；工具不存在**或该 key 不可见**（不区分，避免枚举） | 边缘层 | `{family:"not_found"}` | 重新 `tools/list` | 否 |
| `-32602` | Invalid params | 未授权字段、缺必填、类型不符、超上限、上游参数错、资源不存在 | 边缘层（入站）、网关（上游） | `{family:"params", violations:[{field,reason}], upstream?:{status}}` | 按 `violations` 改参 | 改参后重试 |
| `-32603` | Internal error | 上游 5xx、超时、网关异常、策略刷新前置失败以外的内部问题 | 边缘层、网关 | `{family:"internal", upstream?:{status,timeout}, retryable:bool}` | 只读可重试 1 次；写先查状态 | 视 `retryable` |
| `-32001` | Policy unavailable | 授权快照缺失或超 10 min 未刷新 | 边缘层（同时返回 HTTP 503） | `{family:"policy", snapshot_age_s}` | 等待恢复，**不得**绕过 | 是（退避） |
| `-32002` | Confirmation required | 写操作命中 `policy=confirm` | 边缘层 | `{family:"confirm", confirm_token, expires_in_s, summary}` | 走 MRTR 确认后带 `confirm_token` 重发 | 确认后重试 |

`-32601` 的**不区分**是安全要求：若对未授权工具返回"无权访问"，agent 可借此枚举工具存在性（PRD §12 第 3 条）。

## 3. HTTP 层状态

| 状态 | 场景 | 附带头 | 说明 |
|---|---|---|---|
| `401` | key 缺失/格式错/已吊销/已过期 | `WWW-Authenticate: Bearer` | 不区分吊销与过期（防探测） |
| `429` | 超限速 | `Retry-After` | 同时返回 `-32002` 之外的 JSON-RPC 错误体 `-32603`? **否**——429 走 HTTP 层，body 为 `{family:"rate_limited", retry_after_s}` | 
| `503` | 策略不可用、网关不可达 | `Retry-After` | 与 `-32001` 同时出现；网关不可达时为 `-32603` |
| `409` | 控制面并发写冲突（`If-Match` 不匹配） | — | 仅控制面 REST |
| `422` | 控制面校验失败（spec 不通过、必填缺失） | — | 仅控制面 REST；body 返回 `dry_run` 原始错误列表 |

## 4. 上游状态映射

| 上游返回 | 映射为 | `violations[].reason` | 备注 |
|---|---|---|---|
| 400 / 422 | `-32602` | `upstream_invalid` | 透出上游 `error.message` 的**白名单化**版本 |
| 401 / 403 | `-32603` | — | 这是**我方凭据配置问题**，不是调用方错；不得提示"key 无效"（会误导 agent 换 key） |
| 404 | `-32602` | `resource_not_found` | 对象 id 不存在（Dolibarr 对不存在 id 常返回 404） |
| 409 | `-32602` | `conflict` | 并发/状态冲突；提示"重新读取后再试"（与票 #11 的乐观锁结论对齐） |
| 429 | `-32603` | `upstream_rate_limited` | `retryable:true`，`data.upstream.retry_after_s` |
| 5xx | `-32603` | `upstream_error` | 只读重试 1 次（指数退避 200 ms），写不重试 |
| 连接超时（>20 s） | `-32603` | `timeout` | `data.upstream.timeout=true` |
| 响应体非 JSON | `-32603` | `upstream_malformed` | 记审计，附上游 `content-type` |

## 5. `data` 结构约束

```json
{
  "family": "params|not_found|internal|policy|confirm|protocol|rate_limited",
  "violations": [{"field": "socid", "reason": "not_granted"}],
  "upstream": {"status": 502, "timeout": false, "retry_after_s": 3},
  "request_id": "req_7f3a9c",
  "retryable": false
}
```

- `request_id` 必现，与审计 `audit_event.request_id` 一致（用户报障时唯一抓手）。
- `violations` 最多 20 条，超出截断并在 `data.truncated=true` 标注。

## 6. 脱敏白名单（provisional，待 #12 签字）

**允许透出**：上游 `error.message`（截断 512 字符）、上游状态码、`request_id`、字段名（仅已授权字段）。
**禁止透出**：上游完整 URL 与查询串、任何 request header（`DOLAPIKEY`/`Cookie`/`Authorization`）、SQL 片段、堆栈、内部 IP/端口、其它字段名、其它对象 id。

实现方式：边缘层统一走 `sanitize_upstream_error()`，用白名单构造新对象而不是对原对象做删除（删除容易漏字段）。

## 7. 审计 `reason_code` 枚举

`not_granted` / `required_missing` / `type_invalid` / `too_large` / `tool_not_found` / `policy_unavailable` / `confirm_required` / `rate_limited` / `upstream_invalid` / `upstream_error` / `timeout` / `upstream_malformed` / `internal`。

审计只存 `reason_code` + 字段名 + `args_hash`，不存参数原文（PRD §12 第 8 条）。

## 8. 待定（挂票）

| 待定项 | 票号 | 影响 |
|---|---|---|
| 超时预算分层与各层动作 | 错误面（#12） | 本文 §4 超时行 |
| 404 / 409 是否要细分到 MCP 层 | 错误面（#12） | 本文 §4 两行 |
| 脱敏白名单是否再收紧（连字段名都不给） | 错误面（#12） | 本文 §6 |
| 输入上限数值 | 错误面（#12） | 本文 §2 `-32602` 触发条件 |
| 上游 429 时是否向调用方透出 `retry_after_s` | 错误面（#12） | 本文 §4 |
