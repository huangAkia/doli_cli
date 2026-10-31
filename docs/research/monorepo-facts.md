# monorepo 骨架与技术栈（wayfinder 票 #6 研究笔记）

> 采集 2026-10-31。方法：直接读两个上游仓库的一手文件树与源文件（`gh api` 递归树 + raw 原文），不依赖二手描述。
> 前提（不重新论证）：四层架构、模板只做控制面、网关 fork + patch series、边缘层聚合单一 `/mcp` 均已定。

## 一句话结论

**顶层重排为 `apps/{api,edge,console,portal}` + `packages/{schema,contracts,spec-compiler,ui}`（只搬顶层、内部结构不动）；网关以 `vendor/` + `patches/` 纳入；能力清单以 `packages/schema` 的 Pydantic 模型为唯一真源，我们的 OpenAPI 与网关的 `servers.yml` 都只是单向派生物；MVP 只建 api + edge + console，C 端用 portal 的 PWA 形态、不建 Expo；不引入 turbo/nx。**

## 1. 推荐的目录树（可直接执行）

```bash
# —— 控制面（模板 backend/ 原样迁入，只改顶层路径）——
mkdir -p apps/api/app/api/routes          # REST：systems/documents/keys/grants/audit
mkdir -p apps/api/app/core                # 配置、DB、安全（模板原有）
mkdir -p apps/api/app/models              # 写侧 repository / CRUD（表定义在 packages/schema）
mkdir -p apps/api/app/alembic/versions    # 迁移脚本
mkdir -p apps/api/app/frontend            # 前端构建产物落点（gitignore，勿手改）
mkdir -p apps/api/tests                   # pytest：unit / api / crud
# —— 控制台（模板 frontend/ 原样迁入）——
mkdir -p apps/console/src/routes          # TanStack Router 文件路由
mkdir -p apps/console/src/components      # shadcn/ui + 业务组件
mkdir -p apps/console/src/client          # 生成的 TS client（勿手改）
mkdir -p apps/console/src/lib apps/console/src/hooks
mkdir -p apps/console/tests               # Playwright
# —— 边缘策略层（自建，独立部署）——
mkdir -p apps/edge/src/mcp_hub_edge/api       # 单 /mcp（Streamable HTTP，2026-07-28）
mkdir -p apps/edge/src/mcp_hub_edge/auth      # Bearer key → 用户 + 授权
mkdir -p apps/edge/src/mcp_hub_edge/policy    # 按 key 裁工具 / inputSchema / 响应投影
mkdir -p apps/edge/src/mcp_hub_edge/upstream  # 到网关 /{app}/mcp 的 HTTP 客户端
mkdir -p apps/edge/src/mcp_hub_edge/audit     # 审计批量写入
mkdir -p apps/edge/tests
# —— C 端门户 / 移动端（占位）——
mkdir -p apps/portal/src/routes apps/portal/src/components
mkdir -p apps/mobile
# —— 共享包 ——
mkdir -p packages/schema/src/mcp_hub_schema/models packages/schema/src/mcp_hub_schema/enums packages/schema/src/mcp_hub_schema/export
mkdir -p packages/schema/tests
mkdir -p packages/spec-compiler/src/mcp_hub_spec_compiler/compile packages/spec-compiler/src/mcp_hub_spec_compiler/render
mkdir -p packages/spec-compiler/tests/golden
mkdir -p packages/contracts/openapi packages/contracts/jsonschema packages/contracts/ts packages/contracts/gateway
mkdir -p packages/ui/src/components        # 预留跨端组件
mkdir -p packages/react-email              # 模板原有
# —— 外部输入与数据面 ——
mkdir -p specs/dolibarr                    # 上游 OpenAPI + manifest（只增版本）
mkdir -p specs/_template                   # 新应用接入模板
mkdir -p vendor/openapi-mcp-gateway        # 上游源码 @ ba3a7e6，只读
mkdir -p patches                           # 0001..0005 补丁序列
mkdir -p deploy/compose deploy/traefik deploy/images   # hub 栈编排与镜像
# —— 测试 / 工具 / AI 脚手架 ——
mkdir -p tests/contract                    # 跨服务契约测试
mkdir -p tools/apps/dolibarr               # doli_cli JSON → 上游 OpenAPI（票 #7）
mkdir -p docs/research docs/prd docs/adr docs/specs
mkdir -p .agents/skills/web-probe .agents/skills/spec-validate .agents/skills/release
```

