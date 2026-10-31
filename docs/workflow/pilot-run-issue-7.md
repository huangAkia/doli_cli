# 试跑记录：拿子票 #7 走一遍四道门

> 票 #8 的验收要求："拿本地图里的一个子票按此工作流试跑一遍，产物齐全、门能拦住缺项。"
> 试跑对象：**#7「Dolibarr 的 OpenAPI 从哪来 + 267 个功能点的 MVP 切片与验收链」**（grilling 票，进行中，六问待裁决）。
> 试跑时间：2026-10-31。执行方式：不产出新实现，只做 **门的审计**——用 `verification-gates.md` 的检查项去卡 #7 当前已有的产物（`docs/prd/prd-v0.md` + `docs/specs/*`），看门会不会放行。

## 结论先行

**门拦住了。** G1 有 6 项不通过、G2 五份产物全缺。被拦下的部分恰好就是 #7 该产出的东西——说明这套门不是仪式，它指向的是真实缺项。

同时发现**工作流自身一个缺陷**（见 §4），需要 PRD 升到 v1 时一并修。

## 1. G1 PRD 门审计（对象：`docs/prd/prd-v0.md`）

| # | 检查项 | 结果 | 证据 |
|---|---|---|---|
| 1 | 元信息完整 | ❌ | 无 §0 元信息（负责人 / 关联票 / 状态 / 上游笔记路径全缺） |
| 2 | 目标可测量 | ❌ | §2 只写"把链路打通"，无数值指标、无测量方式 |
| 3 | 非目标有理由 | ❌ | §2 只写"v1 不做"，无"为什么不做" |
| 4 | 角色含机器身份 | ✅ | §3 含 agent / 上游系统 |
| 5 | 权限权威唯一 | ⚠️ | §7 写了三级授权语义，但没写"哪一层是最终裁决者"（该结论在票 #9 的评论与 `docs/research/control-plane-gateway-contract.md`，未回写 PRD） |
| 6 | 主流程有断言支撑 | ⚠️ | §4 十条用户故事对应 §13 六条断言；US-9（回滚）、US-10（策略失效）里 US-10 有 F、US-9 无对应断言 |
| 7 | 8 轴压测填满 | ❌❌ | **PRD 完全没有压测节**——`boundary-stress-checklist.md` 的 8 轴，只有"权限越界"被 §12 部分覆盖，其余 7 轴（并发、幂等、超时、空长、限流、回滚、凭据）全缺 |
| 8 | 验收可二值判定 | ✅ | §13 A–F 含越权 C、失效 F、端到端 A，均有码值/字段集合 |
| 9 | 回滚可执行 | ⚠️ | §11 有 `configVersion` 回滚语义；缺"风险 / 触发条件 / 回滚动作"表（模板 §9） |
| 10 | 待定全有票号 | ⚠️ | §14 五行有票号，但地图 `Not yet specified` 的 5 条（审计字段口径与保留期、限速阈值、OpenAPI 自动导入程度、是否发布 Registry、移动端形态）未进 PRD §14 |

**G1 判定：不通过**（3 项 ❌、3 项 ⚠️）。放行条件：补 §0 / §2 指标 / §2 非目标理由 / 新增压测节 / 补回滚表 / 把地图 5 条雾并进 §14。

## 2. G2 规格门审计

| # | 产物 | 结果 | 说明 |
|---|---|---|---|
| 1 | 上游应用 spec | ❌ | `specs/dolibarr/<version>/openapi.json` 不存在；#7 的 Q1（运行时 swagger + doli_cli 补丁）还没定，所以现在也不可能存在 |
| 2 | 控制面 API 契约 | ❌ | 仓是 `doli_cli`，`mcp-hub` 未建；PRD §10 只有草案（且是手写文本，不是生成物） |
| 3 | 数据模型 + 迁移 | ❌ | PRD §6 有 10 实体表，无 DDL / 无 Alembic 迁移 / 无 downgrade |
| 4 | 验收用例 | ❌ | `tests/contract/`、`tests/e2e/` 不存在；§13 A–F 是自然语言，不可执行 |
| 5 | 错误码表 | ❌ | §8 只散列了 4 个码（`-32601` / `-32602` / `503+-32001` / `429`），无"谁返回 / 调用方应做什么"两列，也无 `-32603` 等上游错误映射 |
| 6 | 权限矩阵 | ❌ | §7 是语义描述；无"角色 × 实体 × 读/写"矩阵表，无唯一索引与 `required ⇒ grantable` 约束的落点（约束在 `capability-schema-v0.md` §9，未进契约） |
| 7 | 零漂移 | ❌ | 无生成脚本、无 `packages/contracts` |

