# PRD v1 — mcp-hub 多应用 MCP 服务中心

> 本文按 [PRD 模板](../workflow/prd-template.md)（11 节）重排，用于过 **G1 PRD 门**（见 [verification-gates](../workflow/verification-gates.md)）。v0 的章节（角色故事、原型页面清单、API 草案）作为附录保留在 [prd-v0.md](prd-v0.md)，本文件不重复粘贴，只给指针。

## 0. 元信息

| 字段 | 值 |
|---|---|
| 功能名 / 版本 | mcp-hub（控制面 + 边缘层 + 数据面网关编排）v1 |
| 负责人（人） | huangAkia |
| 关联 issue | 地图：wayfinder 地图「mcp-hub · 多应用 MCP 服务中心」（#1）。决策来源票：授权语义（#2）、能力清单 schema 与授权交互（#3）、网页探测 skill（#4）、monorepo 骨架（#6）、交付工作流（#8）、控制面↔网关契约（#9）、边缘层形态（#10）。进行中：doli_cli → 应用 spec 与 MVP 验收（#7）。待定票：#5 四端形态与 key 生命周期、#11 并发与幂等、#12 错误面、#13 凭据与审计、#14 OpenAPI 获取路径 |
| 依赖的上游事实笔记 | `docs/research/mcp-hub-protocol-facts.md`（MCP 2026-07-28 无状态核心 + Streamable HTTP + Bearer 合规）<br>`docs/research/doli-cli-model-facts.md`（267 功能点的 ACTION_MAP 字段规格可直接翻译成能力清单）<br>`docs/research/openapi-mcp-gateway-facts.md`（网关吃 OpenAPI、YAML 编译成 tools、`api_key_header` 可配）<br>`docs/research/openapi-mcp-gateway-patch-plan.md`（方案 B：`PUT /admin/config` 热重载，约 300–450 行）<br>`docs/research/control-plane-gateway-contract.md`（契约表 + 失败语义）<br>`docs/research/full-stack-fastapi-template-facts.md`（控制面基线）<br>`docs/research/monorepo-facts.md`（仓骨架与技术栈）<br>`docs/research/prototype-facts.md`（控制台交互来源）<br>`docs/research/web-probe-skill-facts.md`（`probe.json` 是中间表示，归一化成 OpenAPI 才能进网关）<br>`docs/research/fastmcp-gateway-facts.md`（商业产品，非开源；已不采用）<br>`docs/research/openapi-acquisition-facts.md`（Dolibarr swagger 只有路径、字段层为空；字段必须来自 `rest-specs.json`；Metabase 可直取 OAS3）<br>`docs/specs/capability-schema-v0.md`（能力清单 schema 与 id 规则）<br>`docs/specs/console-authz-interaction-v1.md`（P8 矩阵交互）<br>`specs/dolibarr/24.0.2/{openapi.json,manifest.json,capabilities.json}`（派生 spec 与能力清单实例：267 功能点 → 98 个 MCP 工具 / 1048 个可授权字段） |
| 状态 | 待 G1（自评：§1/§3/§4/§5/§6/§8/§9 齐；§7 有 4 行指向票号；§10 全部带票号） |

## 1. 目标与问题

### 1.1 问题陈述

企业内 OA / SRM / MES / ERP 各有 HTTP API，agent 要跨系统干活时疼在四处：

1. **接入成本是乘法**：N 个系统 × M 个接口，每个都要重新写一次工具描述、参数映射、错误处理。
2. **凭据散落**：每个系统一套 key/cookie，agent 侧往往直接拿到长期凭据，泄露无从回收。
3. **字段级越权不可见**：agent 能把整个对象读回来，没人能说清"这个 agent 到底看过哪些字段"。
4. **写操作没有护栏**：状态转换（草稿→批准）直接落到生产数据上，出错只能靠人回滚。

现有资产解决了一半：`rest-cli` 已把 Dolibarr 测绘成 267 个功能点（`action-map.mjs`：接口/方法/字段规格/状态机/幂等守卫），`prototype/index.html` 给了"应用接入 + 功能测绘"的交互雏形。缺的是服务化：用户、key、三级授权、单一 MCP 端点、审计。