占位文件（空目录不进 git）：`apps/portal/README.md`、`apps/mobile/README.md`（各写明形态与触发条件）、`vendor/openapi-mcp-gateway/UPSTREAM`（上游 URL + SHA `ba3a7e65cf325c3f6bb6d235022d272dc0b12e69`）。

三条落地约束：① **只搬顶层**——`apps/api/app/**` 内部保持模板原样，否则模板文档与上游对照全部失真；② `apps/api/app/frontend` 是构建产物（模板 `vite.config.ts` 的 `outDir` 指向它），必须 gitignore，AI 不得当源码读；③ `vendor/`、`patches/`、`packages/contracts/` 只允许"打补丁/生成"，不允许手写。

## 2. 布局取舍：重排 vs 保持模板原样

| 维度 | 重排 `apps/*` + `packages/*`（推荐） | 保持模板原样 |
|---|---|---|
| 目录名即角色 | `console/api/edge/portal` 自解释 | `backend/` 实为控制面、`frontend/` 实为 B 端，边缘层只能以 `edge/` 与二者并列 |
| 新端落位 | 固定槽位，加端不改别人 | 每加一端都要在根上再发明一个名字 |
| AI 读完整链路 | 一条线走完 console→api→compiler→edge→vendor→specs | 需靠 AGENTS.md 记别名，否则 agent 会以为 `backend/` 就是全部后端 |
| 与模板对照 | 永久分叉，不能机械 cherry-pick 模板演进 | 1:1 可对照，模板更新可直接抄 |
| 一次性成本 | 约 18 处路径引用，半天 | 0 |
| 后补成本 | — | 四端齐了再搬，成本 ×3，还要改运行中的 CI 与镜像名 |

