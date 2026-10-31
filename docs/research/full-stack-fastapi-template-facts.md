# 事实笔记：fastapi/full-stack-fastapi-template（前后端参考基线）

> 依据：2026-10-31 拉取仓库 `master` 分支 README 与完整文件树（`api.github.com/.../git/trees/master?recursive=1`）。
> 用户决策：mcp-hub 的**前后端参考整个模板**。本笔记只记录「模板给了什么 / 没给什么 / 对 mcp-hub 意味着什么」。

## 1. 技术栈（模板自带）

| 层 | 选型 |
| --- | --- |
| 后端 | FastAPI + **SQLModel**（ORM）+ Pydantic v2（校验/设置）+ Alembic（迁移） |
| 数据库 | PostgreSQL |
| 前端 | **React + TypeScript + Vite**，**TanStack Router**（文件路由，`routeTree.gen.ts` 自动生成） |
| UI | **Tailwind CSS + shadcn/ui**（组件目录 `frontend/src/components/ui/*`），暗色模式 |
| 前端 ↔ 后端 | **同一域名**：前端构建产物由 FastAPI 托管；`scripts/generate-client.sh` 从 OpenAPI 生成 TS client |
| 鉴权 | **JWT**（登录）、密码哈希、邮箱找回密码、注册/重置流程，`is_superuser` 管理员标记 |
| 部署 | **Docker Compose** + **Traefik**（自动 HTTPS）；FastAPI Cloud 另一条路径 |
| 测试 | 后端 **pytest**；前端 **Playwright** e2e；GitHub Actions（test-backend / test-docker-compose / playwright） |
| 工程化 | `uv` + `pyproject.toml` + `uv.lock`；pre-commit；dependabot；`scripts/{lint,format,test,test-local}.sh` |
| 邮件 | **React Email** 模板（`packages/react-email/`）+ Mailpit 本地收信 |
| 脚手架 | `hooks/post_gen_project.py`（模板生成钩子）；**`.agents/skills/` 与 `.claude/skills/`**（fastapi / sqlmodel / library-skills，symlink 到共享 skills） |

**目录主干（模板原样）**

```
backend/        app/{main.py, api/{main,deps,routes/{users,items,login,private,utils}.py},
                    core/{config,db,security}.py, models.py, crud.py, utils.py,
                    alembic/versions/*, email-templates/*}, Dockerfile, pyproject.toml
frontend/       src/{main.tsx, routeTree.gen.ts, routes/{login,signup,recover-password,reset-password,
                    _layout/{index,items,admin,settings}.tsx}, components/ui/*, hooks/*, client/},
                tests/*.spec.ts, vite.config.ts, package.json
packages/react-email/   邮件模板包（biome 格式化）
scripts/        generate-client.sh, test.sh, test-local.sh, prepare_release.py
docker-compose.yml / docker-compose.override.yml / deployment*.md
```

## 2. 模板「给不了」mcp-hub 的部分（必须自建）

- **没有** MCP 端点 / Streamable HTTP / `server/discover` / 工具模型。
- **没有** API key 实体与生命周期（只有用户 JWT 与 `is_superuser` 布尔，无角色/权限表）。
- **没有** 应用注册、能力清单、接口、字段这些领域对象（`Item` 只是示例 CRUD）。
- **没有** 审计、限速、租户字段。
- **没有** 移动端（只有响应式 Web + 侧边栏）。
- 鉴权只有「用户 ↔ JWT」一个平面，**没有**「agent ↔ Bearer key」平面。

## 3. 对 mcp-hub 的直接含义

1. **起点用法**：用 GitHub「Use this template」生成 `mcp-hub` 新仓（不是 fork），保留 backend/frontend/packages/scripts 结构与 CI。
2. **两套鉴权平面并存**：
   - 控制台：模板自带 JWT（登录/找回密码/管理员）。
   - `/mcp`：hub 自建的 **Bearer key** 中间件（按 key 解析用户+授权），与 JWT 互不复用；两者都不做 token passthrough（见 `mcp-hub-protocol-facts.md` §4）。
3. **领域模型落在 `backend/app/models.py` 之外**：模板把模型集中在一个文件，mcp-hub 需要拆成 `models/` 包（user/app/capability/interface/field/key/authorization/audit），Alembic 逐个迁移。
4. **前端信息架构可复用**：登录/设置/管理员页 + `_layout` 侧边栏 + shadcn 表格/对话框/表单，正好承载「应用清单 / 能力清单 / 授权矩阵 / key 管理」；原型的四层视图（概览→功能地图→抽屉→接口→字段）可作为路由与详情页的骨架，但不再是单文件 localStorage 演示态。
5. **四端同仓要在这个结构上「加层」**，不是推倒重来：`backend/` + `frontend/`（B/C 端可先同壳不同路由）+ 新增 `mobile/` + `adapters/` + 共享 schema 包；包边界是开放问题（见票 #6）。
6. **AI 脚手架有现成落点**：模板已有 `.agents/skills`、`.claude/skills`、`AGENTS.md` 类约定可扩；固定工作流的验证门可直接挂到既有 `scripts/` 与 CI（pytest / Playwright / pre-commit）。
7. **与 doli_cli 的语言断层**：模板后端是 Python，doli_cli 是零依赖 Node ESM。Dolibarr 通道（`dolibarr-actions.mjs` / `dolibarr-domain.mjs`）要么以**独立 Node adapter 进程**被 FastAPI 调用，要么 Python 重写——这是票 #7 的第一等问题，不在本笔记里拍。

## 4. 来源

- https://github.com/fastapi/full-stack-fastapi-template
- https://raw.githubusercontent.com/fastapi/full-stack-fastapi-template/master/README.md
- https://api.github.com/repos/fastapi/full-stack-fastapi-template/git/trees/master?recursive=1