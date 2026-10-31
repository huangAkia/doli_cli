# 四套系统的 OpenAPI 可得性：Dolibarr 只能给路由骨架，另三套各有各的取法

> 取证日期 2026-10-31 / 环境：Windows 本机，`D:\workspace\doli_cli`；方法=GitHub 源码原文 + 仓内资产静态取证。
> **前提限制**：本机 Dolibarr 未运行（`docker ps -a` 空、`127.0.0.1:30080` 不通），`explorer/swagger.json` 的实际响应**未抓到**，凡依赖该响应形态的结论均标「未验证」。

## 1. Dolibarr：swagger 给得出路由，给不出字段

**结论**：运行时 `GET /api/index.php/explorer/swagger.json` 可枚举路径与方法（含状态转换动作子资源），但输出是 **Swagger 2.0**、请求体是**无属性自由对象**、**零 enum**、`securityDefinitions` 与真实鉴权不符、字段必填只存在于 PHP 类里。⇒ 267 个功能点中 swagger 最多覆盖 **118 条（cover: ok 88 + partial 30）** 的路径层；**字段层 100% 依赖 doli_cli 自有资产**。

### 1.1 端点与开关

- 端点语义（`htdocs/api/index.php` L170-174 注释）：`index.php/explorer/swagger.json` 由 swagger 调用生成 explorer 页，`index.php/explorer/resources.json` 列全部服务。
  `https://raw.githubusercontent.com/Dolibarr/dolibarr/develop/htdocs/api/index.php`
- 整体前置门：L145 `if (!isModEnabled('api')) { ... exit(0); }` —— `api` 模块未启用时**连 explorer 也不存在**。
- explorer 可被全局关闭：L155 `if (preg_match('/api\/index\.php\/explorer/', $url) && getDolGlobalString('API_EXPLORER_DISABLED'))`。
- 抓取前必须 `api/temp` 可写：L191-196 `if (!is_writable($conf->api->dir_temp)) { header('HTTP/1.1 500 temp dir api/temp not writable'); ... }`。

### 1.2 生成器：Restler 3.1 的 Explorer，硬编码 Swagger 2.0

- `htdocs/includes/restler/framework/Luracast/Restler/Restler.php` L58 `const VERSION = '3.1.0';`
- `.../Restler/Explorer.php` L19 `const SWAGGER = '2.0';` ⇒ 产物是 2.0，**不是** OpenAPI 3.x；仓内 vendored（`index.php` L108 直接 require framework 路径，非 composer vendor）。
- 路径来源：Explorer L346 `if (empty($info->children) || $info->type != 'array')` + `Routes::findAll(...)`，即逐条 `@url` 注解生成。**路由不存在于 spec 之外的地方**。
- **security 定义是错的**：Explorer L543 `private function securityDefinitions()` 返回 `type=apiKey, name=api_key, in=query`；而真实鉴权是 `htdocs/api/class/api_access.class.php` L127 `if (isset($_SERVER['HTTP_DOLAPIKEY']))` 与 L130 `Authorization: Bearer`，且 L346 报错原文 `Failed to login to API. Neither parameter 'HTTP_DOLAPIKEY' nor 'Authentication: Bearer' found on HTTP header`。开启 `API_DISABLE_KEY_IN_URL` 后 query 传 key 直接 401。⇒ 按 swagger 的 security 生成调用 = 必 401。

### 1.3 路由面无缺失，字段面几乎为空（计数为源码 grep）

样本：`git tree` 中 `htdocs/**/api_*.class.php` 共 **59** 个文件，全部拉取后统计：

| 指标 | 数量 | 命令 |
|---|---|---|
| `@url` 注解 | **492**（GET 224 / POST 150 / PUT 54 / DELETE 64） | `grep -h "@url" src/*.php \| wc -l` |
| `@param ... $request_data` | **163** | `grep -h "@param" src/*.php \| grep -c request_data` |
| `{@from body}` | **93**（仅 10 个类） | `grep -ho "{@from body}" src/*.php \| wc -l` |
| `{@required true}` | **17**（仅 7 个类） | 同上 |
| Restler enum 语法 `{'a','b'}` | **0** | `grep -h "@param" src/*.php \| grep -cE "\{'"` |
| 类内 `_validate()` / `static $FIELDS` | 46 / 43 个类 | `grep -lE "function _validate\(" src/*.php \| wc -l` |

