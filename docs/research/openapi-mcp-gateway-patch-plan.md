# openapi-mcp-gateway 热配置补丁方案（方案 B）

日期：2026-10-31
对象：`mroops0111/openapi-mcp-gateway`（MIT，Python 3.11+，PyPI 同名）
基线：`master` @ `ba3a7e65cf325c3f6bb6d235022d272dc0b12e69`（2026-10-26 push）

结论：**fork 加 `PUT /config` 可行，约 300–450 行（含测试）、1–2 人天**。用户已拍板采用（票 #9 Q1 定案）。

---

## 1. 现状：为什么不能"加一个路由"了事

网关的生命周期是**一次性装配**，四处证据：

| 位置 | 事实 |
|---|---|
| `gateway.py` `Gateway.run()` | `app = self._build_app(transport, host)` → `uvicorn.run(app, …)`；FastAPI 实例构建完即固化 |
| `app.py` `mount_mcp_apps()` | `app.mount(bundle.mount_path, build_mcp_asgi_app(bundle.mcp, …))`；每个应用的挂载点在构建期固定 |
| `app.py` `build_app()` | `session_managers: list[StreamableHTTPSessionManager] = []` 是闭包列表（注释原文：*Filled once the MCP apps are mounted below, which is before the lifespan runs*），由 `serve_lifespan()` 在启动时 `session_manager.run()` |
| `app.py` `build_app()` | `register_auth_routes(app, servers)` 与 `_register_health_route(app, servers)` **遍历构建期 servers 列表**注册路由 —— 新应用的 `/.well-known/*` 与 `/healthz` 不会自动出现 |

推论：换工具集 = 换 MCP server 实例 = 换 session manager 生命周期 → 必须改装配模型，不是加中间件。

---

## 2. `PUT /config` 契约草案

```http
PUT /admin/config
Authorization: Bearer <ADMIN_TOKEN>     # 独立管理 token，绝不复用 agent 的 apikey
Idempotency-Key: <uuid>                  # 同 key 重复提交返回同一结果
Content-Type: application/json

{ "configVersion": "2026-10-31T09:00:00Z-3",   # 控制面的不可变快照号
  "servers": [ …与 servers.yml 同构… ] }
```

响应：

```json
{ "applied": true, "configVersion": "...", "servers": 4, "tools": 279,
  "startedAt": "...", "durationMs": 812 }
```

失败（配置本身坏）：

```json
{ "applied": false, "error": { "kind": "invalid_spec", "server": "dolibarr",
  "message": "..." }, "activeConfigVersion": "上一版", "servers": 4, "tools": 271 }
```

语义要求：

1. **鉴权**：独立 `ADMIN_TOKEN`（env / 文件），常量时间比较；未配置 token 时该路由不注册（默认关闭）。
2. **先构建、后切换**：新 `Gateway` 实例完整装配（含每个 server 的 spec 解析、MCP server 构造）成功才切；任何一步异常 → 保留旧配置，返回 4xx/5xx + 现状。
3. **原子切换**：切换只在事件循环的一个同步段内完成（换 registry 引用），不与请求处理交错。
4. **在途请求排空**：旧 session manager 停止接收新请求，已进入的 `tools/call` 允许完成（超时可配，默认 30s），再关闭。
5. **幂等**：同 `Idempotency-Key` 重放返回上次结果，不重复重建。
6. **可观测**：`GET /admin/config` 返回当前 `configVersion` + 服务器/工具计数 + 上一次应用时间。
7. **不阻塞**：`PUT /config` 期间 `tools/call` 继续按旧配置服务。

---

## 3. 补丁清单

| 补丁 | 文件 | 内容 |
|---|---|---|
| `0001-config-api.patch` | `src/openapi_mcp_gateway/admin.py`（新增）、`cli.py`、`app.py` | `/admin/config` 路由 + 开关 + token 校验；接入 `build_app()` |
| `0002-reloadable-app.patch` | `app.py`、`gateway.py` | `Gateway.reload(config) -> ReloadResult`：新 Gateway → 新 bundles → 构建新 app 内层 → 原子换引用；`_build_app()` 拆成可重入 |
| `0003-dynamic-routes.patch` | `app.py` | `register_auth_routes` / `_register_health_route` 改为按请求查当前 registry（新应用立刻有 `/.well-known/*` 与 `/healthz`） |
| `0004-drain-sessions.patch` | `gateway.py` | 旧 session manager 优雅关闭 + 在途请求计数与超时 |
| `0005-tests.patch` | `tests/integration/test_reload.py`（新增） | 热更生效、坏配置拒绝并保留旧配置、热更期间在途 `tools/call` 不中断、新增应用 OAuth 发现路由可用、幂等重放 |