**G2 判定：不通过**（7/7 缺）。这不是 #7 的失败——#7 本来就是"把 spec 从哪来定下来"的票；门在这里的作用是**证明 #7 不能靠一句"用 Dolibarr 自带 swagger"就关票**，必须把 spec 落成文件并测零漂移。

## 3. G3 / G4

未执行。理由：仓内无实现、无运行环境（Dolibarr 未起）。记录判据：**缺 G2 产物时不得跳到 G3**——这是门之间的依赖，不是建议。

## 4. 试跑发现的工作流自身缺陷

| # | 缺陷 | 后果 | 修法 |
|---|---|---|---|
| 1 | **模板立在 PRD v0 之后**：`prd-template.md` 要求 §0 元信息、§7 八轴表、§9 回滚表，而 PRD v0 写在模板之前，结构对不上 | 按现模板审，PRD v0 永远过不了 G1；容易变成"改判据迁就产物" | PRD 升 v1 时按模板重排（保留 v0 内容，不删结论），并把 §14 与地图 5 条雾合并去重 |
| 2 | 门检查项与"仓位"耦合：G2 假定 `packages/contracts` 存在，但 `mcp-hub` 仓还没建 | 在 `doli_cli` 里跑 G2 永远红 | G2 分两档：**设计基线仓**只查"产物是否存在且自洽"；**实现仓**才查零漂移与 CI |
| 3 | 8 轴压测清单与 PRD 章节号冲突（模板 §7 是压测，PRD v0 §7 是三级授权） | 指路失效 | v1 重排时以模板章节号为准，旧号在变更记录里留映射 |

## 5. 关 #7 之前必须落盘的东西（门给出的清单）

1. `specs/dolibarr/<version>/openapi.json` + `manifest.json`（source / sha256 / fetchedAt / generator）。
2. spec 的**生成脚本**（`tools/apps/dolibarr/build-spec.mjs` 或等价物），并使 dry_run 能跑。
3. **能力清单实例**（267 条 → 98 个 MCP 工具），字段级 `grantable` / `risk` / `cover` 齐备——由 `capability-schema-v0.md` 的 schema 校验。
4. `docs/specs/error-codes.md`（错误码表，含上游错误映射）。
5. `docs/acceptance/m1-dolibarr-readonly.md`（验收 A–G 的可执行形式：命令 + 期望输出）。
6. PRD v1（按模板重排 + 八轴压测答案 + 回滚表 + 待定并表）。

## 6. 结论

- 四道门的**判据可执行、结果可二值**，在完全没有实现的情况下就能指出 13 处缺项 → 满足 #8 的验收标准。
- 门与 wayfinder 的关系按 `README.md` 的取舍执行：#7 允许跨会话推进，但**关闭它必须同时满足 G1 + G2 对应项**。
- 待办：上面的 6 条清单 = #7 的产出定义；PRD v1 与 #7 的 spec 落地应在同一轮交付，避免两版 PRD 并存。

---

## G1 复跑：PRD v1（2026-10-31 19:50）

按 `verification-gates.md` G1 的 10 项，对 `docs/prd/prd-v1.md` 逐项自查（判者：AI 自查，需人复核）：