### 1.2 一句话目标

让一个 agent 用**一把带字段级授权的 key**、通过**单一 `/mcp` 端点**发现并调用多个企业系统的接口，同时让管理员能**逐字段**说清谁看过什么、能**一键**吊销与回滚。

### 1.3 成功的可观测指标

| # | 指标 | 数值 | 测量方式 | 时间点 |
|---|---|---|---|---|
| M1 | agent 接入一个新应用的工时 | < 30 min | 记录 3 次真实接入，从拿到 `base_url` + 凭据引用名，到 agent 成功调用第一个工具 | M1 里程碑验收时 |
| M2 | 未授权字段外泄次数 | 0 | 验收 C1 越权用例（未授权字段 → `-32602`）+ 审计 `result=denied` 抽样 | 每次发布前回归 |
| M3 | 吊销生效时延 | ≤ 60 s | 验收 E1 脚本：吊销后轮询 `tools/list`，记录首次不含该工具的时间戳 | M3 验时 |
| M4 | `tools/call` 平台侧开销 P95 | ≤ 800 ms（不含上游耗时） | 边缘层审计的 `latency_ms` 减上游耗时，取 P95 | M3 验收 |
| M5 | Dolibarr 可暴露工具覆盖率 | ≥ 98 / 267（REST 可映射 118，其中 20 条 `cover:partial` 无独立 path，暂不入工具目录） | `specs/dolibarr/24.0.2/capabilities.json` 里 `executable == true` 计数（当前 98：read 37 / write 50 / destructive 11，字段可授权 1048） | M1 验收 |

> 指标缺数值/测量方式/时间点的任何一项都算 G1 不过——这是模板硬规则。

## 2. 非目标

| 不做什么 | 为什么不做 | 什么时候可能做 |
|---|---|---|
| 多租户隔离与计费/市场 | 服务对象是单组织自托管（票 #2 定稿）；多租户要改所有表的主键与隔离断言，收益为零 | 出现第二个组织要共用部署时 |
| OAuth 2.1 授权服务器（含 DCR、PKCE 全流程） | v1 用静态 apikey + 统一鉴权中间件已满足 agent 接入；MCP 规范允许简单 Bearer（`docs/research/mcp-hub-protocol-facts.md`），自建 OAuth 会引入令牌生命周期、同意页、发现元数据三类新面 | 需要"用户以自己的身份授权 agent"时 |
| MCP `resources` / `prompts` / `sampling` 完整支持 | 本系统核心价值是"接口可授权调用"，resources 是读文件/数据源的另一种模型，与"应用>接口>字段"三级授权不共用 | 上游出现资源型能力（文档库、报表）时 |
| `cover: ui` 类功能点的自动化编排（73 条） | 这些功能点只有页面 POST + CSRF，无稳定 HTTP 契约；自动化编排 = 自建浏览器集群，风险与维护成本远超收益。清单里保留 `executable:false`，不做工具 | 上游开放对应 REST 接口时 |
| 跨地域高可用、合规报表（SOC2 等） | 单机部署已满足内部使用；合规报表需要长期取证与审计员参与，与 MVP 相比是不同业务 | 对外提供服务时 |
| 官方 MCP Registry 发布 | Registry 面向公开 server 生态；本系统是企业内部网关，发布反而要公开攻击面 | 有对外分享的只读 demo 时 |
| 应用侧自动化网页探测（自动合并） | `web-probe-skill-facts.md` 结论：只能半自动 + 人工确认；自动合并会产生错误的工具描述，误伤比缺工具更贵。`openapi-acquisition-facts.md` 复核：抓取必须人工确认后才入库 | v2 |

## 3. 角色与权限