实现路线二选一（`0002` 内决定）：

- **A. 动态分发路由**：`app.mount` 改成单一 `/{server}/mcp` 路由，按 `server_name` 查 registry 后调用对应 ASGI app。
- **B. wrapper ASGI**：最外层是一个薄 wrapper，持有"当前内层 app"引用；reload 时构建新内层并换引用（内层 lifespan 需由 wrapper 手动进入/退出）。

推荐 **B**：对上游结构改动更小（不动 `mount_mcp_apps` 的语义），代价是 lifespan 编排要自己写；**A** 的代价是 mount 语义、OAuth 前缀路由、`/healthz` 全都要跟着改。

---

## 4. 五个坑（按踩坑概率排序）

1. **OAuth 发现路由漏注册**（必踩）：新增应用后客户端解析不到 `/.well-known/oauth-protected-resource`，表现为"工具能看到但连不上"。必须做 `0003`。
2. **session manager 生命周期**：MCP server 实例与 session manager 绑定；只换 registry 不换 session manager → 新工具的调用走旧上下文。
3. **Starlette 重复 mount**：同一路径 mount 两次会静默覆盖或抛错；所以走 wrapper 方案而不是 `mount` 第二次。
4. **在途请求被腰斩**：热切换瞬间的 `tools/call` 会 500；必须有排空与超时。
5. **半坏配置**：只校验 JSON 结构不校验 spec 会装出一个"工具消失一半"的网关；必须整份装配成功才切。

---

## 5. fork 纳入 monorepo 的方式（与票 #6 一致）

```
vendor/openapi-mcp-gateway/       # 上游源码，pin 到 ba3a7e6，不在此目录直接改
vendor/openapi-mcp-gateway/UPSTREAM   # 上游 URL + commit SHA
patches/0001-config-api.patch
patches/0002-reloadable-app.patch
patches/0003-dynamic-routes.patch
patches/0004-drain-sessions.patch
patches/0005-tests.patch
```

- 升级：拉新上游源码 → 重放补丁 → 跑 vendor 自带测试 + `0005` 新增测试。
- CI 门：一个 job 专测"补丁能干净应用到 pinned 上游"（`git apply --check` 全部 patch）。
- 镜像：vendored 网关打独立镜像，tag 与控制面发布快照对齐（`mcp-gateway:2026.10.31-3`）。
- 不采用：git submodule（升级要人肉）、直接改 vendor 源码（升级不可 rebase）。

---

## 6. 与"零改动蓝绿"的关系

曾评估的替代方案（控制面起第二个网关进程 → `/healthz` → 边缘层切上游地址 → 旧进程排空）**仍可作为降级预案**：若 fork 的维护成本超出预期（上游核心文件大改导致补丁长期冲突），可退回蓝绿，边缘层接口不变。故边缘层的上游地址**必须是可配置项**，不能写死。

---

## 7. 验收

- [ ] `PUT /admin/config` 无 token → 401；错 token → 401；未启用 → 404。
- [ ] 提交坏 spec → 4xx，`GET /admin/config` 的 `configVersion` 不变，`tools/list` 仍返回旧工具。
- [ ] 提交好配置 → 200，`configVersion` 变更，`tools/list` 立即含新工具（无重启）。
- [ ] 热更期间并发 100 次 `tools/call`：0 个 5xx。
- [ ] 新增应用后，其 `/.well-known/oauth-protected-resource` 与 `/healthz` 立即可达。
- [ ] 同 `Idempotency-Key` 重放：返回相同结果，不重建。
- [ ] `pytest` 全绿（vendor 自带 + `test_reload.py`）。

---

## 8. 来源

- 源码：`https://github.com/mroops0111/openapi-mcp-gateway`（`src/openapi_mcp_gateway/{app,gateway,cli}.py`）
- 能力与缺口事实：`docs/research/openapi-mcp-gateway-facts.md`
- 契约决策：票 #9（`https://github.com/huangAkia/doli_cli/issues/9`）