| # | 检查项 | 结果 | 证据 |
|---|---|---|---|
| 1 | 元信息完整 | ✅ | 父票 #1 + 决策票 #2/#3/#4/#6/#8/#9/#10 + 在办 #7 + 待定 #5/#11–#14；12 份事实笔记给出路径与一句话结论 |
| 2 | 目标可测量 | ✅ | M1–M5 五条指标均带数值 + 测量方式 + 时间点（如 M1 < 30 min / 记录 3 次接入 / M1 验收时） |
| 3 | 非目标有理由 | ✅ | 7 条非目标，逐条给出"为什么不做"（成本/风险/无真实需求）与翻案条件 |
| 4 | 角色含机器身份 | ✅ | agent 与「策略刷新任务」为非人类角色；每个"不能做"指向边缘层/网关/控制面具体层 |
| 5 | 权限权威唯一 | ✅ | §3 末「唯一权威层声明」：入站拒绝归边缘层、上游参数归网关、冲突以网关为准并记审计 |
| 6 | 主流程有断言支撑 | ✅ | §4.1 十步每步带「对应断言」列（A1/A2/A3/A5 …），§4.2 失败分支覆盖 11 种 |
| 7 | 8 轴压测填满 | ✅ | §7 八行：3 行给答案、5 行挂 #11/#12/#13 票号（无裸"待定"） |
| 8 | 验收可二值判定 | ✅ | A1–A3 端到端 + C1 越权 + F1 失效 + D1/E1；每条给 `jq`/状态码/时间戳判定方式 |
| 9 | 回滚可执行 | ✅ | §9 六条风险，回滚动作到命令/入口一级（`POST /apps/{id}/specs/{old}/activate`、`docker compose restart edge`、重发上一版 `servers.yml`） |
| 10 | 待定全有票号 | ✅ | §10 七行：票号 + 责任人 huangAkia + deadline（2026-11-02 ~ 11-04） |

**结论**：10/10 自评通过；**待人在票评论留一行 `gate: G1 passed by <人> @ <日期>` 才算正式过门**（G1 主判 = AI 自查 + 人签字）。过门后解锁 G2：按 `spec-lock.md` 五份产物开工。

**仍未满足 G2 的部分（与 PRD 无关，属规格产物）**：`packages/contracts` 零漂移脚本（依赖 mcp-hub 建仓）。其余四件已于 2026-10-31 20:05–20:20 落盘：`specs/dolibarr/24.0.2/openapi.json` + manifest、`scripts/gen-openapi.mjs`、`docs/specs/error-codes.md`、`docs/acceptance/m1-dolibarr-readonly.md`、能力清单实例 `specs/dolibarr/24.0.2/capabilities.json`（见下节）。

---

## G2 复跑：错误码表与验收用例（2026-10-31 20:05）

G2 的 6 件产物里已落 2 件，都是**可施工但带 provisional 标记**的形态（因为 #12 未签字）：

| 产物 | 状态 | 证据 | 未定项归票 |
|---|---|---|---|
| `docs/specs/error-codes.md` | ✅ 落地（provisional） | 8 节：分层责任、6 个 JSON-RPC 错误码、HTTP 层、上游 8 行映射、`data` 结构、脱敏白名单、审计 `reason_code` 13 枚举、待定 5 行 | #12 |
| `docs/acceptance/m1-dolibarr-readonly.md` | ✅ 落地（可执行） | 7 个用例 A1/A2/A3/C1/D1/E1/F1，每条给前置自检、`curl` 命令、期望断言、失败含义；含 `scripts/acceptance-m1.sh` 骨架与 `runs/<date>.md` 留档约定 | #12（阈值）/ #13（审计口径） |
| `specs/dolibarr/24.0.2/openapi.json` + manifest | ✅ 落地（派生，2026-10-31 19:50） | `scripts/gen-openapi.mjs` 从 `rest-specs.json` 生成：**101 operations / 43 paths / 100 codes**；manifest 带 `sourceSha256` / `openapiSha256` / `counts`（267 功能点、ok 88 / partial 30 / ui 73 / none 74 / out 2、REST 可执行 118）/ `diagnostics`（明说未含 cover=ui·none、响应 schema 故意宽松、枚举未展开） | 上游真 swagger 到了再换（#7 / #14） |
| spec 生成脚本 | ✅ 落地 | `scripts/gen-openapi.mjs`：Node 零依赖，读 `rest-specs.json` → 写 OpenAPI 3.1 + manifest；`ELECTRON_RUN_AS_NODE=1` 可跑（本机 PATH 无 node） | — |
| 能力清单实例（267 → MCP 工具目录） | ✅ 已落（2026-10-31 20:20） | `scripts/gen-capabilities.mjs` → `specs/dolibarr/24.0.2/capabilities.json`：267 能力，`executable=true` 98（read 37 / write 50 / destructive 11），可授权字段 1048，schema 校验 violations=0 | #7 |
| `packages/contracts` 零漂移脚本 | ✅ 已落（2026-10-31 21:05，在 `huangAkia/mcp-hub`） | `scripts/gen-contracts.sh --write/--check` + `packages/schema/gen_contracts.py`：从 Pydantic 模型导出 JSON Schema + TS，`--check` 生成到临时目录后 `diff -r` 比较，有漂移即非零退出；接入 `scripts/verify.sh`（G3 门） | 首次 `--write` 待有 python 的环境执行 |

