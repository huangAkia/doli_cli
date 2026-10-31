# 通用网页探测 skill：可行路径与产出格式（wayfinder #4 research）

> **一句话结论**：可行，但只能是"半自动 + 带证据的推断"，不能承诺"点一遍就得到准确接口"。推荐实现路线是 **静态探测先跑（有 OpenAPI 就直接拿，30 秒收工）→ 没有则浏览器自动化（Playwright/CDP，agent 读 accessibility 树而非截图）同时全程开启网络层录制（response 监听 + HAR），UI 负责"能做什么"、网络负责"接口长什么样" → 多步登录/验证码/向导类流程退到人工录一遍（codegen / `browser_start_recording`）**。产出格式是 `specs/<app>/probe.json`：一个**带 `source` / 逐项 `confidence` / `evidence` / `unresolved` 的中间表示**，由 hub 校验后归一化成 `openapi.json` 再喂数据面网关（网关只吃 OpenAPI），而不是让网关直接读 `probe.json`。本票在 PRD §14 标为"影响原型：否"，但它决定 #7（Dolibarr 的 OpenAPI 从哪来、`cover: ui` 的 73 个功能点怎么办）与 M1 能否覆盖 267 个功能点。

## 0. 范围与前提

- 目标系统分两类：有机器可读契约的（FastAPI/Spring 文档页、现成 swagger）与没有的（Dolibarr 的 `index.php` 单体 POST、OA/MES 的 JSP/ASP 表单）。
- 探测产出必须能被 hub 直接摄入：对齐 `docs/prd/prd-v0.md` §6 的 `app` / `capability` / `operation` / `field`，工具名由 `{app_slug}__{operation_code}` 派生，字段授权 id 为 `{operation_code}.{field_name}`。
- 探测的本质是**取证 + 定级**，不是"猜一个 API 出来"。凡是没抓到的，必须进 `unresolved` 而不是编一个默认值。

## 1. 可行路径对比

| 路线 | 原理 | 依赖 | 能抓到什么 | 抓不到什么 | 代价 |
|---|---|---|---|---|---|
| **A. 浏览器自动化逐页抽取** | Playwright 驱动真浏览器，登录后遍历菜单；读 accessibility 树（role/name/value/properties）识别表单控件、按钮、表格列；截图存证 | Playwright + 浏览器二进制，或现成 browser 工具（playwright-mcp / chrome-devtools-mcp）；账号 | 菜单树、页面 URL、表单字段（label/name/type/required）、按钮文案与归属、SPA 渲染后的真实 DOM、按角色可见性的差异 | 请求体结构、后端校验规则、当前账号不可见的隐藏字段、分页之后的数据 | 慢（每页 1–3s 加等待）、脆（选择器随皮肤变）、贵（AX 树进上下文很占 token） |
| **B. 网络层抓包反推 API** | 监听 `request` / `response`（Playwright `page.on`，或 CDP `Network` 域），把"点击 → 请求"配对；HAR 落盘当证据与回放 | 需要一次真实交互触发；必须能管住写操作 | 真实 method/path/query/body/header、状态码、响应 JSON 的字段名与类型、CSRF 与会话头、分页参数、同一按钮触发的多个请求 | 没被 UI 触发的接口（导出/批量/定时任务）、只在错误分支出现的参数、非 HTTP 协议 | 一次误点就可能改真实数据；HAR 体积大且含敏感头，必须脱敏 |
| **C. 静态分析（HTML form / OpenAPI / 文档探测）** | 先探 `/openapi.json`、`/docs`、`/redoc`、`/swagger.json`、`/v3/api-docs`、`/.well-known/*`；没有就解析首页 `form[action][method][enctype]` 与 `a[href]` 得到页面图 | 只需 HTTP 客户端；登录态可选 | 完整 `paths` + `components/schemas`（零交互、字段类型准确）、form 的 action/method/enctype、链接图 | 无 schema 的老系统基本是空的；前端表单不含后端校验；会撞登录墙与 403 | 极低（秒级）；命中率取决于系统，所以必须先跑、但不能只靠它 |
| **D. 半自动：人点一遍 + agent 记录** | 人在真实浏览器里走关键流程，Playwright codegen 或 playwright-mcp `browser_start_recording` 把操作录成 Playwright 代码，agent 补参数/断言/字段后整理 | 人 + 录制工具 | 复杂多步流程（审批流、向导）、必须人工过验证码/短信的登录、页面间隐式上下文（草稿 id、临时 token） | 人没走到的分支；确定性差，录出来的代码需要清洗 | 人工时间；产物一致性低，不适合进 CI |

