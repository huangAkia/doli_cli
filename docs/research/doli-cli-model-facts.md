# doli_cli 数据模型事实笔记（adapter 的现成资产）

> 目的：mcp-hub 的第一个 adapter 只需要把 doli_cli 已有的静态规格「翻译」成 hub 的能力清单，
> 不必重新测绘 Dolibarr。本笔记记录仓库里已经存在、可直接消费的结构（2026-10-31 只读核实）。

## 1. 生成物（数据即规格）

| 文件 | 结构 | 用途 |
| --- | --- | --- |
| `action-map.mjs` | `ACTION_MAP[code] = {code, cover, desc, sub, mod, modName, rest, restMethod, auth:'DOLAPIKEY', ui, action, verb, confirm, params, inpage, fields[[name,type,required,rule,label]], fieldSource, coll, stateAction}` | 一个功能点 = 一条记录，含 REST 路径/方法 + UI 页面/动作 + 字段规格 + 状态动作 |
| `rest-specs.json` | `[code] = {method, paths[], coll, stateAction, fields[]}` | REST 接口维度 |
| `ui-specs.json` | `[code] = {path, detail, action, verb, confirm, source, query, fields[]}` | UI 通道维度（cookie+CSRF） |
| `action-params.json` | `[page] = {file, context[], actions{action:[params]}}` | 每个页面动作接受哪些参数（用于校验入参） |
| `state-machine.json` | `[collection] = {file, statuses, transitions, guards{refusals[]}}` | 状态机 + 拒绝谓词（来自官方 PHP 类源码） |

示例：`B0002` = 建询价单（草稿），REST `POST /api/index.php/supplierProposals`，
UI `supplier_proposal/card.php`；`B0012` = 草稿→已批准，`coll: supplierOrders`，`stateAction: validate`，
REST `.../supplierOrders/{id}/validate`，UI `fourn/commande/card.php?action=valid`（GET）。

## 2. 执行层（两种通道，纯 fetch）

- `dolibarr-actions.mjs`：REST 用 `DOLAPIKEY` 头；UI 用 `POST /index.php` 登录拿 session cookie +
  稳定 CSRF token，之后的「UI 动作」只是普通 GET/POST 请求。
- `dolibarr-domain.mjs`：`STEM_TO_COLL`（页面→集合）、`ACTION_ALIAS`（动作名→状态机方法）、
  `guard()` **先读实时状态再判定**，执行后再读回确认——静态表只是预测，Dolibarr 才是权威。
- `env.mjs`：`DOLI_BASE`（默认 `http://127.0.0.1:30080`）、`DOLI_USER/PASS/KEY`，只认环境变量与同目录 `.env`。
- `runAction(code, {id, fields, channel, guard, strict})`：`guard.skip` 直接返回 skipped；
  `POST_CREATE_PATCH` 补 Dolibarr 建单丢 `date_commande` 的缺口（建后 PUT 补）。

## 3. 对 adapter 的含义

1. **能力清单不需要重新测绘**：`rest-specs.json` + `ui-specs.json` + `state-machine.json` 就是
   「应用 → 接口 → 字段 + 状态转换」的完整投影，adapter 只做 schema 转换。
2. **字段规格已是五元组**（name/type/required/rule/label），与原型 `FIELDS` 同构 → 字段级授权的天然粒度。
3. **写操作守卫现成**：`state-machine.json` 的 `refusals` 谓词 + `guard()` 双读 → hub 的幂等/前置校验
   可以直接委托给 adapter，不用在 hub 里重写业务规则。
4. **凭据处理范式已定**：凭据只从环境/.env 读取、`mask()` 脱敏回显 → hub 沿用「凭据只进服务端存储，
   不回显、不进模型上下文」；但 hub 需要从「每进程一组凭据」升级为「每应用一组凭据」。
5. **两种通道意味着接口不是同质的**：REST 适合结构化调用，UI 通道适合 REST 未暴露的动作；
   hub 的能力清单里每个接口必须显式标 `channel`（rest/ui），因为可靠性与错误语义不同。
6. 待定：`ACTION_MAP` 里 267 条与原型 279 条的口径差、`cover: none/out` 的接口是否对 agent 暴露
   （建议 none 不暴露、out 明确排除，作为不变量进规格）。