**判定**：G2 达成 **6/6**（错误码表、可执行验收、openapi+manifest、生成脚本、能力清单实例、契约零漂移脚本）。最后一件随 `huangAkia/mcp-hub` 建仓落地：`scripts/gen-contracts.sh` 已写成 `--write` / `--check` 双档并接进 `verify.sh`，本机无 python 故只验证了脚本逻辑与 `SKIP` 分支，首次真实导出必须在 CI 或本地 python 环境补跑。#14（OpenAPI 获取路径）研究已于 2026-10-31 20:20 关闭：Dolibarr 运行时 swagger 只有路径、字段层为空，故 spec 一律走派生（`scripts/gen-openapi.mjs`）+ 人工确认后入库；#7 剩余唯一待裁决点是「这份派生 spec 能否充当网关权威输入」，需在 mcp-hub 建仓后跑 `dry_run` 实证。

**结论**：#7 的关闭条件不变（G1 + G2 对应项），但它的不可替代产出已经收敛为一件事——**确认这份派生的 `openapi.json` 能否充当网关的权威输入**（能 → 其余三件都是它的下游；不能 → 必须拿到上游 `explorer/swagger.json`）。

## G2 收口：`mcp-hub` 建仓与首版骨架（2026-10-31 21:05）

**仓**：`huangAkia/mcp-hub`（private，main 首提交 `458a0e7`，27 个文件）。

按票 #6 的分层落骨架，G2 最后一件（契约零漂移）随仓落地：

| 产物 | 证据 |
|---|---|
| 分层骨架 | `apps/{api,edge,console}`、`packages/{schema,contracts,spec-compiler,ui}`、`vendor/UPSTREAM.md`、`justfile`、`docker-compose.yml` |
| 能力清单与授权模型 | `packages/schema/mcp_hub_schema/models.py`：`Field`/`Operation`/`App`/`AppCapabilityDoc`/`Grant`/`GrantMatrix`/`ApiKey` + V1–V10 校验 + `build_input_schema()` + `derive_risk()` |
| 契约零漂移（G2 第 6 件） | `packages/schema/gen_contracts.py` + `scripts/gen-contracts.sh --check`（导出到临时目录后 `diff -r`，差异即失败） |
| 分层纪律 lint（G3） | `scripts/lint-layers.sh`：9 条规则（api 禁 vendor/edge、edge 禁 vendor/api/spec-compiler、packages 禁 apps/vendor），本地实跑全绿 |
| G3 汇总入口 | `scripts/verify.sh`：lint → 契约零漂移 → 编译 → 单测 → 能力清单校验；环境缺失记 `SKIP` 并计数 |
| 能力清单入库体检 | `scripts/validate_capabilities.py`：把生成的 `capabilities.json` 适配进 schema 模型，跑完报「能力数 / 工具数 / 可授权字段」 |
| 规格与产物平移 | `specs/dolibarr/24.0.2/{openapi.json,manifest.json,capabilities.json}` + `scripts/gen-{openapi,capabilities}.mjs` 已入新仓 |

