# 控制面 ↔ 数据面网关契约（v0 草案）

> 对应票 #9「数据面/控制面契约」的剩余五项。Q1（配置怎么下发）已于 2026-10-31 拍板为方案 B：fork 网关加 `PUT /config`；施工图见 `docs/research/openapi-mcp-gateway-patch-plan.md`。本文件给出 Q2–Q6 的推荐答案与一张契约表，供拍板。

## Q2 spec 从哪来、怎么版本化

**存原始 OpenAPI 文档，能力清单是它的第二层派生，不回写 spec。**

- 上游应用 OpenAPI 一律存 `specs/<app>/<version>/openapi.json` + `manifest.json`（`source` = upload | url | probe、`sourceUrl`、`sha256`、`fetchedAt`、`createdBy`、`capabilityManifest` 哈希），**只增版本、不改旧文件**；DB 里 `app_spec_version` 表存同一份元数据 + `status(validating|valid|invalid)`。
- 能力清单（app → 模块 → 接口 → 字段、risk、中文 label、cover）是对该 spec 的注释层，存 DB；发布时 `spec-compiler` 把「spec + 清单 + 策略」编译成网关的 `servers.yml` 等价 JSON。能力清单**永不反写 spec**，否则网关看到的工具与你授权的工具会分叉。
- **校验权威只有网关一处**：fork 的 `PUT /config` 增加 `?dry_run=true`（或 `POST /admin/config:validate`），返回 `{valid, servers[], tools[], errors[{server,kind,message}]}` 但不切换。控制面发布流程固定为：`dry_run → 通过 → PUT /config`。控制面**不重复实现 OpenAPI 解析**（包边界禁止 `apps/api` import vendor，避免两套解析器漂移）。
- **回滚 = 用旧版本再 PUT 一次**，不是"撤销"：网关保留最近 10 个已生效配置快照（`GET /admin/config/{configVersion}` 可取回 body），控制面 DB 的 `config_snapshot` 表存同一份 + 发布人/时间/差异摘要；回滚操作在控制面是一次"以 vN 为内容的新发布"，产生新的 `configVersion`（单调递增），审计链不缺环。
- `configVersion` = 配置内容规范化 JSON 的 sha256（前 12 位），内容相同则幂等（同一版本重复 PUT 直接 200，不重启 session）。

## Q3 配置内容边界

| 内容 | YAML / 网关 | DB / 控制面 | 运行时是否必须 |
|---|---|---|---|
| 上游 spec | 路径或 inline（`specs/<app>/<ver>/openapi.json`） | 版本 + manifest + 校验状态 | 必须 |
| `base_url` / transport | 是 | 展示 + 变更走发布 | 必须 |
| 上游凭据 | **引用名**（env / secret 挂载名），不落 YAML 明文 | 引用与绑定关系；密钥本体进 secret store | 必须 |
| `policy.allow/deny`、tool shaping、`instructions` | 是（编译产物） | 授权矩阵在 DB，编译成每 server 的 allow/deny 只是兜底 | 必须 |
| 应用元数据（名称/类型/负责人/状态） | 否 | 是 | 否（仅控制面） |
| 能力清单（模块/字段/risk/中文 label/cover） | 只以 shaping 形式体现 | **真源** | 部分（risk 供边缘层写防护） |
| api key / grants / 限速阈值 | 否（策略类不走网关） | **真源** | 否（边缘层读） |
| 审计事件 | 否 | 是（写入 + 展示） | 否 |

一句话判据：**"改了它必须重建工具目录" → 进 YAML；"改了它只要换一张授权表" → 只进 DB。**

## Q4 网关缺口的补位

**全部由边缘层承担，v1 不引入 `oauth2 + token_exchange`。**

- 理由：产品形态是「把静态 api key 发给 agent 注册」，OAuth 2.1 那套（PRM、client metadata document、resource 参数、audience 校验）要求 agent 侧先支持 OAuth，多数 agent 只会填一个 header；同时 MCP 自身把授权定为 OPTIONAL。`token_exchange` 还要求外部 IdP——单组织自托管等于凭空多一个组件与一套配置面，v1 收益为零。
- 代价明说：放弃"OAuth 生态互操作"，第三方 agent 平台若只支持 OAuth 接入则接不进来；将来要多租户/对外发布时，升级路径是网关侧 `oauth2+authorization_code` + 边缘层做 token 校验，边缘层的 key 模型可保留为"机器凭据"并存。
- 网关侧配置固定为 `auth: passthrough`（或 `api_key`）——**MCP 端点对边缘层内部开放**，公网只暴露边缘层的 `/mcp`；网关端口不发布。

