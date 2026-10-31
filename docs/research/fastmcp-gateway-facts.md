# 事实笔记：fastmcp / FastMCP Gateway（数据面候选）

> 用户架构建议（2026-10-31）：**`fastmcp-gateway` 承担 MCP 协议代理转发（数据面）**；`full-stack-fastapi-template` 只做管控后台（控制面），通过 API 驱动网关配置；**二者分离部署，不把网关逻辑塞进模板业务代码**。
> 本笔记核实：这个名字背后到底有什么，OSS 能做到什么，以及它对 mcp-hub 的直接含义。

## 1. 名字的三种所指（必须先分清）

| 所指 | 实情 |
| --- | --- |
| **FastMCP Gateway（官方/商业）** | Prefect 的**企业产品**（Horizon）：从 GitHub 部署 MCP server、私有 registry、SSO、**工具级 RBAC**、审计、可观测、把批准的工具"remix"成给团队/agent 专用端点。**不是开源库**，README 里作为 FastMCP 的商业延伸出现。 |
| **FastMCP（开源框架）** | `fastmcp`（PyPI，Prefect 维护，v4.x）。自带 `mount()` / `create_proxy()` / middleware / auth，**足以自己搭出网关**，见下。 |
| **社区同名小仓** | 如 `Ultrathink-Solutions/fastmcp-gateway`（Python, Apache-2.0, ~3 star, 2026 年活跃）——独立项目，非 Prefect 官方。 |

**结论**：库里没有一个叫 "fastmcp-gateway" 的官方开源组件；要么用商业 Horizon，要么用 FastMCP 的 proxy/composition + middleware **自建**网关，要么选社区同名仓。这是需要用户拍板的第一个分叉。

## 2. 开源 FastMCP 能做什么（v4 文档实证）

- **组合/代理**：`mcp.mount(child)` 把子 server 的 tools/resources/prompts 挂到父 server；`create_proxy(url_or_config)` 可把**远程 HTTP MCP server**、本地脚本、`npx`/`uvx` 包挂进来。挂载是**活链**——子 server 后加的工具立刻出现在父 server（多应用热接入的基础）。
- **命名空间**：`mount(..., namespace="api")` → `api_my_tool`（对应我们要的 `dolibarr__B0011`，只是分隔符不同）；有冲突解析顺序。
- **标签过滤**：父 server `enable(tags={...}, only=True)` 递归作用于已挂载子 server → 按组暴露工具。
- **中间件管线**（FastMCP 私有概念，非 MCP 规范）：`on_message` / `on_request` / `on_call_tool` / `on_list_tools` / `on_list_resources` / `on_discover` / `on_initialize` 等钩子，可**改请求、改响应、拒绝调用**。
  - `on_list_tools` 返回 `list[Tool]`，**可按调用者过滤、可改写 schema** → 正好实现「按 key 裁工具集 + 按授权裁 inputSchema」。
  - `on_call_tool` 能读 `name`/`arguments`、能在 `call_next()` 前 `raise ToolError` 拒绝，也能在之后**改写 `result.structured_content`** → 正好实现「响应字段裁剪」。
  - 内置中间件：Logging/Structured、Timing、**ResponseCaching（cache key 含调用方 access token，按 token 分区）**、**RateLimiting（token bucket / sliding window）**、ErrorHandling/Retry、ResponseLimiting（超限截断且**会撤掉 outputSchema**）、Ping。
- **认证**：FastMCP 自带 auth 体系（JWT verifier / 自定义 provider），HTTP 传输可拿到 headers（`get_http_headers()`），可用自定义中间件读 `x-api-key` 做静态 key 校验。
- **限制**：middleware 只对**本 server 处理的调用**生效；挂载后父子各自持有 session state（子 server 读不到父中间件 `set_state`，需共享 `session_state_store`）；对 HTTP 挂载的 `list_tools()` 有 300–400ms 级延迟（vs 本地 1–2ms），需要缓存或收敛挂载深度。

## 3. 对 mcp-hub 的直接含义

1. **数据面可以就是「一个 FastMCP 应用」**：把每个应用 adapter 做成一个 FastMCP server（Dolibarr adapter = 一组 `@mcp.tool`，内部走 REST/UI 通道），网关 `mount(create_proxy(...))` 聚合，`namespace` 去歧义；或网关直接 `create_proxy` 远程 server。
2. **三级授权可以全部落在网关中间件**，且**不需要改模板业务代码**：
   - `on_list_tools`：按 key 的授权集裁工具 + 裁 inputSchema（请求白名单）；
   - `on_call_tool`：调用前校验参数是否在授权字段内（服务端二次校验），调用后按授权字段投影 `structured_content`（响应裁剪）；
   - 审计（一次调用一条结构化记录）、限速、日志都用内置/自定义中间件。
3. **控制面只负责「配置」**：应用注册、能力清单、key、授权矩阵存 DB，通过**配置 API/事件**让网关生效；网关启动时拉全量、增量时刷新（或每请求带缓存读）。**这就是新的契约面**——配置怎么下发（DB 直连 / 拉取 API / 推送 webhook）、网关缓存多久、key 吊销如何秒级生效，必须单独立票。
4. **两套鉴权平面仍然成立**：控制面 = 模板 JWT；数据面 = 网关 Bearer key 中间件。两边可共用同一个 Postgres，但**不共享会话**。
5. **`cacheScope` 与缓存分区**：FastMCP 的 ResponseCaching 已按 access token 分区（等价于 per-key），但 MCP 规范要求按 key 裁剪的 `tools/list` 标 `cacheScope:"private"`——仍需在工具/列表结果里显式设置，别只依赖框架缓存。
6. **「不要把网关逻辑塞进模板业务代码」的落地判据**：模板仓里只出现「配置 CRUD + 管理 UI + 下发 API」，**不允许出现 MCP 协议解析、tool 调用、字段裁剪**；这些必须在网关进程里。代码评审时按这条判。

## 4. 待拍板 / 待查

- 用 Prefect Horizon（商业，SSO/工具级 RBAC 现成）还是自建 FastMCP 网关（可控、免费、要自己写授权中间件）？还是社区同名仓？
- 配置下发契约（拉 vs 推 vs DB 直连）与 key 吊销时延。
- 字段级裁剪在**网关**还是**adapter**：网关能统一策略但不了解业务字段语义；adapter 懂语义但每个应用都要实现一遍。
- FastMCP 对 MCP **2026-07-28**（无状态核心、`server/discover`、`resultType`、`ttlMs`/`cacheScope`）的支持程度——`on_discover` 钩子已存在，说明已跟进，但仍需核实版本矩阵。

## 5. 来源

- https://raw.githubusercontent.com/PrefectHQ/fastmcp/main/README.md
- https://raw.githubusercontent.com/PrefectHQ/fastmcp/main/docs/servers/composition.mdx
- https://raw.githubusercontent.com/PrefectHQ/fastmcp/main/docs/servers/middleware.mdx
- https://api.github.com/search/repositories?q=fastmcp-gateway