**遗留**：`docs/` 与 `.agents/skills/delivery-workflow` 尚未平移（新仓 `docs/README.md` 写明真源暂在 doli_cli）；`vendor/openapi-mcp-gateway` 尚未 fork pin；`gen-contracts.sh --write` 首次真实导出待 python 环境。

**对 #7 的影响**：#7 剩下的不可替代产出仍是「派生 spec 能否充当网关权威输入」，但**前置条件（仓与契约脚本）已具备**，等网关 fork 落地后即可跑 `PUT /admin/config?dry_run=true` 实证。

## #7 残余实证：派生 spec 直接喂 vendor 网关（2026-10-31 20:15）

**问**：这份派生的 `openapi.json` 能否充当网关的权威输入？
**答**：**能，但必须先修三处真实缺陷**（三处都是「不修就静默丢能力/直接拒载」，不是风格问题）。

**做法**：`mcp-hub` 里 vendored `mroops0111/openapi-mcp-gateway` v0.8.0（pin `ba3a7e65`，未打补丁），用上游自带的 CLI `--dry-run` 跑 `config/gateway/m1.yml`，不触网（Dolibarr 未运行）。

| 轮次 | 结果 | 暴露的缺陷 |
|---|---|---|
| 1 | ✗ `Invalid / Parameter ________ of upstream_callable cannot start with '_'` | **D1 字段名不是合法 Python 标识符**：`contcats[]`、`usercats[]`、3 个占位名「（必填业务字段）」。网关用 pydantic `create_model` 逐 operation 造参数模型 ⇒ 整份配置被拒 |
| 2 | ✓ 但 `Registered 65 MCP tool(s)`（预期 101） | **D2 端点被静默覆盖**：生成器按编码逐条写 `pathItem[method]`，同一 `(method, path)` 被多条编码共享时后写覆盖前写（36 条编码被吃掉） |
| 3 | ✓ 65 工具，但日志 `WARNING: Tool already exists: b0012` | **D3 operationId 重名**：B0012 一个编码两个端点（`/validate`、`/approve`），复用 code 导致工具互相覆盖 |
| 4 | ✓ **65 工具 / 65 唯一名 / 0 警告** | — |

**修法**（`scripts/gen-openapi.mjs`，doli_cli `cd04d96`）：

1. 数组后缀归一成 `type=array`；非标识符名**丢弃并计数**（`manifest.droppedFields=3`：B0021 / D0016 / H0023），不做静默改写。
2. 按 `(method, path)` **分组**：`properties` 取各意图并集、`required` 取交集；被折叠的 36 条编码进 `x-dolibarr-codes` 与 `manifest.collapsed`（授权仍按编码登记，别名挂主编码生效）。
3. `operationId` 全局唯一：`stateAction` 匹配的端点拿基名，其余加路径尾段后缀（`B0012` = `/validate`，`B0012_APPROVE` = `/approve`）。

**口径变化（已回写 PRD v1 §1.3 M5）**：**98 个可执行能力 → 65 个 MCP 工具**（多对一：能力是「意图」，工具是「端点」）；`GET` 类工具目前只有 path 参数，列表筛选（`sqlfilters`/`limit`/`page`）未测绘，进 M2。

**证据**：`mcp-hub` 的 `specs/dolibarr/24.0.2/gateway-dryrun.json`（配置与 spec 的 sha256、65 工具、方法分布 get 16 / post 28 / put 11 / delete 10、三处缺陷的修法与验证状态、4 条已知缺口）。

**仍未验证**：真实启动（`just up`）时 `${DOLI_BASE}` 是否展开、上游鉴权、响应投影与字段裁剪；`PUT /admin/config?dry_run=true` 是**我方补丁**，上游只有 CLI 形态，补丁尚未落（`vendor/UPSTREAM.md` 的补丁纪律已写好）。