| 角色 | 是谁 | 能做什么 | 不能做什么 | 在哪一层校验 |
|---|---|---|---|---|
| admin | 组织管理员（人） | 接应用、管成员、签发/吊销 key、定授权矩阵、看全量审计、发布与回滚配置 | 不能读 key 明文（只显示一次）；不能替人确认写操作 | 控制面：FastAPI 依赖 `require_admin` |
| member | 组织成员（人） | 申请自己的 key、看自己的调用与审计、改自己 key 的授权 | 不能看他人 key、不能改他人授权、不能发布配置 | 控制面：按 `user_id` 过滤的查询层 |
| agent 开发者 | 外部（人） | 拿 hub 地址 + key 注册进自己的 agent | 不能访问控制面 API | 边缘层只认 key，不认人 |
| **agent（MCP 客户端，非人类）** | 机器身份，持 `ak_xxx` | `server/discover`、`tools/list`、`tools/call`（仅被授权的工具与字段） | 不能列举未授权工具、不能传未授权字段、不能绕过确认、不能获取上游凭据 | **边缘层**：key 解析 → 工具过滤 → 字段校验 → 投影；**网关**：OpenAPI 入参校验的最终裁决 |
| 上游系统（Dolibarr） | 内部服务 | 接受网关的 REST 调用 | 不直接暴露给 agent；端口不发布 | 网关 `auth: passthrough` + 私有网络 |
| 策略刷新任务（非人类） | 定时任务 | 从 PG 读授权快照推给边缘层 | 不能改配置 | 边缘层本地快照 + TTL |

**唯一权威层声明**：`tools/list` 与字段可见性由**边缘层**裁决（它持有 key→grant 快照）；上游调用的合法性由**网关**裁决（它持有 OpenAPI 文档）。两层都校验时，入站拒绝归边缘层，上游参数拒绝归网关，冲突以网关结果为准并记审计。

## 4. 主流程

### 4.1 happy path（US-1 接入 → US-3 发现）

| 步骤 | 谁 | 做什么 | 系统返回什么 | 对应断言 |
|---|---|---|---|---|
| S1 | admin | 控制台「接入应用」：slug=`dolibarr`、base_url、凭据引用名 `dolibarr_key` | 应用记录 `status=draft` | A1 |
| S2 | admin | 上传/抓取 OpenAPI 文档 | `openapi_spec` 版本 1，`status=draft`，回显 sha256 与工具数 | A1 |
| S3 | admin | 点「校验」 | 网关 `PUT /admin/config?dry_run=true` 的真实输出：新增 N / 移除 M / 破坏性变更 K | A1 |
| S4 | admin | 点「设为当前」 | `configVersion`（内容 sha256 前 12 位）、`status=active`、旧版本 `archived` | A1 |
| S5 | admin | 建 key：策略 `readonly`、授权 `dolibarr__B0002` 的 `name,socid` | 返回一次 `ak_xxx` 明文 + 前缀存储 | A2 |
| S6 | agent | `POST /mcp` `server/discover` | 协议版本、能力集 | A2 |
| S7 | agent | `tools/list` | 仅 `dolibarr__B0002`；其 `inputSchema.properties` 仅 `name,socid`；`ttlMs≤60000`、`cacheScope=private` | A2 |
| S8 | agent | `tools/call{name:dolibarr__B0002, arguments:{name:"ACME"}}` | 边缘层校验 → 网关 → Dolibarr；响应 `structuredContent` 只含 `name,socid` 与系统字段 | A3 |
| S9 | admin | 吊销该 key | `revoked_at` 写入 | A5 |
| S10 | agent | 60 s 内再 `tools/list` | 401（key 无效） | A5 |

### 4.2 失败分支

| 步骤 | 失败 | 用户/agent 看到什么 |
|---|---|---|
| S3 | spec 校验不通过 | 控制面 422 + 网关 `dry_run` 原始错误列表；不允许「设为当前」 |
| S4 | 网关不可达 | 控制面 502 + "网关不可达，配置未生效"；当前 `configVersion` 不变 |
| S5 | 必填字段被全部取消授权 | 该工具整行置灰 + tooltip「必填字段未授权，该工具对此 key 不可见」（票 #3 定案） |
| S7 | key 已过期/已吊销 | HTTP 401 + MCP 错误 `-32600`（不泄露 key 状态细节，仅 `invalid_token`） |
| S8 | 传了未授权字段 | `-32602` + `data.violations=[{field:"socid",reason:"not_granted"}]` |
| S8 | 必填字段缺失 | `-32602` + `data.violations=[{field:"name",reason:"required"}]` |
| S8 | 上游返回参数错（4xx） | `-32602` + 上游类别（不带上游 URL / key） |
| S8 | 上游 5xx 或超时 | `-32603` + `data.upstream={status:502,timeout:false}` |
| S8 | 策略快照缺失/超 10 min | HTTP 503 + `-32001`（fail-closed，不放行） |
| S8 | 超限速 | HTTP 429 + `Retry-After` |
| S8 | 写操作需确认（policy=confirm） | `-32002` + `input_required` 描述，客户端确认后携确认令牌重发 |

