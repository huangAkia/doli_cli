# PRD v0 — mcp-hub 多应用 MCP 服务中心

> 状态：**v0 草案**（2026-10-31）。来源：wayfinder 地图 [issue #1](https://github.com/huangAkia/doli_cli/issues/1) 上已关闭的四张决策票（#2 授权语义 / #6 仓库骨架 / #9 控制面↔网关契约 / #10 边缘层形态）与 `docs/research/` 下 9 份事实笔记。**未定项集中在 §14**，由未关票 #3 / #4 / #5 / #7 / #8 回答。本文用于控制台原型设计，不用于施工排期。

## 1. 背景与问题

企业内 OA / SRM / MES / ERP 各自有 HTTP API，agent 要跨系统干活时面对三件事：N 个系统 × M 个接口的接入成本、每个系统一套凭据、谁调了哪个字段没人说得清。

现有资产：`doli_cli` 已经把 Dolibarr 的 267 个功能点测绘成结构化清单（`action-map.mjs`：接口、方法、字段规格、状态机、幂等守卫），`prototype/index.html` 给出了"应用接入 + 功能测绘"的交互雏形。缺口是**服务化**：没有用户、没有 key、没有授权、没有 MCP 端点、没有审计。

## 2. 目标与非目标

**目标（MVP）**：把"应用 API → 能力清单 → key → 三级授权 → 单 `/mcp` → agent"这条链路打通，只接 Dolibarr 一家做真实验证。

**非目标（v1 不做）**：多租户隔离 UI（数据模型留 `tenant_id`）、OAuth 2.1 全流程（静态 apikey + 统一鉴权中间件，预留迁移）、MCP resources/prompts/sampling 的完整支持、计费/市场、跨地域高可用、合规报表、`cover: ui` 类功能点的自动化编排（见 §14）。

**终点**：交付可施工规格 + MVP 切片验收，交 `/to-spec`，本 PRD 不含实现。

## 3. 角色

| 角色 | 干什么 | 在哪个端 |
|---|---|---|
| 管理员 admin | 接入系统、管成员、签发/吊销 key、定授权矩阵、看审计 | 控制台 |
| 成员 member | 自己申请 key、看自己的调用与审计、管自己的授权 | 控制台 |
| agent 开发者 | 拿 hub 的 `/mcp` 地址 + key 注册到自己的 agent（Claude Desktop / Cursor / 自研） | 外部 |
| agent（MCP 客户端） | 发现工具、调用工具；不理解内部权限，只看到被授过的工具 | 外部 |
| 上游系统 | Dolibarr 等，用自己原有的鉴权（DOLAPIKEY / cookie+CSRF） | 内部 |

## 4. 关键用户故事

- **US-1 接入一个系统**：管理员新增应用「dolibarr」，填 base_url 与凭据引用名，导入它的 OpenAPI 文档，系统做一次校验并展示「新增 267 个工具 / 移除 0 个 / 破坏性变更 0 个」，点发布后端点可用。
- **US-2 生成一把只读 key**：管理员给某个 agent 项目签发 key，只授「查询类」工具和它们的少数字段。
- **US-3 agent 发现工具**：agent 用 key 连 `/mcp`，`tools/list` 里只有这把 key 被授权的工具，`inputSchema` 里只有被授权的字段。
- **US-4 字段级拒绝**：agent 硬塞一个未授权字段 → 服务端 `-32602`，审计记一条 `denied`。
- **US-5 写操作需要确认**：key 策略是"需人工确认"时，调状态转换类工具返回 `input_required`，客户端展示确认条，人点确认后才真正执行。
- **US-6 状态机守卫**：调「草稿→已批准」时，服务端先读实时状态，不满足前置条件直接拒绝并说明原因（复用 `doli_cli` 的 `guard()`）。
- **US-7 吊销即时生效**：吊销 key 后 60 秒内 `tools/list` 不再包含它的工具，再调返回 401。
- **US-8 审计可追溯**：按 key / 工具 / 结果筛审计，能看到「谁、什么时候、调了什么工具、用了哪些字段（只存字段名和值 hash）、耗时、上游状态码」。
- **US-9 回滚一次发布**：新 spec 上线后发现工具名变了，一键回滚到上一版 `configVersion`。
- **US-10 策略不可用时拒绝而非放行**：边缘层拿不到授权快照超过 10 分钟，所有调用 503 + `-32001`。

## 5. 系统架构

四层，分离部署（详见地图 Decisions）：

```
agent ──Bearer key──► ① hub 边缘层（自建，MCP 聚合器）
                        key 鉴权 · server/discover · tools/list 裁剪合并 · inputSchema 收窄
                        字段策略 · 响应投影 · 写防护 · 限速 · 审计写入
                        对外只暴露 POST /mcp
                              │ 内部上游（MCP client，带网关凭据）
                              ▼
                      ② 数据面 openapi-mcp-gateway（fork 版）
                        YAML → tools 编译、参数映射、shaping、上游凭据、每应用 /{app}/mcp
                        我方补丁：PUT /admin/config 热重载
                              │
                              ▼
                      ③ 上游应用（MVP: Dolibarr REST + UI 双通道）

④ 控制面 full-stack-fastapi-template：系统注册 / OpenAPI 文档管理 / 成员 / key / 授权矩阵 / 审计存储
   └─未走请求路径；只在发布时把配置推给 ②（PUT /admin/config）、把策略写进 ① 读的 PG
```

**关键分层纪律**：`apps/api`（控制面）不得 import `vendor/`，也不得自建 OpenAPI 解析器——网关是唯一校验权威；边缘层不得 import vendor，不含应用特化逻辑。

## 6. 数据模型 v0

真源 = `packages/schema`（Pydantic v2）→ SQLModel/Alembic → PostgreSQL。

| 实体 | 关键字段 | 备注 |
|---|---|---|
| `user` | id, email, full_name, role(admin/member), is_active | 模板自带 JWT |
| `api_key` | id, user_id, name, prefix, hash, policy(readonly/direct/confirm), expires_at, revoked_at, last_used_at | **不给用户看明文**，只在创建时显示一次 |
| `app` | id, slug, name, type(erp/oa/crm/bi/mes/srm/other), base_url, auth_ref, status | `auth_ref` 是 secret store 里的引用名，非密钥本体 |
| `openapi_spec` | id, app_id, version(递增), source(upload/url/probe), sha256, fetched_at, raw_json, status(draft/active/archived), validation_json | 只增版本，不覆盖 |
| `capability` | id, app_id, code(B), name, description | = 原型的"模块"层 |
| `operation` | id, capability_id, code(B0012), name, risk(read/write/destructive), method, path, channel(rest/ui), cover, input_schema, output_schema, state_action | = 1 个 MCP tool |
| `field` | id, operation_id, name, type, required, rule, label, grantable | **字段是第三级可授权资源** |
| `grant` | id, api_key_id, operation_id, field_id(null=该工具全部可授权字段), effect(allow) | v1 纯 allow-list，无 deny、无条件表达式（预留 `constraints`） |
| `audit_event` | id, ts, actor_user_id, api_key_id, app_id, tool, result(ok/denied/error), reason_code, fields_used[], args_hash, latency_ms, upstream_status, request_id | 按天分区，留 90 天 |
| `config_snapshot` | id, config_version(sha256 前 12), created_by, created_at, servers_yml, status(active/superseded) | 留最近 10 个 |

**id 规则（供原型标注）**：工具名 = `{app_slug}__{operation_code}`（如 `dolibarr__B0012`，符合 MCP 工具名 `A-Za-z0-9_-.`）；字段授权 id = `{operation_code}.{field_name}`（如 `B0012.date_commande`）。两者都对 agent 可见，**字段名只对已授权该字段的 key 可见**。

## 7. 三级授权模型（已落锤，票 #2）

- 授权挂在 **key × 工具 × 字段**；应用层授权就是"该应用下所有工具"的批量操作。
- **默认拒绝**：一个字段没被授权 = 不可见、不可传、不可回。
- **必填字段未授权 → 该工具对这把 key 完全不可见**（不是报错，是看不见）。理由：让 agent 看到必然失败的工具有害。
- 请求侧：按 key 生成 `inputSchema` 子集（未授权字段从 `properties` 与 `required` 里剔除；必填字段全部被授权才能看到该工具）。
- 响应侧：按 key 投影 `structured_content`，未授权字段不出现。
- `outputSchema`：所有 key 共用宽松版本 + 运行时投影（避免"按 key 动态 schema 泄露字段名"）。
- 写防护：`risk` × `policy` 决定是否需要人工确认（MRTR `input_required`），并在上游执行前后各读一次状态（复用 `guard()`）。
- 缓存：`tools/list` 的 `ttlMs ≤ 60000`、`cacheScope: "private"`；吊销后 ≤60s 生效。

## 8. MCP 对外契约

- 单端点 `POST /mcp`，`Authorization: Bearer ak_xxx`，`Mcp-Protocol-Version` 头；实现 `server/discover`。
- `tools/list`：只返回被授权工具，多应用合并，名字带应用前缀；结果带 `ttlMs`/`cacheScope`。
- `tools/call`：服务端二次校验（工具、字段、risk、限速、策略快照），再经内部 MCP client 调网关 `/{app}/mcp`。
- 错误：未授权工具 → `-32601`（不暴露存在性）；请求含未授权字段 → `-32602`；策略不可用/过期 → HTTP 503 + `-32001`；限速 → 429。
- 上游凭据与 hub key **绝不互通**：hub key 不透传给网关/上游，上游凭据不回传给 agent。

## 9. 控制面页面清单（原型用）

> 八页 MVP。每页给「目标 / 关键元素 / 交互 / 状态」，供直接画原型。

### P1 登录 / 邀请激活
模板自带（JWT、找回密码）。原型只需画：登录、邀请邮件落地页、改密码。**MVP 不做自助注册**，成员由管理员邀请。

### P2 概览 Dashboard
- 目标：30 秒内回答"现在健不健康、最近改了什么"。
- 元素：4 张指标卡（应用 / 生效工具 / 活跃 key / 今日拒绝）；网关健康灯 + 当前 `configVersion` + 上次发布时间与操作人；最近 5 条审计；待处理事项（即将过期的 key、校验失败的 spec）。
- 状态：`configVersion` 落后于"已发布版本"时显示橙色横幅「有配置未生效（发布中/失败）」。

### P3 应用列表
- 元素：表格（名称、类型、base_url、当前 spec 版本、工具数、启用开关）；行内操作 详情 / 停用 / 删除（危险区二次确认）。
- 交互：右上「接入应用」→ 抽屉三步（基本信息 → 凭据引用 → 导入 OpenAPI）。
- 空态：一张「接入第一个系统」的引导卡，指向 Dolibarr 快速接入。

### P4 应用详情
- header：名称、类型、base_url、启用开关、危险区（删除应用 = 级联删 spec/工具/授权，需输入应用名确认）。
- 五个 tab：**概览**（工具数按 risk 分布、最近调用、最近审计）/ **OpenAPI 文档** / **能力清单** / **授权概览**（哪些 key 授了本应用多少工具）/ **审计**（本法过滤）。

### P5 OpenAPI 文档管理
- 列表：版本号、来源（上传/URL/探测）、sha256 前 8、抓取时间、状态（draft/active/archived）、工具数、校验结果。
- 导入抽屉：文件 / 粘贴 / URL 三种入口 → 校验结果面板：新增 N 工具、移除 M 工具、破坏性变更（工具名变更、必填字段新增）→ **校验不通过不允许"设为当前"**。
- 行操作：设为当前（= 触发发布）、下载、归档、回滚（用旧版本内容重新发布，产生新版本号）。
- 关键提示：这里是"网关唯一校验权威"的落点，UI 必须展示 `dry_run` 的真实输出，不能前端自己解析。

### P6 能力清单（应用 > 模块 > 接口 > 字段）
- 左树：模块（15 个），带工具数徽章；中列表：工具 code / 名称 / risk 徽章 / 方法 / 路径 / cover 状态；右抽屉：字段表（字段名、类型、必填、是否可授权、rule）。
- 筛选：按 risk、channel(rest/ui)、cover(ok/partial/ui/none/out)。
- 交互：本页**只读**（能力清单来自 spec，不允许手改），但提供「复制字段授权 id」。

### P7 成员管理
- 列表：邮箱、角色、状态、key 数、最近活跃。
- 交互：邀请（邮件）、改角色、停用。管理员不能停用自己。

### P8 API Key 管理与授权矩阵（**最核心**）
- 列表：key 名称、前缀（`ak_7f3a…`）、归属用户、策略档（只读/直接执行/需确认）、过期时间、最后使用、状态（active/expired/revoked）；行操作 查看授权 / 轮换 / 吊销。
- 创建弹窗：名称、归属用户、有效期（30/90/365/永不）、策略档、**初始授权模板**（空 / 复制已有 key / 按 risk 全只读）。
- **授权矩阵（三级同页）**：顶部 key 上下文条 → 左列 应用（可多选）→ 中列 工具（按模块分组，行首 risk 徽章，只读工具默认全选）→ 右列 字段（勾选：全部 / 仅必填 / 自定义；显示 `field_name` + 类型 + 必填标记）。
- 冲突提示：某工具的必填字段被取消勾选 → 该工具整行置灰 + tooltip「必填字段 `socid` 未授权，该工具将对此 key 不可见」。
- 保存语义：**授权是策略类配置，保存即生效（≤60s），不产生 `configVersion`**——UI 必须区分这两类"保存"。

### P9 审计日志
- 筛选：时间范围、用户、key、应用、工具、结果（ok/denied/error）、risk、request_id。
- 表格 + 展开行：字段名列表、值 hash、参数字节数、延迟、上游状态码、拒绝原因码。
- 明示：**不展示参数原文**（合规设计，不是没做）。

### P10 发布与健康
- `configVersion` 时间线（最近 10 个快照）：版本号、发布人、时间、工具数 delta、当前生效标记、回滚按钮。
- 网关 `/healthz` 状态、边缘层策略快照剩余 TTL（<2 min 标黄）。
- 说明文案：结构类配置（spec/工具/shaping）= 发布 + 热重载；策略类配置（key/授权/限速）= 保存即生效。

**原型可以先不管**：多租户切换器、SSO 登录、计费、移动端、MCP resources 管理页。

## 10. 控制面 API 草案（REST，供前端联调）

```
POST   /api/v1/auth/login | /password-recovery
GET    /api/v1/users                 POST /users/invite  PATCH /users/{id}
GET    /api/v1/apps                  POST /apps          PATCH /apps/{id}  DELETE /apps/{id}
GET    /api/v1/apps/{id}/specs       POST /apps/{id}/specs (upload|url)
POST   /api/v1/apps/{id}/specs/{sid}/validate        # → dry_run 报告，不切换
POST   /api/v1/apps/{id}/specs/{sid}/activate        # → 发布，返回 configVersion
GET    /api/v1/apps/{id}/capabilities                # 模块+工具+字段
GET    /api/v1/api-keys              POST /api-keys   POST /api-keys/{id}/revoke
GET    /api/v1/api-keys/{id}/grants  PUT  /api-keys/{id}/grants   # 全量替换，秒级生效
GET    /api/v1/audit-events?filters…
GET    /api/v1/config-versions       POST /config-versions/{v}/rollback
GET    /api/v1/health                # 聚合网关 /healthz + 边缘层快照 TTL
```

## 11. 网关契约摘要（票 #9）

`PUT /admin/config`（独立管理 token，`?dry_run=true` 只校验不切换）；`configVersion` = 内容 sha256 前 12 位、幂等；回滚 = 旧版内容再发一次；网关留 10 个快照；YAML 只放 spec 路径 / base_url / transport / 凭据引用名 / policy / shaping / instructions；网关 `auth: passthrough`、端口不发布；per-call 审计只在边缘层写，网关只写配置变更审计。完整契约表见 `docs/research/control-plane-gateway-contract.md`。

## 12. 安全不变量（施工时逐条验收）

1. 默认拒绝；2. 必填字段未授权 → 工具不可见；3. `tools/list` 严格由 key 决定（`cacheScope: private`）；4. 请求含未授权字段 → `-32602`；5. 响应按 key 投影；6. 写操作必须过 risk × policy + 上游状态机双读；7. hub key 不透传、上游凭据不回传；8. 审计不存参数原文（字段名 + hash）；9. 授权 fail-closed、可用性 fail-open；10. 网关端口不发布，公网只有 `/mcp`。

## 13. MVP 验收（E2E）

- **A 接入**：接 Dolibarr → 导入 spec → dry_run 通过 → 设为当前 → `configVersion` 变化 → `/mcp` 的 `tools/list` 出现 `dolibarr__B0002`。
- **B 只读裁剪**：readonly key 只授 `B0002` 的 `name,socid` → agent 调用成功，响应只含这两个字段。
- **C 越权**：多传一个未授权字段 → `-32602`；调未授权工具 → `-32601`；两者都进审计且 `result=denied`。
- **D 写防护**：policy=confirm 的 key 调 `B0012` → 返回 `input_required`；确认后执行，`guard()` 读回状态为已批准。
- **E 吊销**：吊销 key → ≤60s 后 `tools/list` 不再含其工具，再调 401。
- **F 策略失效**：停掉策略刷新 >10 min → 调用返回 503 + `-32001`（不允许放行）。

## 14. 待定（未关票，按优先级）

| # | 待定项 | 归属票 | 影响原型吗 |
|---|---|---|---|
| 1 | 能力清单 schema v0 的确切字段与"字段=可授权资源"的 id 规则；三级授权矩阵的三个交互问题 | #3 prototype | **是**（P8 矩阵） |
| 2 | 四端形态与 key 生命周期（C 端是谁、移动端 PWA vs Expo、agent 开发者角色、申请/审批/吊销/过期） | #5 grilling | **是**（P8 创建流） |
| 3 | Dolibarr 的 OpenAPI 从哪来（自身 swagger / 从 `rest-specs.json` 反向生成）；`cover: ui` 的 73 个功能点怎么办；状态转换与幂等怎么保留；MVP 切片与验收链 | #7 grilling | 部分（P5/P6 数据来源） |
| 4 | 通用网页探测 skill（agent 探测网页 → 标准能力清单文档 → hub 接入） | #4 research | 否 |
| 5 | PRD/边界压测/验证门的固化模板 | #8 task | 是（本文即其输入） |

另有地图 `Not yet specified` 的 5 条：审计字段口径与保留期、限速阈值、OpenAPI 自动导入的支持程度、是否发布官方 Registry、移动端形态。

## 15. 里程碑切片

- **M0 骨架**：模板建仓 + 顶层重排 `apps/{api,edge,console,portal}` + `vendor/` + `patches/` + `verify.sh` 跑通。
- **M1 只读打通**：Dolibarr spec → `PUT /admin/config` → 边缘层 `/mcp` 出只读工具 + key 鉴权 + 字段裁剪（验收 A/B/C）。
- **M2 写防护**：risk 分级 + `input_required` 确认 + 状态机双读（验收 D）。
- **M3 审计与限速**：审计页 + 令牌桶 + 发布回滚与吊销时效（验收 E/F）。

## 16. 风险

- Dolibarr 没有覆盖 267 个功能点的 OpenAPI（#7 未答）→ M1 可能只能覆盖 `cover: ok` 的 88 个。
- 网关 fork 要跟随上游（已用 `vendor/ + patches/` 与 pin 控制）。
- 按 key 收窄 `inputSchema` 会让"字段名"本身成为信息泄露面 → 用 `cacheScope: private` + 必填未授权即工具不可见缓解。
- 模板要求 Python ≥3.14，部署环境需确认。