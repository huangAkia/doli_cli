# 事实笔记：openapi-mcp-gateway（数据面候选/已选定）

> 采集日期：2026-10-31。来源：仓库 README（master）与源码目录树，未跑实例。
> 仓库：https://github.com/mroops0111/openapi-mcp-gateway · MIT · Python 3.11+ · PyPI 包同名 · 7★
> 创建 2026-04-18，最近推送 2026-10-26（活跃）。
> **一句话**：一个 YAML 文件把多个 OpenAPI/Swagger 文档挂成多个 MCP server 进程，每个 API 有独立
> `/{name}/mcp` 端点与独立上游鉴权；支持 tool shaping（改参数/改请求/改响应，JSONata）、
> 动态暴露（三个 meta-tool）、资源提升、FastAPI 进程内挂载。

## 1. 运行与配置

- `uvx openapi-mcp-gateway --spec <openapi-url> --name petstore` → `http://127.0.0.1:8000/petstore/mcp`。
- 配置文件 `servers.yml`（Docker 镜像把 `/config` 只读挂载），**启动时一次性加载**；合并顺序
  默认值 → YAML → CLI → `Gateway.run(...)` kwargs。`${ENV_VAR}` 在**请求时**解析。
- 顶层字段：`host`/`port`/`url`/`transport`（streamable-http|stdio|sse）/`dns_rebinding_protection`
  /`store`（memory|redis，Redis 只存 OAuth 令牌与客户端注册，**不存 MCP 会话**）/`logging`/`servers[]`。
- 每 server 字段：`name`、`path_prefix`（默认 `/{name}`）、`spec`（本地路径或 URL，JSON/YAML）、`base_url`、
  `auth.*`、`policy.allow/deny`、`timeout`、`headers`、`instructions`、`exposure.style`（static|dynamic）、
  `exposure.promote_resources`、`operations`（按 operationId 的 `x-mcp-integration` 覆盖）。
- 配置错误**启动即拒**（未知键、JSONata 表达式错、allow/deny 匹配不到任何 operation 都会报）。

## 2. 端点形态（关键）

- **每个 server 一个端点**：`/{name}/mcp`（或 `path_prefix`）。**没有跨 server 的聚合 `/mcp`**。
- 传输：Streamable HTTP / stdio / SSE(已弃)。
- OAuth 相关路由按 server 前缀注册：`/{name}/.well-known/oauth-protected-resource`、
  `/{name}/.well-known/oauth-authorization-server` 等（用 `mcp.server.auth.routes` 的
  `create_auth_routes` / `create_protected_resource_routes`），另有 `/health`。
- **没有发现任何管理/配置 HTTP API**：`app.py` 只注册 OAuth/discovery/health/MCP mounts，无
  `/admin`、`/config`、热重载、watch 机制。改 spec / 改 policy = 改 YAML + 重启进程。

## 3. 鉴权：一次 `auth:` 同时决定两件事

| `auth.type`/`auth.flow` | MCP 端点（入站） | 上游凭据 |
| --- | --- | --- |
| `none` | 开放 | 无 |
| `bearer` / `api_key` | **开放** | 配置里的一把固定 token，所有调用者共用 |
| `passthrough` | **开放** | 调用者自己的 header 原样转发（仅用于 FastAPI 进程内集成） |
| `oauth2` + `client_credentials` | **开放** | 网关自己换一把服务令牌，共用 |
| `oauth2` + `authorization_code` | **网关自己就是授权服务器**（逐用户发 MCP access token） | 逐用户上游 token（网关代取） |
| `oauth2` + `token_exchange` | **外部 IdP 是授权服务器**，校验 JWT 签名 + `aud` + `required_scopes` | 从调用者令牌换出的逐用户 token |

- 只有后两种在 MCP 端点上做了入站校验；其余模式等于「谁能连到端口谁就能用」。README 自己写明
  这类模式只适合 localhost/内网。
- 令牌策略符合 MCP 规范：入站令牌只用于本端点，上游另取一把，不做 token passthrough；
  `passthrough` 是显式例外（仅 FastAPI 进程内，同 audience）。
- 支持 RFC 8707 `resource` / Auth0 `audience`、RFC 9207 `iss` 校验、RFC 9728 PRM。

## 4. 授权/可见性能力（离「按 key 的三级授权」有多远）