## 5. 数据与权限

### 5.1 实体表

| 实体 | 关键字段 | 唯一性 | 生命周期 |
|---|---|---|---|
| `user` | id(uuid), email, role, is_active | email 唯一 | 模板自带；停用不删 |
| `api_key` | id(`ak_` + 32 hex), user_id, name, prefix(8), hash(sha256), policy(readonly/direct/confirm), expires_at, revoked_at | id 唯一，hash 唯一 | 创建时显示一次明文；吊销软删（`revoked_at`） |
| `app` | id(slug, `^[a-z][a-z0-9_]{2,31}$`), name, type, base_url, auth_ref, status(draft/active/disabled) | slug 唯一且**发布后不可改** | 停用不删；删除级联 |
| `openapi_spec` | id, app_id, version(int 递增), source(upload/url/generated/probe), sha256, fetched_at, status(draft/active/archived) | (app_id, version) 唯一 | 只增版本，不覆盖；`generated` = 由 `scripts/gen-openapi.mjs` 从 `rest-specs.json` 派生（Dolibarr 用此路，见 `docs/research/openapi-acquisition-facts.md`） |
| `capability` | id, app_id, code(B), name | (app_id, code) 唯一 | 随 spec 版本重建 |
| `operation` | id, capability_id, code(B0012), risk(read/write/destructive), method, path, channel(rest/ui), cover(ok/partial/ui/none/out), executable(bool) | (app_id, code) 唯一；**code 删除不复用** | 随 spec 版本重建 |
| `field` | id(`{code}.{field}`), operation_id, type, required, rule, label, grantable(bool) | (operation_id, name) 唯一 | 随 spec 版本重建 |
| `grant` | id, api_key_id, operation_id, field_id(null=全部可授字段) | (api_key_id, operation_id, field_id) 唯一 | 全量替换语义 |
| `audit_event` | id, ts, actor_user_id, api_key_id, app_id, tool, result(ok/denied/error), reason_code, fields_used[], args_hash, latency_ms, upstream_status, request_id | request_id 唯一 | 按天分区，保留 90 天 |
| `config_snapshot` | id, config_version(sha256 前 12), created_by, servers_yml, status | config_version 唯一 | 保留最近 10 个 |

id 规则细节见 `docs/specs/capability-schema-v0.md`（工具名 `{app_slug}__{CODE}`、字段授权 id `{CODE}.{field}`）。

### 5.2 权限判定矩阵

| 实体 | admin | member | agent（key） |
|---|---|---|---|
| user | 读全部 / 改角色 / 邀请 | 读自己 / 改自己密码 | 不可见 |
| api_key | 读全部（不含明文）/ 签发 / 吊销 | 读自己 / 申请 | 只用，不可见自身记录 |
| app / openapi_spec / capability / operation / field | 读写 | 只读 | 仅通过 `tools/list` 看到被授权子集 |
| grant | 读写全部 | 只改自己 key 的授权 | 不可见 |
| audit_event | 读全部 | 读自己的 | 不可见 |
| config_snapshot | 读 / 发布 / 回滚 | 只读 | 不可见 |

### 5.3 判定层

网关 = 上游调用合法性唯一权威；边缘层 = 入站 key 与字段可见性唯一权威；控制面**不做**调用期判定，只做写配置时的表单校验（且不得重复实现 OpenAPI 解析）。

## 6. 对外契约

### 6.1 MCP 方法