**迁移代价清单（已核对的硬编码点）**：根 `package.json` 的 `workspaces: ["frontend","packages/*"]`（[package.json](https://raw.githubusercontent.com/fastapi/full-stack-fastapi-template/master/package.json)）；根 `pyproject.toml` 的 `[tool.uv.workspace] members=["backend"]`（[pyproject.toml](https://raw.githubusercontent.com/fastapi/full-stack-fastapi-template/master/pyproject.toml)）；`backend/Dockerfile` 的 `COPY frontend/...`、`COPY ./backend/...`、`uv sync --package app`（[Dockerfile](https://raw.githubusercontent.com/fastapi/full-stack-fastapi-template/master/backend/Dockerfile)）；`frontend/vite.config.ts` 的 `outDir: "../backend/app/frontend"`（[vite.config.ts](https://raw.githubusercontent.com/fastapi/full-stack-fastapi-template/master/frontend/vite.config.ts)）；`backend/app/main.py` 的 `FRONTEND_DIR` 与 `app.frontend("/", directory=...)`（[main.py](https://raw.githubusercontent.com/fastapi/full-stack-fastapi-template/master/backend/app/main.py)）；`compose.override.yml` 的 `dockerfile: backend/Dockerfile` 与 watch 路径（[compose.override.yml](https://raw.githubusercontent.com/fastapi/full-stack-fastapi-template/master/compose.override.yml)）；`scripts/generate-client.sh` 的 `cd backend` / `mv openapi.json frontend/` / `bun run --filter frontend generate-client`（[generate-client.sh](https://raw.githubusercontent.com/fastapi/full-stack-fastapi-template/master/scripts/generate-client.sh)）；工作流的 `working-directory: backend` 与 paths-filter `backend/**`、`frontend/**`（[test-backend.yml](https://raw.githubusercontent.com/fastapi/full-stack-fastapi-template/master/.github/workflows/test-backend.yml)、[playwright.yml](https://raw.githubusercontent.com/fastapi/full-stack-fastapi-template/master/.github/workflows/playwright.yml)）；`.pre-commit-config.yaml` 的 `uv run mypy backend/app` 与 `frontend/src/client` 排除项（[.pre-commit-config.yaml](https://raw.githubusercontent.com/fastapi/full-stack-fastapi-template/master/.pre-commit-config.yaml)）；根 `pyproject.toml` 的 typos exclude 与 `.gitignore` 的 `backend/app/frontend/`。全部是机械替换，且发生在写业务代码之前——**建议在仓库创建时一次做完**。

若选择先保模板路径开工：硬触发点 = **第二个前端入口（portal）出现前**必须完成重排，把上表当迁移工单。

**模板现状与先行笔记（`full-stack-fastapi-template-facts.md`）的 4 处偏差**（README 与目录树已变）：① 根上已有 bun 与 uv 两个 workspace 根，不是"backend + frontend 双目录"；② 前端不再是独立 nginx 容器——`backend/Dockerfile` 用 `oven/bun:1` 构建前端并拷入 `backend/app/frontend`，FastAPI 同域托管；③ 编排文件是 `compose.yml` + `compose.override.yml` + `compose.deploy.yml`（不是 `docker-compose.yml`）；④ 模板**没有** `AGENTS.md`，`.agents/skills/{fastapi,sqlmodel}` 是指向包内技能的 symlink（mode 120000），只有 `library-skills` 是真文件（[目录树](https://api.github.com/repos/fastapi/full-stack-fastapi-template/git/trees/master?recursive=1)）。另：后端 Python `>=3.14`、mypy + ty 双类型检查、Git hooks 用 `prek`（[backend/pyproject.toml](https://raw.githubusercontent.com/fastapi/full-stack-fastapi-template/master/backend/pyproject.toml)）。

## 3. 包边界与依赖方向

| from → to | 判定 | 理由 |
|---|---|---|
| `apps/api` → `packages/schema`、`spec-compiler` | 允许 | 控制面是能力清单唯一写者与配置发布者 |
| `apps/edge` → `packages/schema` | 允许 | 鉴权与裁剪要读同一份字段 / risk 类型 |
| `apps/edge` → 共享 PostgreSQL（与控制面同库） | 允许**只读**（key / grant / 工具目录），禁止写 | 票 #10 已定"同栈同 DB"，60s 缓存；写归控制面 |
| `apps/edge` → `apps/api` | 禁止 import，也不借道写接口 | 两进程独立部署；若将来物理隔离 DB，退化为 `GET /internal/v1/policy-snapshot` |
| `apps/edge` → `packages/spec-compiler` | 禁止 | 编译只允许一个写者，避免两处生成逻辑漂移 |
| `apps/api` → `apps/edge` | 禁止 | 边缘层可整体替换；控制面只发快照 |
| `apps/api`、`apps/edge` → `vendor/**` | 禁止 import；仅 HTTP（`PUT /admin/config`、`/{app}/mcp`） | vendor 是外部代码，升级即换实现 |
| `apps/console` → `packages/contracts` | 允许（唯一数据入口） | 类型由生成保证，不手写 |
| `apps/console` → `apps/api` | 禁止直连（不得绕过 generated client） | 防止契约漂移检查被绕过 |
| `apps/console`、`apps/portal` → `packages/ui` | 允许 | 跨端组件复用，无业务逻辑 |
| `packages/schema` → 任何 `apps/*`、`spec-compiler` | 禁止（反向依赖） | 叶子包必须可单测、可独立发布 |
| `packages/spec-compiler` → `packages/schema` | 允许；→ DB / 网络 / apps | 纯函数编译，golden 文件验收 |
| 任何代码 → `packages/contracts` | 禁止手改、禁止 Python import | 单向派生物，只由脚本写 |
| `patches/**` → `vendor/**` | 唯一合法改动方式（`git apply`） | 保证可 rebase 上游 |

## 4. 共享 schema 单一真源

**真源 = `packages/schema` 的 Pydantic v2 模型**（App / Capability / Operation / Field / RiskLevel / Grant / ApiKey）；SQLModel 表定义在同一包，**api 写、edge 只读**，Alembic 迁移脚本留在 `apps/api`。DB 只是存储、不是真源。理由：模板既有路径就是 Pydantic → OpenAPI；模型可被 mypy/ty 检查、可被 AI 直接读；JSON Schema 表达不了 risk × grant 的关系语义。

```
packages/schema (Pydantic 真源)
  ├─ apps/api 的 SQLModel 表 ── Alembic ──> PostgreSQL ──(只读)──> apps/edge
  ├─ FastAPI OpenAPI ── openapi-ts ──> packages/contracts/ts ──> apps/console
  ├─ export_json_schema() ──> packages/contracts/jsonschema ──> 表单校验 / edge 入参校验
  └─ spec-compiler(清单 + specs + policy) ──> contracts/gateway/servers.yml ──PUT /config──> vendor
```

**两个 OpenAPI 必须严格分开**：

| | 控制面 API（我们的） | 上游应用 OpenAPI（外部输入） |
|---|---|---|
| 来源 | Pydantic 模型 → FastAPI 生成 | 导入 / `web-probe` skill 探测 / 票 #7 生成 |
| 存放 | `packages/contracts/openapi/`（生成物） | `specs/<app>/<version>/openapi.json` + manifest（source、sha256、fetchedAt） |
| 消费者 | `apps/console` 的 TS client | 网关（`servers.yml` 的 `spec:`）、控制面（展示 / 版本 diff） |
| 变更门 | `contract-drift`（生成后零 diff） | `spec-validate` skill + manifest 校验；只增版本，不改旧文件 |

能力清单是上游 spec 的**第二层派生**（补 risk / 授权 / 中文标签），不回写 spec；这是"字段可授权"能成立的前提（原型里字段不是可授权资源）。

**生成链路（票内第 6 问）**：① `tools/apps/dolibarr/`（票 #7）把 doli_cli 的 JSON 变成上游 OpenAPI，产物进 `specs/`，生成器不进部署；② `packages/spec-compiler` 在每次发布时把「能力清单 + specs + 策略」编译成 `servers.yml` 等价 JSON，golden 对比；③ 两者都不在控制面请求路径上——控制面只做导入 / 版本 / 展示 / 触发发布。

## 5. 四端落位

| 端 | 位置 | 身份 | MVP |
|---|---|---|---|
| B 端控制台 | `apps/console` | 模板 JWT | ✅ |
| C 端门户 | `apps/portal` | 终端用户（复用 JWT 中间件，独立登录页与路由树） | PWA 形态，MVP 后 |
| 移动端 | `apps/mobile`（仅占位 README） | — | ❌ |

**移动端选择 PWA，不建 Expo**。理由：单一代码栈、无应用商店与 EAS 流水线、CI 不翻倍；hub 的移动场景是看授权 / 审批 / 审计，PWA 足够。反面（Expo）代价：Metro 与 bun workspaces 需额外 hoisting 配置、`packages/ui` 是 DOM 组件不可复用、TanStack Router 要换 Expo Router、凭据要进 SecureStore、CI 加 prebuild/EAS——成本翻倍且不带来 MVP 价值。分包影响：PWA 只是 portal 的构建模式（manifest + service worker），零新包；Expo 则是新 app + 新构建链 + 新 CI。

**MVP 直说**：只交付 `apps/api` + `apps/edge` + `apps/console`；portal 的 PWA 排在 MVP 之后，骨架里留位（`apps/portal/README.md` 写明形态与触发条件）。

## 6. AI 脚手架与验证门

**`AGENTS.md` 七块**：① 目录地图（一行一目录 + 一句话职责 + "改这里会影响谁"）；② §3 依赖方向表原样搬入并标红线；③ 禁用区（`vendor/**` 只经 patches、`packages/contracts/**` 生成物、`apps/*/app/frontend`、`specs/**` 只增版本）；④ 每层怎么跑测试（`uv run pytest` 分别在 `apps/api`、`apps/edge`、`packages/*`；`bun run --filter console ...`；`docker compose -f deploy/compose/hub.yml up`）；⑤ 提交前必跑 `scripts/verify.sh`（lint + unit + contract）；⑥ 什么算"改错层"（5 个反例：edge import api、vendor 里改代码、console 手写 API 类型、MCP 逻辑写进 `apps/api`、手改 `specs/`）；⑦ 术语与决策入口（`docs/adr/`、`docs/specs/`、`docs/research/`）。

**`.agents/skills`**：保留模板自带的 `fastapi` / `sqlmodel` / `library-skills`（symlink 由 library-skills 管理，我们新增的用真目录），新增三个：

| skill | 职责 | 输入 → 输出 |
|---|---|---|
| `web-probe` | 探测企业应用网页与 HTTP，产出标准能力清单草稿（从 doli_cli 的探测脚本迁移） | URL / 账号 → `specs/<app>/probe.json` |
| `spec-validate` | 校验导入的 OpenAPI 与能力清单是否一致 | spec + 清单 → 通过 / 差异报告 |
| `release` | 发布检查：迁移、patch 能否干净应用、镜像 tag、configVersion | 分支 → 发布清单 |

**不引入 turbo/nx**。理由：① Node 侧只有 console / portal 两个包，bun workspaces 的 `--filter` 已够；② 真正耗时的是 Docker 构建与 pytest，nx 缓存管不到容器层；③ nx 的 Python 支持要装插件并自维护 project 图，多一层抽象给 AI 增加误读面；④ 模板 CI 已按 paths-filter 分 job。替代：根 `justfile` 暴露 `verify / test:fast / gen / up / release` 五个入口，AGENTS.md 只教这几个。反面代价：手写 justfile 要自己维护顺序——可接受，因为层内命令本身就是顺序。

**四道门 → 挂载点**：

| 门 | 判据 | 挂在哪 | 人工拍板 |
|---|---|---|---|
| G1 需求 → PRD | `docs/prd/<slug>.md` 过 `scripts/check-prd.py`（目标 / 非目标 / 用户故事 / 数据 / 失败态） | CI `docs-check`（<1 min） | 是，issue 打 `spec:approved` |
| G2 边界压测 | PRD 的「边界压测」节每条带 id 且映射到验收用例 | 同上 `--strict` | 是 |
| G3 锁规格 | `scripts/gen-contracts.sh && git diff --exit-code packages/contracts` 零 diff | CI `contract-drift`（<2 min） | 是，PR 合并前 |
| G4 开发 | `scripts/verify.sh` 本地 + 下列 required checks | 见 §7 | 否（自动） |

## 7. 测试门分层

| 层 | 跑什么 | CI job | 预算 |
|---|---|---|---|
| 静态 | ruff / mypy / ty、biome、typos、prek | `lint` | **<2 min** |
| `apps/api` 快测 | `pytest -m "not integration"` | `test-api-fast` | **<2 min** |
| `apps/api` 全量 | `pytest` + `coverage report --fail-under=90`（postgres service，模板口径） | `test-api` | ~5 min |
| `apps/edge` | pytest + respx 假网关；MCP 头-体校验、`-32020`、`cacheScope:"private"` | `test-edge` | ~3 min |
| `vendor(fork)` | 干净 pin 树上 `git apply --check` 全补丁，再 `uv run pytest -m "not smoke"`（上游默认口径） | `test-vendor` | ~4 min |
| 前端 | biome + `tsc -p tsconfig.build.json` + Playwright 4 分片 | `test-console` | ~10 min |
| 契约 | openapi 快照 diff、TS client drift、`servers.yml` golden、MCP wire | `contract` | ~3 min |
| 栈冒烟 | compose up → `/api/v1/utils/health-check/` → `PUT /config` → 一次 `tools/call` | `stack-smoke` | ~8 min |

必须快（<2 min）的四项：`lint`、`test-api-fast`、`contract`、patch-apply（并进 `test-vendor` 第一步）。模板已有的事实口径：后端 job `timeout-minutes: 5` 且覆盖率 `--fail-under=90`（[test-backend.yml](https://raw.githubusercontent.com/fastapi/full-stack-fastapi-template/master/.github/workflows/test-backend.yml)）、Playwright 4 分片 + 15 分钟超时（[playwright.yml](https://raw.githubusercontent.com/fastapi/full-stack-fastapi-template/master/.github/workflows/playwright.yml)）、栈冒烟用 `docker compose up -d --wait` 后 curl 健康检查与首页（[test-docker-compose.yml](https://raw.githubusercontent.com/fastapi/full-stack-fastapi-template/master/.github/workflows/test-docker-compose.yml)）；网关自带 `addopts = "-m 'not smoke'"`，`tests` 下分 `unit/ integration/ smoke/` 三层（[pyproject.toml](https://raw.githubusercontent.com/mroops0111/openapi-mcp-gateway/ba3a7e65cf325c3f6bb6d235022d272dc0b12e69/pyproject.toml)）。

## 8. 来源

- 模板文件树：https://api.github.com/repos/fastapi/full-stack-fastapi-template/git/trees/master?recursive=1
- 模板根 `package.json` / `pyproject.toml` / `backend/pyproject.toml` / `backend/Dockerfile` / `frontend/vite.config.ts` / `backend/app/main.py`：`https://raw.githubusercontent.com/fastapi/full-stack-fastapi-template/master/<path>`
- 模板 CI 与脚本：`.github/workflows/{test-backend,playwright,test-docker-compose}.yml`、`scripts/{generate-client,test,test-local}.sh`、`compose.yml`、`compose.override.yml`、`.pre-commit-config.yaml`、`development.md`
- 网关 pin 树：https://api.github.com/repos/mroops0111/openapi-mcp-gateway/git/trees/ba3a7e65cf325c3f6bb6d235022d272dc0b12e69?recursive=1
- 网关 `pyproject.toml` / `.github/workflows/ci.yml` / `src/openapi_mcp_gateway/app.py`：`https://raw.githubusercontent.com/mroops0111/openapi-mcp-gateway/ba3a7e65cf325c3f6bb6d235022d272dc0b12e69/<path>`
- uv workspace（多 member + `workspace = true`）：https://docs.astral.sh/uv/concepts/projects/workspaces/

## 9. 这张票还没定的

1. **是否接受顶层重排**：接受 = 放弃与模板 1:1 的 diff 能力（模板演进只能手抄）；不接受 = 必须在 portal 出现前补做，且现在就得接受 `backend/` 这个名字长期指控制面。
2. **DTO 与表的模型策略**：Pydantic 模型直接兼作 SQLModel 表（少一层转换，但 DB 注解泄进对外契约）vs 同包内两套模型 + 显式转换（干净，多一层映射代码）。本笔记按后者画图，需拍板。
3. **C 端门户的身份平面**：复用控制台用户表 / JWT（省事，但 C 端用户与管理员同表），还是独立 consumer 表 + 独立登录与找回密码（干净，但多一套鉴权）——这决定 `apps/portal` 能否真正独立部署。