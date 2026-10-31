# MCP 协议事实笔记：多应用 MCP 服务中心（mcp-hub）

> 目的：为「多应用 MCP 服务中心」（应用 API 注册 → 用户/Key → 应用>接口>字段授权 → 对外 MCP 端点）
> 提供一手协议事实，避免设计建立在对 MCP 的旧印象上。
>
> 采集日期：2026-10-31。来源均为一手规范/官方文档（链接见文末）。
> 结论先行：**最新规范是 2026-07-28，核心协议已改为无状态**；旧的「initialize + Mcp-Session-Id 会话」
> 已从核心移除。任何仍按 2025-06-18 会话模型设计的 hub 都会和最新客户端对不上。

## 1. 版本与代际

| 版本 | 关键形态 |
| --- | --- |
| 2024-11-05 | HTTP+SSE 传输（已废弃） |
| 2025-03-26 | 引入 Streamable HTTP |
| 2025-06-18 | initialize 握手 + Mcp-Session-Id 会话 + GET SSE 流 + Last-Event-ID 续传 |
| 2025-11-25 | 上一版 |
| **2026-07-28（latest）** | **无状态核心**：删除会话与 initialize，每请求自带 `_meta` |

2026-07-28 主要变更（[changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog)）：

1. 删除协议级会话与 `Mcp-Session-Id`；`tools/list` 等列表接口不再随连接变化。
2. 删除 `initialize`/`notifications/initialized`。每个请求在 `_meta` 携带
   `io.modelcontextprotocol/protocolVersion`、`.../clientCapabilities`（`clientInfo` SHOULD）。
   版本不匹配返回 `UnsupportedProtocolVersionError`。
3. 新增 `server/discover`（**服务器 MUST 实现**）：宣告支持的版本、能力、身份。
4. HTTP GET 流与 `resources/subscribe` 被 `subscriptions/listen` 取代（一条长 POST 响应流）。
5. 删除 `ping`、`logging/setLevel`、`notifications/roots/list_changed`。
6. tasks 移出核心，成为官方扩展（`io.modelcontextprotocol/tasks`）。
7. 引入 MRTR（多轮往返）：服务器需要用户输入时返回 `InputRequiredResult`
   （`resultType: "input_required"` + `inputRequests`），客户端带 `inputResponses` 重试原请求，
   JSON-RPC `id` 必须不同。
8. 所有 result 必带 `resultType`（`"complete"` / `"input_required"`）。
9. 删除 SSE 续传与重投递（`Last-Event-ID` 无效）。

## 2. Streamable HTTP（2026-07-28）

来源：[spec/2026-07-28/basic/transports/streamable-http](https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/docs/specification/2026-07-28/basic/transports/streamable-http.mdx)

- 单一 **MCP endpoint**，**只接受 POST**；GET/DELETE 返回 405。旧客户端发 `Mcp-Session-Id`/`Last-Event-ID` 时忽略。
- 每个 JSON-RPC 请求 = 一个新 POST；客户端 MUST 发 `Accept: application/json, text/event-stream`。
- 响应二选一：`application/json` 单对象，或 `text/event-stream`（请求级 SSE，含 progress 等
  request-scoped 通知，最后以 response 结束）。
- 服务器 MUST 校验 `Origin`（防 DNS rebinding），非法返回 403；本地部署 SHOULD 只绑 127.0.0.1。
- **请求元数据头（MUST）**：`MCP-Protocol-Version`（与 body `_meta.protocolVersion` 一致）、
  `Mcp-Method`（= body.method）、`Mcp-Name`（= `params.name` 或 `params.uri`，仅 tools/call、
  resources/read、prompts/get）。
  - 头与 body 不一致 → `400` + JSON-RPC 错误码 **-32020 `HeaderMismatch`**。
  - 不支持的版本 → `400` + `UnsupportedProtocolVersionError`；未知方法 → `404` + `-32601`。
  - 头值含非 ASCII/控制字符时用 Base64 哨兵：`=?base64?...?=`。
- `x-mcp-header`：工具参数可在 inputSchema 里标注，被镜像为 `Mcp-Param-{Name}` 头；
  仅允许 string/integer/boolean、静态可达（纯 properties 链）、不得放敏感值（头对中间层可见）。
  **客户端 MUST 拒绝**违反约束的工具定义（从 tools/list 结果中剔除）。
- 注意：按镜像头做路由/限流的中间层，SHOULD 先确认请求声明了需要头-体校验的新版本，否则不信任头值。

## 3. tools（2026-07-28）

来源：[spec/2026-07-28/server/tools](https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/docs/specification/2026-07-28/server/tools.mdx)