- 请求体写法实证（`htdocs/fourn/class/api_supplier_orders.class.php` `post()`）：
  `@param array $request_data Request data` + `@phan-param ?array<string,string>`，正文只有一行 `Example: {"ref": "auto", ...}` ⇒ swagger 里是**无 properties 的 array**。
- 必填不在 spec，在 PHP：同文件 L1314 `foreach (SupplierOrders::$FIELDS as $field) { if (!isset($data[$field])) { throw new RestException(400, "$field field missing"); }`。
- 取值域只在散文里：`@param string $type Type of the contact (BILLING, SHIPPING, CUSTOMER)` ⇒ 生成 `type: string`，无 enum。
- 例外的「写得好的那一小撮」：`{@from body}{@required true}{@type timestamp}` 这类注解确实会变成 `in: body` + required，但只占少数类。

### 1.4 状态转换：是 POST 动作子资源，不是 PUT 改字段

`api_supplier_orders.class.php` 实测注解：`@url POST {id}/validate`、`POST {id}/approve`、`POST {id}/refuse`、`POST {id}/cancel`、`POST {id}/close`（另有 `POST {id}/settodraft` @since 25.0.0）。
⇒ swagger 能把它们表达成独立 path（网关也能变成独立工具），但**合法前态、幂等语义、副作用都不在 spec 里**，必须靠 `state-machine.json` / `ACTION_MAP` 这类自定义资产。反例同样存在于源码：`htdocs/supplier_proposal/class/api_supplier_proposals.class.php` 只有 `@url POST {id}/line`，**没有 validate 子路由** —— 与 `corrections.mjs` 记的「已实测 404 route」一致，说明这不是版本漂移，而是本来就没有。

### 1.5 267 的映射账（基于仓内 `action-map.mjs`）

- `cover` 分布（合计 267）：**ok 88 / partial 30 / ui 73 / none 74 / out 2**；带 `restMethod` 的 100 条。
- ⇒ swagger 有 path 可映射的上限 = **118**（ok 88 + partial 30）；**147 条（ui 73 + none 74）根本没有 REST 路径**（ui 只能走 UI 通道，none 尚未实现）。与既有日志的「MVP 工具集 118」口径一致。
- 字段层来源已核实：`gen-rest-specs.mjs` 读 `ui-fields-raw.json`，经 `restFieldsFor(paths[0], method, raw)` 从**UI 表单字段**推导 `rest-specs.json` 的 `[name, type, required(是/否), rule, note]` 五元组；POST 无 UI 字段时回退成 `['（必填业务字段）','—','是','见 Dolibarr API 文档',...]`。⇒ **100 条字段规格没有一条来自 API schema**。
- 结论：**字段/必填/enum/状态机 = 0 条来自 swagger**；swagger 只省掉「路径与方法」这一层的人工维护，并且必须叠加 `corrections.mjs` 的实测修正（`C0012` 集合名是 `proposals` 不是 `propals`；`B0003` 无子路由只能走 UI）。

### 1.6 抓取陷阱（最容易踩）

- 路由缓存可致 swagger 缺路径：`api/index.php` L182-191 注释原文 `if we set $refreshcache to false, so it may have only one API in the routes.php file ... the API is not into the api/temp/routes.php and a 404 is returned`；explorer 请求会强制 `$refreshcache = true`（L190），但 `API_PRODUCTION_DO_NOT_ALWAYS_REFRESH_CACHE` 打开时其它调用会写窄缓存。
- 源码注解 ≠ 运行实例（见 1.4）⇒ spec 只能从**运行实例**抓，不能从源码生成。

## 2. 另三套：一套离线生成、一套通用模板、一套最完整

| 系统 | 机器可读 spec | 获取方式 | 质量 |
|---|---|---|---|
| OrangeHRM | **有，但只能离线生成** | `php devTools/core/console.php generate-open-api-doc --throw` → `build/orangehrm-v2.json` | 高：逐端点具体 path + operationId + components + OAuth2 |
| SuiteCRM | **有，仓内两份（均 v8）** | 直接读仓内文件 | 中：只有 15/7 条通用参数化路由，模块不可枚举 |
| Metabase | **有，且运行时可取** | `resources/openapi/openapi.json` 或 `GET /api/docs/openapi.json` | 高：576 条 `/api/*`、OAS 3.1、CI 守护 |