| 方法 | 入参 | 返回 | 备注 |
|---|---|---|---|
| `server/discover` | — | 协议版本、capabilities | 2026-07-28 无状态核心（`docs/research/mcp-hub-protocol-facts.md`） |
| `tools/list` | cursor? | tools[]（已裁剪） | `ttlMs≤60000`、`cacheScope:private` |
| `tools/call` | name, arguments | `content[]` + `structuredContent`（已投影） | 服务端二次校验 |
| `ping` | — | `{}` | 健康探针 |

### 6.2 错误码表

| 码 | 语义 | 谁返回 | 调用方应做什么 |
|---|---|---|---|
| `-32600` | 无效请求 / 无效 key 状态（401 时同用） | 边缘层 | 检查 key 是否吊销/过期 |
| `-32601` | 工具不存在或对当前 key 不可见 | 边缘层 | 重新 `tools/list` |
| `-32602` | 参数非法：未授权字段 / 缺必填 / 类型不符 / 超限 / 上游参数错 | 边缘层（入站）、网关（上游参数） | 按 `data.violations` 修参，不要盲目重试 |
| `-32603` | 内部错误：上游 5xx / 超时 / 网关异常 | 边缘层、网关 | 只读可重试 1 次；写操作先查状态再决定 |
| `-32001` | 策略不可用（快照缺失或超 10 min） | 边缘层 | 等待恢复；**不得**降级重试绕过 |
| `-32002` | 需要人工确认（`input_required`） | 边缘层 | 走 MRTR 确认流程，携确认令牌重发 |
| HTTP 401 | key 无效/过期/吊销 | 边缘层 | 换 key |
| HTTP 429 | 超限速 | 边缘层 | 按 `Retry-After` 退避 |
| HTTP 409 | 控制面并发写冲突（`If-Match` 不匹配） | 控制面 | 重新读取后重试 |
| HTTP 422 | 控制面校验失败（spec 不通过等） | 控制面 | 修 spec，不要重试同一份 |

> 表里没有"其他/未知"兜底行——未分类错误一律 `-32603` 并要求附 `data.upstream`，避免"未知"成为垃圾桶。数值口径（超时预算、脱敏）待票 #12 拍板，本表先按推荐值写。

### 6.3 幂等语义

| 请求类型 | 重放 2 次的后果 | 依据 |
|---|---|---|
| 只读（risk=read） | 2 次相同响应，无副作用 | 网关一个 operation = 一次 HTTP 调用（票 #9 查实） |
| 写（risk=write/destructive） | 带 `idempotency_key` = 只落 1 条记录并回放首次结果；不带 = 可能 2 条 | 待票 #11 定"是否强制要求幂等键" |
| 控制面发布 | `configVersion` 幂等（同内容同版本号） | 票 #9 |

### 6.4 版本与兼容

- 工具名一经发布**不可改**（改名 = 新工具 + 旧工具下线），破坏性变更需 ≥30 天宽限期（`docs/workflow/spec-lock.md`）。
- `Mcp-Protocol-Version` 不匹配时边缘层返回 `-32600` 并附支持版本。
- 控制面 REST 用 `/api/v1` 前缀，v1 内只做向后兼容的字段新增。

## 7. 边界与压测答案

| 轴 | 本期答案 | 未定项 → 票号 |
|---|---|---|
| 权限越界 | 默认拒绝；必填字段未授权 → 工具不可见；请求含未授权字段 → `-32602`；响应按 key 投影；`cacheScope:private`；吊销 ≤60s | — |
| 并发与竞态 | 边缘层 `guard()` 为"前置读 → 写 → 后读回"三步非原子；`tools/list` 与 grant 快照用版本号读，读旧快照只会导致多给/少给工具，不越权 | **#11**（TOCTOU 用乐观锁 or 接受拒绝；矩阵编辑 `If-Match`） |
| 幂等重放 | 只读天然幂等；写操作幂等键算法与存储待定（见 §6.3） | **#11** |
| 错误与超时 | 分层预算 30/25/20 s；上游 4xx→`-32602`、5xx→`-32603`；只读重试 1 次、写不重试 | **#12**（预算与映射要人签字） |
| 空值 / 超长 | 不传=不改动、`null`=清空（仅可空字段）；请求体 256KB、单串 8KB、超限 `-32602`；审计哈希前 NFC 归一化；`AMOUNT` 用 decimal string | **#12** |
| 限流 | 三层：per-key 60 req/min、per-key 并发 10、上游合计 ≤50 rps；超限 429 + `Retry-After` | **#13**（阈值需人拍） |
| 回滚 | 配置类：旧版内容再发一次 `PUT /admin/config`（版本号递增、审计不断环，留 10 快照）；spec 类：回滚到旧 `openapi_spec` 并重新发布；数据迁移可逆性 | 迁移可逆 → **#11** |
| 凭据泄露 | hub key 不透传给网关/上游；上游凭据只以引用名出现在 YAML、本体在 env、网关端口不发布；错误信息白名单包装 | key 存储形态/脱敏/审计保留 → **#13** |