- `tools/list`：**MUST 返回「当前对该请求客户端可用的工具集」；该集合 MAY 随请求所带授权变化**
  （规范原文：may vary by the authorization presented on the request）。
  但 **MUST NOT** 随连接变化、也 **MUST NOT** 因同连接上其他请求而变。→ 按 Key 裁剪工具列表有明文依据。
- 列表结果带 `ttlMs` + `cacheScope`（`"public"`/`"private"`，CacheableResult）。**按 Key 裁剪时必须
  `cacheScope: "private"`**，否则共享缓存可能把 A 的可见清单给 B。
- SHOULD 以确定性顺序返回工具（利于客户端缓存与 prompt cache）。
- 名字约束（SHOULD）：1–128 字符；仅 `A-Z a-z 0-9 _ - .`；单服务器内唯一；
  聚合网关应做前缀去歧义（如 `app__tool`），`serverInfo.name` 不保证唯一。
- `inputSchema`/`outputSchema`：默认 JSON Schema 2020-12，允许任意关键字（2026-07-28 放宽）；
  `inputSchema` MUST 是合法 JSON Schema 对象；无参数推荐 `{"type":"object","additionalProperties":false}`。
- `outputSchema` 存在时：服务器 MUST 返回符合它的 `structuredContent`（任意 JSON 值），
  客户端 SHOULD 校验；`structuredContent` 与「LLM structured outputs」无关。
- annotations（`readOnlyHint`/`destructiveHint`/`idempotentHint`/`openWorldHint` 等）对客户端是**不可信**的，
  除非服务器可信（规范 Warning）。→ 授权与风控不能只依赖 annotation。
- 服务器 MUST：校验全部输入、访问控制、限速、清洗输出。客户端 SHOULD：敏感操作求用户确认、
  调用前展示参数、超时、记录审计。
- 无协议级会话后，「跨调用状态」只能由服务器签发**显式 handle** 作为普通工具参数传递
  （如 `basket_id`）；handle 是名字不是能力，每次调用仍要校验授权，需透明、有界生命周期。

## 4. 授权（OAuth）

来源：[spec/2026-07-28/basic/authorization](https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/docs/specification/2026-07-28/basic/authorization/index.mdx)、
[security-considerations](https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/docs/specification/2026-07-28/basic/authorization/security-considerations.mdx)

- 授权对 MCP 是 **OPTIONAL**；一旦支持，HTTP 传输 **SHOULD** 符合该规范（OAuth 2.1 子集）。
- 角色：MCP server = OAuth 2.1 **resource server**；MCP client = OAuth client；AS 可同域或独立。
- MCP server **MUST** 实现 RFC 9728 Protected Resource Metadata；AS MUST 提供 RFC 8414 或 OIDC Discovery。
- 客户端注册：优先 **Client ID Metadata Documents**（2026-07-28 新增），DCR（RFC 7591）**已废弃但保留兼容**。
- 客户端 MUST 在授权请求与令牌请求都带 RFC 8707 `resource` 参数（= MCP server 的 canonical URI）。
- 令牌用法：`Authorization: Bearer <token>`，每个请求都带；**MUST NOT 放 query string**。
- 服务器 MUST 校验令牌是为**自己**签发的（audience），无效/过期 → 401；scope 不足 → 403 +
  `WWW-Authenticate: Bearer error="insufficient_scope", scope="..."` + `resource_metadata`。
- **MCP server MUST NOT 接受或中转任何其他令牌**（原文：MUST NOT accept or transit any other tokens）；
  若服务器要访问上游 API，上游令牌必须另行签发，**MUST NOT** 把 MCP 客户端令牌透传上游。
- 静态 client ID 的 MCP 代理 MUST 对每个动态注册客户端取得用户同意（confused deputy）。

## 5. MCP Registry（官方）

来源：[registry/about](https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/docs/registry/about.mdx)

- 官方 Registry 仍是 **preview**，是公开 MCP 服务器的中心化**元数据**仓库：
  `server.json`（反向 DNS 名、远程 URL/包位置、执行说明、描述与能力）+ 命名空间所有权校验（GitHub/DNS/HTTP）。
- 面向**下游聚合器/市场**的 REST API；**不支持私有服务器**；官方代码库**不为自托管设计**。
- → 私有企业 hub 不落在官方 Registry 的范围内；hub 需要自己的「能力注册表」，Registry 只能作为
  未来对外分发 remote server 元数据的补充。

## 6. 先例：MCPJungle（自托管 MCP 网关）