- `policy.allow/deny`：**启动期**按 `METHOD /path` glob 或 `operationId` glob 过滤 operation 集合。
  是**每 server 一份**，不是每 key、不是每用户；**无字段维度**。
- Tool shaping（每 operation 一份，启动期固定）：
  - `tool.name/description` 改名改描述；
  - `params` + `params_strategy`（merge|replace）：每参数可 `hidden` / `required` / 改默认与描述；
  - `request` / `response`：JSONata 表达式，可整段重写上游请求、投影上游响应（**这正是字段级裁剪的
    表达力，但作用域是「该 server 的所有调用者」**）；
  - `media`：把 base64 字段提升成 content block。
- 动态暴露 `exposure.style: dynamic`：三个 meta-tool `list_operations` / `get_operation` /
  `call_operation`，适合上千 operation 的 spec。`static` 则一 operation 一 tool。
- `promote_resources: true`：把「无必填非 path 参数」的 GET 提升为 MCP resource。
- FastAPI 集成：`@mcp_tool` 装饰路由，进程内 ASGI 直连（免第二份 spec）。

## 5. 与本系统需求的差距（决定性）

| 需求 | 网关现状 | 结论 |
| --- | --- | --- |
| 单一聚合 `/mcp` + 工具前缀 | **每 app 一个 `/{name}/mcp`** | 不一致：要么接受多端点，要么前置聚合层 |
| 静态 API key 作为 agent 凭据 | `bearer`/`api_key` 模式下 **MCP 端点开放**，key 只是上游凭据 | **不能满足**：需前置鉴权层，或用 OAuth2 流程 |
| key 生命周期（签发/过期/吊销/审批） | 无 key 实体，无管理 API | 必须由控制面 + 边缘层实现 |
| 应用>接口>字段 三级授权 | 只有 server 级 allow/deny + 全局 shaping | **必须自建授权层**：字段维度无法表达 |
| 响应按调用者裁剪 | `response` JSONata 是全局的 | 同上 |
| 审计日志 | 只有 logging（text/json），无调用审计表 | 必须由边缘层或控制面记录 |
| 配置动态更新（管控后台→网关） | **无配置 API/热重载**，YAML 启动加载 | 需「写 YAML + 重启」或 fork 加 API |
| MCP 2026-07-28 无状态核心 | 用官方 Python SDK 的 auth routes；README 引 2025-11-25 授权章 | 版本支持需实测（待 research 票） |

## 6. 对架构的直接含义

1. **网关角色应降为「spec → MCP tools 的编译/执行引擎」**：它擅长把 OpenAPI 变成带 shaping 的 MCP
   server，不擅长按调用者授权。
2. **三级授权 + key 鉴权 + 审计必须落在网关前面的一层**（暂称「hub 边缘层」）：agent → 边缘层
   （校验 key、按 key 裁剪 tools、按 key 收窄 inputSchema、按 key 投影响应、写审计）→ 网关
   `/{app}/mcp` → 上游应用。边缘层是我们自己写的，网关保持上游原样（可升级）。
3. 若坚持「单一 `/mcp`」，边缘层同时承担聚合与工具前缀（`app__op`）；否则放弃单端点决策，
   每个应用一个地址 + 一把 key 的 scope 限定到应用集合。
4. **配置下发**两条路：(a) 控制面写 YAML 到网关共享卷 + 重启/滚动更新（简单、有中断）；
   (b) fork 网关（MIT）加 `PUT /config` + 热重建 mount（复杂、要跟随上游演进）。
   推荐 (a)，把「分钟级生效」作为验收口径；或 (a) + 后续再 (b)。
5. 字段级策略的**表达力来源**可以借用网关的 `params.hidden` + JSONata `response`：边缘层按 key 生成
   每 key 的 shaping 片段？——不可行（shaping 启动期固定）。所以字段裁剪只能在边缘层做
   （请求侧校验参数、响应侧投影），网关的 shaping 仍负责「把 spec 变好用的工具」。

## 7. 未验证 / 待查

- 实际跑起来时用的 MCP 协议版本（`initialize` 还是 `server/discover`）与 `cacheScope` 行为。
- `token_exchange` 模式下，能否给不同 key 不同 `required_scopes`（README 只给每 server 一份）。
- 多副本 + 共享 YAML 卷时的重启编排（无配置 API，滚动更新是否会导致端点短暂 404）。
- 是否已有 issue/PR 讨论 config API 或 API key 认证（未查 issues）。