**OrangeHRM**（`orangehrm/orangehrm`，default branch `main`）：仓内**没有**静态 spec 文件，spec 由 `zircote/swagger-php` 注解��成。
- 入口 `src/plugins/orangehrmCorePlugin/Controller/Rest/V2/OpenApi.php` L24-27 `@OA\OpenApi(openapi="3.1.0", security={{"OAuth2" : {}}}, @OA\Components(...))`。
- 生成器 `devTools/core/src/Command/GenerateOpenApiDocCommand.php` L69-77 `$openapi = Generator::scan($paths); ... file_put_contents($filePath, $openApiDefinition);`，同时写 `build/index.html`。
- 仓内 `.agents/skills/rest-openapi/SKILL.md` 原文：「OrangeHRM uses zircote/swagger-php annotations to generate build/orangehrm-v2.json (and an HTML viewer) from the source」「CI runs php devTools/core/console.php generate-open-api-doc --throw」「--throw causes the command to fail non-zero on any parse error or missing schema reference」；path 形态 `path="/api/v2/pim/employees/{empNumber}", tags={"PIM/Employee"}, operationId="get-an-employee"`。
- ⇒ **运行实例上没有 HTTP 端点可取**，import 流程必须包含「在构建机跑生成命令」这一步（或从 CI artifact 取）。

**SuiteCRM**（`salesagility/SuiteCRM@hotfix`）：仓内确有 spec，但浅。
- `lib/API/v8/swagger.json`（35937 B）：`"swagger": "3.0"`（键名写成 swagger，内容是 OAS3），`info.title` = `SuiteCRM REST API (JSON API v1.0.0)`，`info.version` 8.0.0；15 条 path 全是模板：`/api/v8/modules/{module}`、`/api/v8/modules/{modules}/{id}/relationships/{link}`、`/api/v8/modules/meta/list`、`/oauth/access_token`。
- `Api/docs/swagger/swagger.json`（12490 B）：`"openapi": "3.0.0"`，`info.title` = `SalesAgility REST API`，`info.version` 8.1；7 条 path：`/module/{moduleName}/{id}`、`/module/{moduleName}/{id}/relationships/{relationship}/{relatedBeanId}` 等。
- ⇒ 一份 spec 覆盖所有模块，**无法从 path 枚举出「模块」**；能力清单的模块层要靠运行时 `/api/v8/modules/meta/modules` 之类补，或改用 `{module}` 参数 + 模块白名单。
- v7（旧 `/service/v4_1/rest.php`）：**仓内无 spec**（tree 中 openapi|swagger 仅命中上面两份，均属 v8）；文档侧 `https://docs.suitecrm.com/developer/integration-api/v4/` 是 HTML 页面，页面内无 openapi/swagger/spec 链接（grep `openapi|swagger|spec\.json|jsonapi` 零命中）。旧 URL `docs.suitecrm.com/developer/api/version-7/` 返回 404。

**Metabase**（`metabase/metabase@master`）：最完整，且**运行时可取**。
- 仓内 `resources/openapi/openapi.json`（1718154 B）：`"openapi" : "3.1.0"`，`"version" : "vLOCAL_DEV"`，唯一 `/api/*` path 计数 **576**，含 `components.schemas`。
- 运行时 `src/metabase/api/docs.clj` L101-102 `(GET "/" [] #'index-handler)`、`(GET "/openapi.json" [] (json-handler root-handler))` ⇒ `/api/docs/openapi.json`；另有 `:mb-enable-openapi-auto-regen` 开关与 `src/metabase/api/docs/regenerate.clj`。
- CI 守护：`.github/workflows/openapi-check.yml`、`bin/openapi-check.sh`、`mage/src/mage/openapi_diff.clj` ⇒ spec 与实现有校验，可信度高于手写 spec。

## 3. 无 OpenAPI 时的下限：probe.json 归一化必须覆盖什么

> 本节只补「归一化到 OpenAPI」，探测路线/置信度/probe.json 结构见 `docs/research/web-probe-skill-facts.md`，不重复。