## 8. 验收口径

| 编号 | 场景 | 前置 | 操作 | 期望结果 | 判定方式 |
|---|---|---|---|---|---|
| A1 | 接入应用并发布配置 | 网关可达，spec 文件就位 | 控制面 `POST /apps` → `POST /specs` → `validate` → `activate` | 返回 `configVersion`，网关 `GET /admin/config` 的工具数 = spec 工具数 | `curl` 两次 + `jq` 比对数字 |
| A2 | 只读 key 的工具裁剪 | A1 完成，key 授 `dolibarr__B0002` 的 `name,socid` | `tools/list` | 恰好 1 个工具；`inputSchema.properties` 的 key 集合 = `{name,socid}` | `jq -r '.result.tools[].name'` 与 `jq '.result.tools[0].inputSchema.properties\|keys'` 二值比对 |
| A3 | 端到端调用与响应投影 | A2 | `tools/call dolibarr__B0002 {name:"ACME"}` | 200 + `structuredContent` 只含 `name,socid`（+ 系统字段） | `jq 'keys'` 比对，多余字段即失败 |
| C1 | **越权**（必失败） | A2 | 同一 key 传未授权字段 `socid`；再调未授权工具 `dolibarr__B0012` | 分别 `-32602`（`not_granted`）与 `-32601`；审计各一条 `result=denied` | `jq '.error.code'` + 控制面审计查询条数 |
| D1 | 写防护（confirm 策略） | key 策略 confirm，授 `dolibarr__B0012` | `tools/call` 草稿→批准 | 首次 `-32002` + `input_required`；确认后执行成功；`guard()` 读回状态=已批准 | 两次响应码 + 上游 `GET` 状态字段 |
| E1 | 吊销时效 | A2 | 吊销 key 后每 5 s 轮询 `tools/list` | ≤60 s 内返回 401；之后恒 401 | 脚本记录首次 401 的时间戳 |
| F1 | **失效**（策略不可用） | 停掉策略刷新任务 >10 min | `tools/call` | HTTP 503 + `-32001`，**不得**放行 | 状态码断言 + 审计 `reason_code=policy_unavailable` |

## 9. 风险与回滚

| 风险 | 触发条件 | 影响面 | 缓解 | 回滚动作 |
|---|---|---|---|---|
| Dolibarr 运行时 swagger 字段层为空（`docs/research/openapi-acquisition-facts.md`：163 处 `@param array`、`required` 仅 17 处、枚举 0），M1 工具数按派生口径为 98/267 | 上游 swagger 只提供路径，字段必须来自 `rest-specs.json` + `corrections.mjs` | M1 工具数不达 M5 指标、创建类工具字段缺失 | 用 `scripts/gen-openapi.mjs` 派生 OAS3.1（`specs/dolibarr/24.0.2/openapi.json`，101 operations / 43 paths）并 `dry_run` 校验；`cover` 如实标注 | 回滚到上一版 `openapi_spec`：控制面 `POST /apps/{id}/specs/{old}/activate` |
| 网关 fork 与上游漂移 | 上游发新版、patch 冲突 | 数据面不可升级 | `vendor/` 固定 tag + `patches/*.patch`，升级走单独 PR | `git checkout vendor/openapi-mcp-gateway@<pinned-tag>` 后重打 patch；`docker compose up -d --build gateway` |
| 按 key 收窄 `inputSchema` 泄露字段名 | 攻击者枚举 key | 字段名信息泄露 | `cacheScope:private` + 必填未授权即工具不可见 | 吊销可疑 key：`POST /api-keys/{id}/revoke`；随后重发策略 |
| 策略快照不可用 | PG 抖动 / 刷新任务挂 | 全部调用被拒（业务中断） | 失败语义 fail-open 于可用性、fail-closed 于授权 | 重启边缘层 `docker compose restart edge`；恢复后快照自动重载 |
| 模板要求 Python ≥3.14，环境不满足 | 部署机只有 3.12 | 控制面起不来 | 建仓时用 `pyproject` 约束并写进 `verify.sh` | 切 `uv python pin 3.12` 并记录偏离（需人签字，`decision/by`） |
| 配置发布把线上工具删光 | 误传错误 spec | agent 大面积 `-32601` | `dry_run` 必须展示"移除 M 个"并要求二次确认 | `PUT /admin/config` 重发上一版 `servers.yml`（版本号递增，审计留痕） |

