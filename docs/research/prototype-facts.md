# 原型事实笔记：prototype/index.html（功能测绘面板）

> 目的：把 `prototype/index.html`（500KB 单文件静态面板）里已有的「应用接入 + 应用能力测绘」模型
> 固化成文字，作为 MCP 服务中心控制台的设计基线，避免每次重新读 2424 行内联 JS。
> 采集方式：只读分析（2026-10-31），数值来自脚本内数据结构；个位数口径差异标注在文末。

## 1. 视图与路由

- 左侧 rail：应用清单 + 「新增应用」 + 写操作策略（移动端降级为 picker）。
- 主区四层：应用概览 → 功能地图（按模块/阶段分组） → 功能点抽屉（接口/字段详情） → 接口→字段两级表。
- hash 路由 `#/app/{app}/{module}/{stage}/{code}/{iface}` 六段；`iface ∈ ui | rest | rest-none`；`stage` 可为 `all`。

## 2. 数据模型（脚本内常量）

- `APPS{id,name,type,url,user,hasPass,enabled,mapped}`，4 条，**仅 dolibarr 是 `mapped:true`**；
  orangehrm / suitecrm / metabase 为 `mapped:false`（且 metabase `enabled:false`）。
- `MODULES{id,name,state,codes,desc}`，15 个；`state ∈ pilot | done | todo | out`（B 采购 pilot，O POS out）。
- `STAGES{id,no,title,module,chain[],extra[],note}`，47 组（按模块分阶段，含链式步骤与额外功能点）。
- `FN{code,menu,group,sub,desc,note,stage,chain,cover,ui,rest,method,auth,restNote}`，**279 条**；
  `cover` 分布：ok 88 / partial 30 / ui 73 / none 74 / out 14。
- `FIELDS`：[字段, 类型, 必填, 规则, 说明] 五行格式（即 `[name,type,required,rule,label]`）。
- `UIS{p,d,a,m,c,s,q,own,f}`，259 条（页面/详情/动作/方法/确认/来源/查询/自有字段/字段）。
- `RESTF{m,p,f}`，100 条（方法/路径/字段）。
- `GUARD{coll,action,method,target,refusals}`，8 条（如 B0012 `{coll:'supplierOrders',action:'validate',
  method:'valid',target:1,refusals:[{op:'!=',value:0}]}`）。
- `EXAMPLES` 3 条文本示例。
- 功能码约定：模块字母 + 4 位十进制（`B0001`–`B0041` 为采购试点）；0017 起多为 PUT/DELETE/validate 类；
  示例 B0011 = 建采购订单：`/api/index.php/supplierOrders` POST、`auth:'DOLAPIKEY'`，
  字段 socid / date_commande / fk_product / qty / price / note。

## 3. 交互与持久化

- `localStorage['od-app-panel-v3'] = {apps, policy}`；`POLICY` 四档（once / every / tiered / never），
  默认 `tiered`，**只存不执行**——面板本身没有执行通道。
- `saveApp` 校验 id/url，新应用一律 `mapped:false`；密码只进凭据 refs，不回显。
- 抽屉 `show()` 要求 `isMapped && stage`；`stack + goBack` 逐层退出。

## 4. 距「MCP 服务中心」的缺口

完全缺失：**用户、API key、应用>接口>字段 三级授权三元组、审计、MCP 端点、key owner**。
结构性问题：接口与功能点 1:1，没有跨应用的共享接口概念；字段只是接口的附属属性，**不是可授权资源**；
`POLICY` 的「确认策略」只是 UI 演示，没有服务端执行点。

## 5. 可直接复用的东西

| 原型资产 | 在 hub 里的用途 |
| --- | --- |
| `FIELDS` 五行格式 | 字段级授权的资源粒度（字段名 + 类型 + 必填 + 规则） |
| `RESTF` | 「接口」实体（method + path + 字段） |
| `COVER`（ok/partial/ui/none/out） | 接口的「可接入状态」，决定是否对 agent 暴露 |
| `GUARD`（refusals 谓词） | 写操作前置守卫（与 doli_cli 的 state-machine 幂等守卫同源） |
| `POLICY` 四档 | key 级确认策略的 UI 语义（执行点要迁到服务端/hub） |
| `interfacesOf()` | 应用内接口聚合 → hub 的工具集来源 |
| 四层视图 + hash 路由 | 控制台信息架构基线 |

## 6. 口径差异与已知矛盾

- 原型 `FN` 计数 279，而 README 称 267 个功能点——差 12，可能是 README 只计「可执行（ok/partial/ui）」子集，
  建图时以「README=对外口径，原型=数据真源」记，不强行对齐。
- `EXAMPLES.B0034 addPayment` 指向 `/payments`，与 `RESTF` 里同一动作的路径不一致——原型内部矛盾，
  不能作为契约来源。
- 三个未接入应用只有壳（`mapped:false`），没有模块/功能数据——正好用作 MVP 的 mock 对象。