网关实际消费的字段来自 `src/openapi_mcp_gateway/openapi.py::parse_spec`（739 行，`mroops0111/openapi-mcp-gateway@master`）：

1. `paths` + `get/post/put/patch/delete` 五种方法（其它方法不认）。
2. `operationId` —— 缺失时回退 `operation_id = f'{method}_{path}'.replace('/', '_')`（L666-667），工具名退化成 `post_api_index_php_suppliers_id_validate`。
3. `parameters[]`：`name` / `in`（缺省 `query`）/ `required`（缺省 `False`）/ `description` / `schema`，`$ref` 会解析。
4. `requestBody.content['application/json'].schema`：**仅当 schema 有 `properties` 时**，逐属性展开成顶层工具参数（`location='body'`），`required` 取 `schema['required']`；`_declares_object_properties` 为假则**一个 body 参数都不生成**。
5. `servers[0].url` → 默认 base_url（相对 URL 按 spec 位置解析，L628-640）；缺失则必须在 `servers.yml` 里写 `base_url`。
6. `securitySchemes` + operation/global `security`（供鉴权检测）。
7. `responses` 只用于「把 `contentEncoding: base64` 字段提升成 content block」，**不参与工具签名**。

配套链路（决定「有 schema 就一定可用」）：body 参数在 `exposure/_upstream.py` L258 按 `location` 分桶，`client.py` L79-81 对 POST/PUT/PATCH 用 `request_kwargs['json'] = data` ⇒ 每个属性都是 JSON body 的顶层键，正好匹配 Dolibarr 的 `$request_data` 对象形状。

**最低元素集（能生成可用工具）**：

```
openapi: 3.0.x|3.1.0
info: { title, version }              # 仅用于展示，可省
servers: [ { url } ]                  # 否则 YAML 补 base_url
paths:
  /x/{id}:
    post:
      operationId: <稳定唯一>          # 否则工具名退化
      parameters: [ { name, in: path, required: true, schema: {type} } ]
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties: { <字段>: {type, description, enum?} }
              required: [ <必填字段> ]
```

**缺哪一项会导致什么**（均可从上面的代码读出处）：

| 缺什么 | 后果 |
|---|---|
| `requestBody.schema.properties` | 创建/更新类工具**没有输入参数**，调了就建空记录或 400 |
| `required[]` | 全部参数变可选，必填漏传 → 上游 `RestException(400, "$field field missing")` |
| `operationId` | 工具名变成 `post_api_index_php_...`，agent 选不中，工具前缀规则失效 |
| `servers[0].url` | 网关无 base_url，必须在 YAML 里手写（本项目可接受） |
| `parameters[].in` 缺失 | 归到 `query` 桶 → 本该在 path 的参数拼不上 `{id}` |
| `security` | 不影响工具生成：本项目上游凭据由网关 `auth:` 静态给，符合「凭据不下发」 |
| `responses` | 不影响可用性；只丢失 base64 媒体提升与响应示例 |

**归一化时最容易写错的三件事**（probe.json → OpenAPI）：

1. `probe.json` 的 `fields[].required` 是**五档/布尔**语义，归一化必须落到 `schema.required[]` 而不是写进 `description`；否则网关把必填当可选（见上表）。
2. `channel: ui` 的 operation **不应生成 REST path**：它没有 JSON API，网关会用 `json=` 打一个表单端点，必然失败。UI 通道要么保留为「不可执行清单项」，要么由边缘层另行实现。
3. `stateAction`（`validate`/`close`/`setstatut`）必须落成**独立 path**（`POST /x/{id}/validate`），不能落成对资源的 `PUT` 改字段；语义（合法前态、幂等）无处安放，只能进 `x-` 扩展或外部状态机。

## 4. v1 结论

**v1 走「人工确认后入库」：抓取/上传 → 归一化成 OAS3 → 网关 dry_run 校验 → diff 预览 → 人工确认 → 入版本链（sha256/fetchedAt/generator）。不做自动探测 + 自动合并。**