**推荐组合（主线 + 兜底）**

1. **C 永远先跑**：命中 OpenAPI 时 skill 退化为"下载 + 归一化 + 校验"，这是唯一能拿到准确 `inputSchema` 的路径（FastAPI 源码实测默认 `openapi_url="/openapi.json"`、`docs_url="/docs"`、`redoc_url="/redoc"`）。
2. **A + B 作为无 OpenAPI 时的主线，且必须同时开**：A 负责广度（菜单、页面、控件），B 负责深度（每个交互背后的真实请求）。只用 A 会得到一堆"有表单但不知道提交到哪"的条目；只用 B 会得到一堆"有请求但不知道它属于哪个业务动作"的接口。
3. **D 只在 A/B 卡死时人工介入一次**（登录含验证码、多步向导、必须点确认弹窗的流程），介入后仍回到 A/B 继续，人工录制只作为"路径提示"，不是最终产物。
4. **写操作永不执行**：探测到提交按钮即停，`risk=write|destructive` 的条目一律 `confidence ≤ 0.6` 且带 `unresolved: write_unverified`（PRD §7 的 MRTR 确认、§14 的 `cover: ui` 不作为 v1 自动化目标，都要求这个边界）。

## 2. 产出格式：`specs/<app>/probe.json`（JSON Schema 草案，2020-12）