## Q5 审计落点

**per-call 审计只在边缘层写；网关只写配置变更审计。**

- 边缘层是唯一同时知道「谁（key → 用户）」「调了什么（app__tool）」「参数碰了哪些字段」「被允许还是被拒绝」的地方；网关看不到 key 身份（入站校验在边缘层），也看不到拒绝事件。在网关再写一份 = 两套真相 + 存储翻倍。
- 网关侧审计范围：`PUT /config` 的发起（管理 token id）、`configVersion` 前后值、构建耗时、失败原因、灰度/回滚；这是运维审计，落网关日志 + 回传控制面 `config_snapshot.audit`。
- 存储：审计、key、限速**共用 PostgreSQL 实例但独立表**——`audit_events`（按天分区、默认保留 90 天、可配）、`api_keys`、`grants`、`rate_limit_*`（单副本进程内令牌桶，多副本才上 Redis）。审计写失败 fail-open（业务不阻断）但必须告警并计数。
- 网关侧 per-call 审计中间件列为 **v2 可选项**（用于对账"边缘层说放行、网关却失败"的内部调用差异），不进 MVP。

## Q6 失败语义

| 场景 | 行为 |
|---|---|
| 控制面不可用 | `/mcp` 继续服务——边缘层只依赖"最后已知策略快照"（key/grants 60s TTL + 磁盘/内存快照），不依赖控制面在线 |
| `PUT /config` 期间 | **不阻塞** `tools/call`：新 Gateway 在旁路完整构建 → 原子替换 registry 指针 → 旧实例排空 30s |
| 新配置构建失败 | 保留旧配置并返回 `{applied:false, error{kind,server,message}, activeConfigVersion}`；控制面显示"发布失败，线上仍为 vN" |
| 边缘层拿不到策略（DB 挂） | 用最后已知快照继续服务（**fail-open 于可用性**）并告警；**但绝不"无授权放行"**——快照不存在/过期超过阈值（10 min）时按 fail-closed 返回 503 + `-32001` |
| 网关不可用 | 边缘层把该 `app__tool` 标记 degraded，`tools/list` 可保留（或按 key 的 `strictTools` 策略剔除），`tools/call` 返回上游不可用错误；不影响其他应用 |
| 边缘层自身挂 | 单点：v1 接受（单组织自托管）；横向扩容 = 多副本 + 共享 Redis（限速/失效广播）+ 无状态 |

## 契约表（控制面 ↔ 网关）

| 字段 / 接口 | 方向 | 频率 | 失效语义 | 负责人 |
|---|---|---|---|---|
| `PUT /admin/config`（body = `{configVersion?, servers{…}}`） | 控制面 → 网关 | 每次发布 / 回滚 | 失败不切换，返回当前 `activeConfigVersion` | 控制面发布器（`packages/spec-compiler` 产出） |
| `?dry_run=true` 校验 | 控制面 → 网关 | 每次发布前 | 只读，无副作用 | 同上 |
| `GET /admin/config` / `/{version}` | 控制面 → 网关 | 发布后核对、回滚取回 | 404 即快照已淘汰 | 运维/控制面 |
| `GET /healthz`（含 `configVersion`、server 数、lastSwapAt） | 运维 → 网关 | 探针 10s | 200/503 | 部署 |
| `/{app}/mcp`（MCP 协议） | 边缘层 → 网关 | 每 tool 调用 | 见 Q6 表 | 边缘层 upstream client |
| 配置变更审计（token id、版本前后、耗时、结果） | 网关 → 日志/控制面 | 每次 PUT | 写失败仅告警 | 网关 admin 模块 |
| 策略快照（key + grants + 工具目录） | 控制面 DB ← 边缘层只读 | 60s TTL 拉取 | 拉不到用最后快照，超 10 min fail-closed | 边缘层 |

## 仍未定（不阻塞本票关闭）

- `configVersion` 与镜像 tag / 控制面发布快照的对应关系由 `release` skill 固定（票 #8）。
- 每 app 的上游凭据引用格式取决于部署形态（compose secret vs k8s secret），落地在 #6 的 `deploy/` 目录。
- 多副本边缘层（Redis 失效广播）明确不在 MVP。