# doli — 用一句话驱动 Dolibarr

把 Dolibarr 的 265 个业务功能点变成可调用的命令行工具。**REST 网关 + Web UI 双通道，纯 Node fetch，全程不碰浏览器、不依赖 ego。**

```bash
node doli.mjs find 下个采购订单
node doli.mjs show B0011
node doli.mjs run  B0011 --yes --fields '{"socid":2,"lines":[...]}'
```

---

## 这是什么

Dolibarr 的业务动作分布在两处：

| 通道 | 形态 | 认证 |
|---|---|---|
| **REST** | `/api/index.php/<collection>` | `DOLAPIKEY` header（32 位 API Token） |
| **UI 触发** | `card.php?action=xxx`（网页按钮） | session cookie + CSRF token |

多数业务动作（验证/关闭/复制/删除/生成…）**只在 UI 层存在**。本工具把两类动作统一成同一个入口 `runAction(code, {...})`，并为每个功能点补齐了字段规格、源码契约和幂等守卫。

> 所谓"UI 触发"并不是要开浏览器：网页按钮本身就是一次普通 HTTP 请求（Dolibarr 用 `GETPOST()` 统一读 GET/POST 参数）。浏览器做的事，Node `fetch` 一样能做。

## 快速开始

```bash
# 1) 填凭据
cp .env.example .env        # 照着填 DOLI_USER / DOLI_PASS / DOLI_KEY

# 2) 自检（两条通道 + 守卫判定，全程无浏览器）
node selftest.mjs

# 3) 干活
node doli.mjs find 下个采购订单
node doli.mjs show B0011
node doli.mjs plan B0012 3              # 只读预览，不发写请求
node doli.mjs run B0011 --dry-run --fields '{"socid":2}'
node doli.mjs run B0011 --yes --fields '{"socid":2,"lines":[{"fk_product":2,"qty":3,"subprice":100,"tva_tx":0}]}'
```

## 命令

| 命令 | 作用 |
|---|---|
| `find <关键词>` | 按业务口语找功能点（自动剥动作词、同义词映射、最具体名词优先） |
| `show <码>` | 字段规格（REST / UI 两套）· 源码契约 · 幂等守卫 |
| `plan <码> [id]` | 只读预览守卫判定，**不发任何写请求** |
| `run <码> [id]` | 真正触发。`--fields` / `--channel rest\|ui` / `--dry-run` / `--yes` |
| `list [模块字母]` | 列出功能点 |
| `config` | 查看当前加载的连接配置（凭据脱敏） |

`find` 认得这些说法：

```
下个采购订单 → B0011      建个客户 → A0006      新建产品 → D0001
看下库存     → D0011      新建工单 → L0001      做个会员 → F0001
记一笔付款   → B0034      查一下项目 → H0004
```

## 幂等守卫

重复触发是真实风险（重复验证、重复付款）。每个状态转换动作都带守卫：

```
$ node doli.mjs plan B0012 3
{
  "status": 0, "target": 1,
  "refusals": [ { "op": "!=", "value": 0 } ],
  "skip": false,
  "reason": "状态 0 → 目标 1，可执行"
}
```

守卫读的是**对象真实状态**（REST GET），不是静态表。服务端拒绝谓词直接从官方 class 源码抽取，统一建模成 `(op, value)`：

- `status > STATUS_DRAFT` → 已执行过，跳过
- `status != STATUS_DRAFT` → 前置条件不满足，拒绝
- `UPDATE ... AND fk_statut = STATUS_DRAFT` → WHERE 级守卫

已执行过的动作 `run` 会直接返回 `skipped: true` 并**不发写请求**。

## 凭据

代码里**不写任何明文口令**。凭据唯一入口是 `env.mjs`：

- 优先级：系统环境变量 > 同目录 `.env`（Node ≥ 20.12 自动加载）
- 变量：`DOLI_BASE` / `DOLI_USER` / `DOLI_PASS` / `DOLI_KEY`

缺变量时会直接给出可照抄的配置，而不是甩一个含糊的 401。

> `.env` 含明文口令，已在 `.gitignore` 里，**不要提交**。

## 目录结构

```
doli.mjs              CLI 入口
env.mjs               凭据加载（唯一入口）
env-store.mjs         往 .env 写值
dolibarr-actions.mjs  REST / UI 双通道的底层实现
dolibarr-domain.mjs   领域层：集合映射、状态机、守卫判定
action-map.mjs        267 个功能点 → 可调用入口（自动生成）
ui-specs.json         259 条 UI 触发的字段规格
rest-specs.json       100 条 REST 端点的字段规格
action-params.json    从官方源码抽的请求契约
state-machine.json    从官方源码抽的状态机与拒绝谓词

# 再生成链路
corrections.mjs       人工修正表（REST 路径 / UI 目标 / 不接入范围）
label-zh.mjs           英中标签词典
spec-utils.mjs        字段行构造（单一事实源）
rest-specs.mjs        REST 字段推导（单一事实源）
update-coverage.mjs   把修正表回写进覆盖数据
gen-action-map.mjs    → action-map.mjs
gen-rest-specs.mjs    → rest-specs.json

prototype/index.html  功能测绘原型（Open Design 单文件）
```

重新生成：

```bash
npm run regen
```

## 已知边界

- `cover=none` 的功能点**尚未采集到触发方式**，这类需求要先补采，不能猜。
- REST 创建接口会丢个别字段（已知：`supplierOrders` 的 `date` / `date_commande`）。
  工具链用 `corrections.mjs` 的 `POST_CREATE_PATCH` 表达这个缺口，`runAction` 建单后自动补发 PUT。
- TakePOS 收银台整块**不接入**（纯前端交互，无服务端端点）。

## 环境要求

Node ≥ 20.12（用到 `process.loadEnvFile`）。无第三方依赖。

## License

MIT