设计取舍：`probe.json` 是**带证据的中间表示**，不是 OpenAPI 替代品。hub 摄入时跑一次 `probe → openapi.json` 归一化（`capability` → `tags`，`operation` → `paths`，`field` → `schema.properties`），因为数据面 `openapi-mcp-gateway` 只吃 OpenAPI；`probe.json` 保留证据与置信度，供控制面 P6 能力清单页回答"这条是怎么来的"（该页只读，spec 是唯一真源）。

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://doli-cli.local/schema/probe.json",
  "type": "object",
  "required": ["probeVersion", "app", "source", "scope", "capabilities", "unresolved", "stats"],
  "properties": {
    "probeVersion": { "const": "1" },
    "app": { "type": "object", "required": ["slug", "baseUrl", "type"], "properties": {
      "slug": { "type": "string", "pattern": "^[a-z][a-z0-9-]{1,31}$" },
      "baseUrl": { "type": "string", "format": "uri" },
      "type": { "enum": ["erp", "oa", "crm", "bi", "mes", "srm", "other"] } } },
    "source": { "type": "object", "required": ["method", "tool", "startedAt"], "properties": {
      "method": { "enum": ["static", "browser", "network", "manual", "hybrid"] },
      "tool": { "type": "string" }, "toolVersion": { "type": "string" },
      "sessionRef": { "type": "string", "description": "证据目录名，不写凭据" },
      "startedAt": { "type": "string", "format": "date-time" } } },
    "scope": { "type": "object", "properties": {
      "includePaths": { "type": "array", "items": { "type": "string" } },
      "excludePaths": { "type": "array", "items": { "type": "string" } },
      "authMode": { "enum": ["api_key", "cookie_session", "basic", "oauth2", "none"] },
      "credentialRef": { "type": "string", "description": "环境变量名或密钥引用，禁止明文" },
      "maxPages": { "type": "integer", "minimum": 1 } } },
    "capabilities": { "type": "array", "items": { "type": "object", "required": ["code", "name", "operations"], "properties": {
      "code": { "type": "string" },
      "name": { "type": "string", "description": "中文模块名，如 客户 / 订单" },
      "navPath": { "type": "array", "items": { "type": "string" } },
      "operations": { "type": "array", "items": { "$ref": "#/$defs/operation" } } } } },
    "unresolved": { "type": "array", "items": { "type": "object", "required": ["kind", "detail"], "properties": {
      "kind": { "enum": ["login_blocked", "no_request_observed", "spa_timeout", "dynamic_field",
                         "write_unverified", "upload_unverified", "field_name_ambiguous",
                         "permission_denied", "unknown_protocol"] },
      "operationCode": { "type": "string" }, "detail": { "type": "string" },
      "blockedBy": { "type": "string" } } } },
    "stats": { "type": "object", "properties": {
      "pagesVisited": { "type": "integer" }, "requestsCaptured": { "type": "integer" },
      "operations": { "type": "integer" },
      "byConfidence": { "type": "object", "additionalProperties": { "type": "integer" } } } }
  },
  "$defs": {
    "operation": { "type": "object", "required": ["code", "name", "channel", "risk", "cover", "confidence", "evidence"], "properties": {
      "code": { "type": "string", "pattern": "^[A-Z][0-9]{4}$", "description": "如 B0012；tool 名派生为 {app}__{code}" },
      "name": { "type": "string" },
      "channel": { "enum": ["rest", "ui"] },
      "method": { "enum": ["GET", "POST", "PUT", "PATCH", "DELETE"] },
      "path": { "type": "string", "description": "可含 {id} 占位；ui 通道填表单 action（如 /index.php?action=create）" },
      "risk": { "enum": ["read", "write", "destructive"] },
      "cover": { "enum": ["ok", "partial", "ui", "none"] },
      "executable": { "type": "boolean", "description": "channel=ui 且还原不出 HTTP 调用时为 false，不可作为网关工具暴露" },
      "stateAction": { "type": "string" },
      "inputSchema": { "type": "object" }, "outputSchema": { "type": "object" },
      "confidence": { "type": "number", "minimum": 0, "maximum": 1 },
      "confidenceBasis": { "enum": ["dual_source", "single_source", "inferred", "manual"] },
      "evidence": { "type": "object", "properties": {
        "urls": { "type": "array", "items": { "type": "string" } },
        "screenshots": { "type": "array", "items": { "type": "string" } },
        "requests": { "type": "array", "items": { "type": "string" }, "description": "HAR entry 或 requests/*.json 的相对路径" } } },
      "fields": { "type": "array", "items": { "$ref": "#/$defs/field" } } } },
    "field": { "type": "object", "required": ["name", "type", "required", "grantable", "confidence", "evidence"], "properties": {
      "name": { "type": "string", "description": "英文 name；字段授权 id 为 {operation}.{name}" },
      "type": { "enum": ["string", "integer", "number", "boolean", "date", "datetime", "enum", "file", "object"] },
      "required": { "type": "boolean" },
      "rule": { "type": "string", "description": "正则/长度/枚举来源，如 maxlength=64" },
      "label": { "type": "string", "description": "中文标签" },
      "grantable": { "type": "boolean", "description": "false = 主键/审计/系统列，不进三级授权" },
      "confidence": { "type": "number", "minimum": 0, "maximum": 1 },
      "evidence": { "type": "object", "properties": {
        "labelSource": { "enum": ["dom_label", "aria", "placeholder", "column_header", "response_json", "inferred"] },
        "ref": { "type": "string" } } } } }
  }
}
```

**置信度与证据的判定规则（skill 必须按此打分，否则数字没有意义）**

| `confidence` | `confidenceBasis` | 判据 |
|---|---|---|
| 0.95–1.0 | `dual_source` | DOM 上的控件与抓到的请求体字段一一对应，且方法/路径一致 |
| 0.75–0.9 | `single_source` | 只在一侧出现（只有请求没 UI，或只有 UI 没能触发请求） |
| 0.5–0.7 | `inferred` | 按命名/列头/相邻接口推断，如 `date_commande` 从列头"订单日期"推 |
| ≤0.4 | `manual` | 人工录入、未复验 |

证据目录固定为 `specs/<app>/probe/evidence/{har,screens,requests}`：`har/*.har`（Playwright `recordHar` 或 `--save-har`；`.zip` 形式可把响应体拆成独立文件）、`screens/*.png`（命名 `{capability}__{operation}.png`）、`requests/*.json`（单条请求样本，脱敏后保留 method/url/body 结构）。**凭据与 `Cookie` / `Authorization` 头一律不落盘**（Playwright 的 `storageState` 文件本身就含可冒充账号的 cookie，官方文档明确要求 gitignore 并到期删除）。

## 3. 硬难点清单

| # | 难点 | 现状 | 缓解 |
|---|---|---|---|
| 1 | 登录态与多步登录 | Dolibarr UI 通道是 `POST /index.php` 拿 session cookie，前端流程可能是账号→公司→OTP 多屏 | 用 `context.storageState({path})` 落一份可复用状态，探测前先加载；状态过期即 `unresolved: login_blocked`，不在脚本里硬编码密码；多步登录交给人（路线 D）走一次 |
| 2 | CSRF token | Dolibarr 登录后带 stable CSRF token；很多 OA 每次渲染换 token，藏在 hidden input 或 meta | 每次提交前从当前页面重新取 hidden input / `<meta name="csrf-token">`，不缓存；token 字段标 `grantable:false` 且不进 `inputSchema` |
| 3 | SPA 动态渲染 | 首屏 HTML 里没有内容，菜单靠 XHR 拉 | 等"目标节点出现 + 相关响应到达"双条件（AX 树与 `waitForResponse` 同时到位），不用固定 sleep；超时即 `unresolved: spa_timeout` |
| 4 | 分页与懒加载 | 列表默认只渲染 20 行、滚动加载 | 用网络层的 `limit/offset/page` 参数判定分页形态；只抓第一页 + 参数结构，不遍历全量（成本与风险都不可控） |
| 5 | 动态字段（按角色/租户变） | 同一页面不同角色可见字段不同；隐藏字段仍在请求里 | 记录"探测所用账号的角色"并在 `scope` 写清；请求里出现但 DOM 不见的字段标 `confidence 0.6 + labelSource: response_json`；换角色是另一轮探测，产出 `variant` 而不是覆盖 |
| 6 | 上传/下载 | 上传是 `multipart/form-data`，下载是 `Content-Disposition` 流 | 上传只 record 不 submit（`unresolved: upload_unverified`）；下载只记 URL 模板与鉴权方式，不拉文件 |
| 7 | 写操作不能靠"点一下"验证 | 真点会改生产数据；Dolibarr 的 `guard()` 是"读状态→执行→读回" | 自造数据只在明确授权的测试实例上做；否则停在提交前一步，`risk=write` + `unresolved: write_unverified`，验证交给 hub 侧 MRTR 确认环节 |
| 8 | 同一页面多种动作 | 一个客户页有 新建/编辑/删除/发邮件/加标签 多个按钮 | 以"按钮 → 请求"配对为切分单位，一个 `operation` 只对应一个动作；同一按钮触发多请求时选主请求，其余进 `evidence.requests` |
| 9 | 中文标签 vs 英文 name 对齐 | DOM label 是中文，请求体是 `socid`/`date_commande`；列头也是中文 | 字段名以**请求/响应 JSON 为准**（唯一可执行的真相），中文 label 只做展示；对齐不上的进 `unresolved: field_name_ambiguous`，不硬拼 |

## 4. skill 的形态建议

**结论：`.agents/skills/web-probe/SKILL.md` + 可复用脚本 + 参考文件（三者缺一不可）**，不是纯 prompt。理由：探测需要确定性的等待、HAR 落盘、schema 校验、脱敏；纯 prompt 流程每次都会漂。形态遵循 Agent Skills 规范：`SKILL.md` 必需，`scripts/`、`references/`、`assets/` 可选，frontmatter 必须有 `name`（≤64，小写字母/数字/连字符）与 `description`（≤1024，写清"做什么 + 何时用"）。另有依据：playwright-mcp 的 README 自己说，coding agent 用 **CLI + SKILLS** 比加载一大堆 MCP 工具 schema 更省 token，MCP 更适合持续的探索循环——所以本 skill 做成"指导 agent 用 CLI/脚本"，而不是做成一个 MCP server。

```
.agents/skills/web-probe/
  SKILL.md                      # 给 agent 读：何时用、怎么走、判据
  scripts/probe.mjs             # 确定性部分：登录、遍历、监听、HAR、打分、写 probe.json
  references/probe.schema.json  # 上面 §2 的 schema，校验用
  references/probe.example.json # 一份 Dolibarr 样例（从 action-map 反推）
  references/cookbook.md        # 各系统登录/分页/CSRF 的应对片段
```

**SKILL.md 章节骨架**（不写正文）：`## 何时使用` / `## 前置条件与凭据`（base_url、账号来源、禁止把密码写进任何文件）/ `## 输入契约` / `## 四阶段流程`（对应 §5）/ `## 产出与证据约定`（目录、命名、脱敏）/ `## 置信度与未决项判定`（§2 的表）/ `## 禁止事项`（不提交写操作、不越权换角色、不落盘 cookie、不遍历全量数据）/ `## 验收 checklist`（schema 校验通过、每条 operation 有 evidence、unresolved 已列全、无明文凭据）。

**输入 / 输出契约**

| 方向 | 内容 |
|---|---|
| 输入 | `base_url`；`credential_ref`（环境变量名或 hub 密钥 id，不是明文）；`scope`（include/exclude 路径、maxPages、`allowWrite:false` 默认）；`outputDir`（默认 `specs/<app>/probe/`） |
| 输出 | `probe.json`（过 schema 校验）；`evidence/{har,screens,requests}`；`unresolved.md`（人类可读的未决项 + 卡点原因）；`run.log`（时间线，不含凭据）；退出码 0/1/2（成功 / 部分成功 / 登录失败） |

## 5. 与现有测绘法的关系（4 步 → 4 阶段）

原型里的 4 步测绘法（`docs/research/prototype-facts.md`：抓菜单 → 抓按钮与请求 → 对齐 REST 与字段 → 画功能地图）正好是 skill 的四个阶段，只是每步都要加"证据 + 置信度 + 未决项"三件套：

| 原型步骤 | skill 阶段 | 关键产物 |
|---|---|---|
| ① 抓菜单 | `inventory`：遍历导航，得到 模块/页面/URL 树 | `capabilities[].navPath` + 每页截图 |
| ② 抓按钮与请求 | `act`：对每个按钮/表单做一次"安全交互"，同时抓请求 | `operations[]` + `evidence.requests` |
| ③ 对齐 REST 与字段 | `align`：把 267 类功能点、`rest-specs` 的字段与 UI/请求对齐 | `fields[]` + `cover`（ok/partial/ui/none）+ 逐项 confidence |
| ④ 画功能地图 | `emit`：出 `probe.json` 与 `unresolved.md`，交 hub 归一化成 OpenAPI | `probe.json` + `unresolved` |

**Dolibarr 能验证到哪一步**：①②③ 可完整验证——已有 267 个功能点与 `rest-specs.json` / `ui-specs.json` 的真值，可把探测结果当预测、现有清单当标注，直接算 precision/recall 与字段级 F1，这是本 skill 唯一可量化的验收方式。④ 只能部分验证：真实 Dolibarr 的 UI 登录（`POST /index.php` + cookie + CSRF）与 15 个模块的菜单结构可跑通，但"角色/租户差异、SPA、多步向导"在 Dolibarr 上样本不足，需要拿 OA/MES 再验一轮。

一个必须提前说清的边界：`channel=ui` 的操作如果还原不出可调用的 HTTP 请求（`executable:false`），它只能是"文档化的能力条目"，不能变成网关工具。PRD §14 把 `cover: ui` 的自动化编排列为 v1 非目标，所以探测的价值在于**把 73 个 `cover: ui` 的功能点从"不知道"变成"知道它在哪个页面、调什么请求、缺什么"**，而不是立刻可执行。

## 6. 未验证项

- CDP 的 `Network` 域命令名（`getResponseBody` / `enable` / `requestWillBeSent`）没有在原始协议 JSON 里定位到：`json/browser_protocol.json` 有 2MB+，抓取只返回了 `Accessibility` 域；`pdl/network.pdl` 路径 404，官方 tot 页面是 JS 渲染器。网络抓包结论仅由 Playwright 文档支撑。
- 没有实跑：本机 PATH 无 node.exe、无可用 python3，Playwright 未安装，所有"能抓到"的判断来自文档与 API 语义，不是实测。
- Spring 生态的 `/v3/api-docs` 未实测（FastAPI 的 `/openapi.json` 有源码依据）。
- AX 树对表格列头、中文 label 的覆盖未实测；playwright-mcp 的 `browser_snapshot` 是否过滤掉 `th` 未验证。
- HAR 体积与脱敏策略未量化（一个 15 模块应用录下来多大、哪些头必须裁掉）。
- "停在提交前"能否覆盖所有确认弹窗（原生 `confirm()`、二次密码）未验证。
- 换角色探测的可行性未验证：需要第二个账号，且多数客户不会给。
- `probe → openapi.json` 归一化的等价性未验证（`cover: partial` 的条目能否生成合法的 `paths`）。

## 7. 来源

- Playwright 网络：https://playwright.dev/docs/network （`page.on('request'/'response')`、`waitForResponse`、`route`/`route.continue`、`httpCredentials`）
- Playwright 认证与状态：https://playwright.dev/docs/auth （`storageState({path})`、`playwright/.auth` + gitignore、含敏感 cookie 的告警）
- Playwright HAR 录制/回放：https://playwright.dev/docs/mock （`recordHar`、`routeFromHAR`、`--save-har` / `--save-har-glob`、严格匹配 URL+method+POST body）
- HAR 1.2 规范：http://www.softwareishard.com/blog/har-12-spec/ （`log.entries` 结构、自定义字段必须 `_` 前缀、`content.encoding:"base64"`）
- playwright-mcp（AX 快照而非截图、`browser_start_recording`、`browser_network_requests`、`--secrets`、CLI+SKILLS 更省 token）：https://raw.githubusercontent.com/microsoft/playwright-mcp/main/README.md
- chrome-devtools-mcp（puppeteer 底层、网络分析、CLI + skills）：https://raw.githubusercontent.com/ChromeDevTools/chrome-devtools-mcp/main/README.md
- Agent Skills 规范（`SKILL.md` 必需、`scripts/`/`references/`/`assets/`、frontmatter `name`/`description` 约束）：https://agentskills.io/specification
- FastAPI 默认文档路径（`openapi_url="/openapi.json"`、`docs_url="/docs"`、`redoc_url="/redoc"`）：https://raw.githubusercontent.com/fastapi/fastapi/master/fastapi/applications.py
- CDP 协议原始 JSON（`Accessibility` 域 `getFullAXTree`、`AXNode.role/name/value`）：https://raw.githubusercontent.com/ChromeDevTools/devtools-protocol/master/json/browser_protocol.json
- 本项目素材：`docs/research/prototype-facts.md`（4 步测绘法、279 功能点、`cover` 分布、`FIELDS` 五元组）、`docs/research/doli-cli-model-facts.md`（`DOLAPIKEY` vs cookie+CSRF、`action-map.mjs` 字段结构）、`docs/research/monorepo-facts.md`（`.agents/skills/web-probe` 的规划位置与输出 `specs/<app>/probe.json`）、`docs/prd/prd-v0.md` §6（实体与 id 规则）、§7（默认拒绝与字段裁剪）、§14（`cover: ui` 非目标、本票归属）、§15（M1 切片）。