理由（每条都有上面的证据支撑）：
1. **没有一套系统的 spec 能直接可用**：Dolibarr 是 Swagger 2.0 + 无字段（§1.3）；SuiteCRM 是模板化 path（§2）；OrangeHRM 要离线生成（§2）。三者都需要一次人工转换或补丁，自动合并等于把错误固化进版本链。
2. **源码与实例会背离**（§1.4，`corrections.mjs` 已实测 404）⇒ spec 必须来自运行实例，而实例可用性不受控，抓取天然是「有人触发」的动作。
3. **网关错误启动即拒**（`openapi-mcp-gateway-facts.md` §1）⇒ 一次坏 spec 会让整个 `/app/mcp` 起不来，自动合并的爆炸半径是整个数据面。
4. **字段层的真源已经在仓内**：`rest-specs.json` 100 条 + `corrections.mjs` + `state-machine.json` 是人工校准过的，自动探测的置信度不足以覆盖它们（`web-probe-skill-facts.md` 五档置信度里只有最高档可直接采信）。

代价：新应用接入有一步人工确认；Dolibarr 升级后 spec 会漂移，需要人重跑抓取 + 看 diff。缓解：`openapi_spec` 表本就按 version 只增（`prd-v0.md` §6），diff 预览 + `status(draft/active/archived)` 让漂移可回滚；把「抓取 + 转换 + 校验 + diff」做成一条命令，人只负责看 diff 点确认。

## 未验证清单

1. **`explorer/swagger.json` 的实际响应形态**（`in` 是否合法、`definitions` 是否为空、`request_data` 落成什么 schema）。缺：运行中的 Dolibarr 实例。验证：`api` 模块启用 + `api/temp` 可写 + `curl -H 'DOLAPIKEY: <key>' http://127.0.0.1:30080/api/index.php/explorer/swagger.json`，检查 `paths.*.post.parameters`。
2. **Restler 对未写 `{@from}` 的 `@param` 解析出的 `in` 值**（`Explorer.php` L363 `$p->in = $info->from;` 直接透传，默认值取决于路由层）。缺：同一次 curl 即可确认；静态读代码未定位到默认赋值点（`Data/ApiMethodInfo.php` 仅 55 行，未含该逻辑）。
3. **Swagger 2.0 直接喂网关的失败形态**（是否只保留 path 参数、body 参数全丢）。缺：能装网关的环境。验证：`uvx openapi-mcp-gateway --spec <dolibarr-swagger2.json> --name t` 后 `tools/list` 对比 `inputSchema`。
4. **OrangeHRM 生成产物完整性**（`build/orangehrm-v2.json` 是否覆盖全部 v2 端点）。缺：PHP 环境。验证：`php devTools/core/console.php generate-open-api-doc --throw` 后统计 path 数。

## 对仓内文档的影响

- `docs/prd/prd-v0.md` §14 第 3 条「Dolibarr 的 OpenAPI 从哪来（自身 swagger / 从 rest-specs.json 反向生成）」→ **可关闭**：答案是「运行时抓 swagger 2.0 骨架 → 转 OAS3 → 叠加 doli_cli 字段补丁」，不是从 `rest-specs.json` 反向生成（该文件本身没有字段真源，见 §1.5）。
- 同文件 §16 风险第 1 条「M1 可能只能覆盖 cover: ok 的 88 个」→ 应改为 **118（ok 88 + partial 30）**，与既有日志的 MVP 工具集口径对齐；同时补一句「147 条（ui 73 + none 74）无 REST 路径，v1 只进清单不进工具集」。
- 同文件 §6 `openapi_spec.source(upload/url/probe)` → 需扩成四态：`url`（Metabase 式直接取）/`upload`（人工上传）/`generated`（OrangeHRM 离线生成）/`probe`（UI 探测后归一化），因为四者的 `generator` 与可信度不同。
- 地图 `Not yet specified` 的「OpenAPI 自动导入的支持程度」→ 本笔记支持「v1 人工确认」；仍开放的是「Dolibarr 147 条非 REST 功能点如何进清单（可执行 vs 仅展示）」。
- `docs/research/web-probe-skill-facts.md` 未验证项「`probe → openapi.json` 归一化等价性」→ 本笔记 §3 给出最低元素集与失效矩阵，但端到端仍未跑通（见未验证 3）。
- `docs/research/openapi-mcp-gateway-facts.md` → 可补一条：网关**只解析 OAS3 键**（`servers`/`requestBody`/`components`），对 Swagger 2.0 无兼容分支，因此「先转 OAS3」是硬前置。