## 10. 待定清单

| # | 待定项 | 为什么现在不定 | 挂的票号 | 谁定 | 最迟什么时候必须定 |
|---|---|---|---|---|---|
| 1 | Dolibarr 的 spec 从哪来（运行时 swagger vs 反推）、73 条 `cover:ui` 怎么办、MVP 切片 | 需要真实实例才能取 swagger，本机 Dolibarr 未运行 | doli_cli → 应用 spec 与 MVP 验收（#7） | huangAkia | 2026-11-02（M1 开工前） |
| 2 | 四端形态与 key 生命周期（申请/审批/过期/状态机） | 属产品形态决策，影响控制面 P7/P8 交互 | 四端形态与 key 生命周期（#5） | huangAkia | 2026-11-03 |
| 3 | 幂等键是否强制、`guard()` TOCTOU 处理、矩阵乐观锁、迁移可逆 | 需要人拍对"多建一条单据"的容忍度 | 并发与幂等（#11） | huangAkia | 2026-11-03（M2 开工前） |
| 4 | 错误码细分、超时预算、脱敏规则、输入上限、金额精度 | 同上，属运维口径 | 错误面（#12） | huangAkia | 2026-11-03 |
| 5 | key 存储形态（hash/明文）、凭据轮换、审计字段与保留期、限流阈值 | 同上 | 凭据与审计口径（#13） | huangAkia | 2026-11-03（M3 开工前） |
| 6 | 派生的 `openapi.json` 能否充当网关权威输入（上游 swagger 只有路径、字段层为空） | #14 已定"抓取→转 OAS3→dry_run→diff→人工确认"；残余是这份**派生** spec 是否满足网关 `parse_spec` 全部前置 | 确认派生 spec 可作权威输入（结论并在 #7 记录） | huangAkia | 2026-11-04 |
| 7 | 官方 Registry 是否发布 | 已进 §2 非目标，若翻案需重新评估攻击面 | —（本表外，非目标） | huangAkia | 翻案时 |

> 已关闭票对应的待定项不再列在此表：授权语义（#2）、能力清单 schema 与交互（#3）、交付工作流（#8）、控制面↔网关契约（#9）、边缘层形态（#10）。

## 11. 变更记录

| 日期 | 版本 | 改了什么 | 为什么 |
|---|---|---|---|
| 2026-10-31 | v0 | 初版：16 节，含角色故事、架构、数据模型、三级授权、MCP 契约、P1–P10 页面清单、API 草案、12 条不变量、A–F 验收、M0–M3 | 供控制台原型设计 |
| 2026-10-31 | v1 | 按 `docs/workflow/prd-template.md` 重排为 11 节：补 §0 元信息、§1.3 五条量值指标、§2 每条非目标给理由、§3 加非人类角色与唯一权威层、§4 步骤↔断言映射、§5.2 权限矩阵、§6.2 错误码表（含 `-32002`/409/422）、§6.3 幂等语义、§7 八轴表、§8 加越权 C1 与失效 F1、§9 可执行回滚、§10 每条带票号+人+deadline | 过 G1 PRD 门：试跑记录（`docs/workflow/pilot-run-issue-7.md`）查出 v0 六项不过 |