来源：[MCPJungle README](https://raw.githubusercontent.com/mcpjungle/MCPJungle/main/README.md)（2026-04 版文档）

- 单端点 `/mcp`（Streamable HTTP）；工具规范名 `<server>__<tool>`（双下划线）。
- **Tool Groups**：可只暴露子集工具，并给出组专属端点 `/v0/groups/<name>/mcp`。
- 工具/服务器可全局 enable/disable；上游认证支持静态 bearer token / 自定义 headers；**客户端 OAuth 尚未支持**。
- enterprise 模式：admin 用户 + 普通 user + **MCP client 实体**（每个 client 一把 access token，
  `allowed_servers` 服务器级 ACL）；默认拒绝，需显式 allow。
- SQLite/Postgres；OTel metrics；stateless 调用为主、可选 stateful 连接避免冷启动。
- 差距（正是本需求的差异化）：**没有 应用>接口>字段 三级授权**、没有字段级响应裁剪、
  key 生命周期（过期/吊销/申请审批）弱、没有用户自助管理、无应用 API 注册表。

## 7. 对本系统的直接设计含义

1. **hub 可以是完全无状态的**：每个请求带 key → 解析身份与授权 → 裁剪工具集 → 代理到上游应用。
   没有会话要持久化，水平扩展与重启都简单；「跨调用状态」用显式 handle（如操作票据）而不是会话。
2. 按 key 裁剪 `tools/list` **有规范支撑**，但必须 `cacheScope:"private"`、确定性顺序、`ttlMs` 合理。
3. 工具体命名 `app__code`（如 `dolibarr__B0011`）符合用前缀去歧义的官方建议；注意 128 字符与
   `A-Za-z0-9_-.` 字符集。
4. 字段级授权在 MCP 协议里**没有原生表达**：
   - 请求侧：可按 key 生成**不同的 inputSchema**（allowed 字段子集，配合 `additionalProperties:false`），
     服务端仍须二次校验（schema 只是声明）。
   - 响应侧：服务端做投影/裁剪，`outputSchema` 与 `structuredContent` 保持一致；若按 key 动态裁剪，
     outputSchema 也会成为权限信息载体，需决定「统一通用 schema + 运行时裁剪」还是「按 key 生成 schema」。
   - 结论：字段级授权是 hub **自己的策略引擎**，MCP 只负责把结果表达成工具 schema。
5. 静态 Bearer API key 在规范里是**偏离项**（规范要求 OAuth 2.1 子集），但业界网关普遍先这么做：
   风险由 HTTPS、key 不可入 URL、可过期/吊销、按 key scope、审计来兜。设计上应把「key 认证」与
   「OAuth 资源服务器」做成同一个鉴权中间件的两种实现，避免以后迁移重写。
6. **令牌/凭据边界**：agent 拿 hub 的 key；hub 用自持的应用凭据（DOLAPIKEY / cookie+CSRF）访问上游；
   **绝不把 agent 的 key 透传给上游**，也不把上游凭据回传给 agent（凭据不入模型上下文）。
7. 传输层合规清单（hub 自己必须做）：`Origin` 校验、`MCP-Protocol-Version`/`Mcp-Method`/`Mcp-Name`
   头-体一致性（-32020）、`server/discover`、`resultType`、`ttlMs`/`cacheScope`、限速、审计。
8. 审计与限速是规范级「MUST/SHOULD」，应作为 MVP 的一等公民（按 key × tool × 结果状态记录）。

## 8. 未验证 / 待查（留给 research 票）

- 2026-07-28 schema 中 ToolAnnotations 的确切字段与语义（本笔记仅凭记忆列出四个 hint，需以 schema.ts 校验）。
- 官方 ext-auth 扩展仓库目前定义了哪些授权扩展（与「API key 作为 OAuth 之外的方案」的关系）。
- MCP 网关同类项目的字段级授权实现（ContextForge/ToolHive 等）——本笔记只核实了 MCPJungle。
- `subscriptions/listen` 在 hub 场景是否值得实现（多应用变更通知 → agent 侧缓存失效）。

## 9. 来源

- https://modelcontextprotocol.io/specification/latest （= 2026-07-28）
- https://modelcontextprotocol.io/specification/2026-07-28/changelog
- https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/docs/specification/2026-07-28/basic/transports/streamable-http.mdx
- https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/docs/specification/2026-07-28/server/tools.mdx
- https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/docs/specification/2026-07-28/basic/authorization/index.mdx
- https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/docs/specification/2026-07-28/basic/authorization/security-considerations.mdx
- https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/docs/registry/about.mdx
- https://raw.githubusercontent.com/mcpjungle/MCPJungle/main/README.md