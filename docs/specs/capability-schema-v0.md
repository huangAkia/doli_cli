# 能力清单 schema v0（capability schema）

> 状态：**v0 草案**（2026-10-31）。归属票 #3（prototype）。上游事实：`docs/prd/prd-v0.md` §6/§7、`docs/research/doli-cli-model-facts.md`、`docs/research/monorepo-facts.md`（真源 = `packages/schema` 的 Pydantic v2 模型）。
> 用途：① 控制台原型的数据形状；② adapter 把上游应用测绘结果写进来的目标格式；③ 授权矩阵与 `inputSchema` 生成算法的输入。

## 1. 设计原则

1. **单向派生**：`spec（上游 OpenAPI / probe.json）→ capability schema → contracts（jsonschema / ts / servers.yml）`。schema 是派生的落点，不由人手写；控制台对能力清单**只读**。
2. **字段是一等可授权资源**：`field` 有自己的 id，能被 grant 引用，能被请求/响应两侧裁剪。
3. **risk 由动作推导，不由人填**：同一接口 GET=read，无状态转换的 POST/PUT=write，带 `state_action` 或 destructive 动作=destructive。
4. **cover 是对「真实覆盖度」的诚实标注**：`none/out` 的条目仍然留在 schema 里（它是有价值的信息），但**不进 tools**。
5. **channel 必须显式**：同一个功能点可能只有 REST、只有 UI、或两者都有；下游要据此决定是否走浏览器通道。
6. **一个 schema 服务三个消费者**：控制台（展示）、网关（编译 YAML）、边缘层（生成/裁剪 inputSchema）。

## 2. 模型（Pydantic v2 草图，真源落 `packages/schema`）

```python
class AppType(StrEnum): ERP / OA / CRM / BI / MES / SRM / OTHER
class RiskLevel(StrEnum): READ / WRITE / DESTRUCTIVE
class Cover(StrEnum): OK / PARTIAL / UI / NONE / OUT
class Channel(StrEnum): REST / UI
class FieldType(StrEnum): STRING / INT / FLOAT / BOOL / DATE / DATETIME / ENUM / TEXT / ID_REF / AMOUNT

class Field(BaseModel):
    name: str                    # 上游字段名；同时是授权 id 的末段（不翻译、不改名）
    type: FieldType
    required: bool = False
    rule: str | None = None      # 取值规则/校验说明（人读）
    label: str | None = None     # 中文标签，仅控制台展示用，不参与授权
    grantable: bool = True       # false = 系统字段/回填字段，永不授权
    enum_values: list[str] | None = None
    source: Literal["rest", "ui", "both"] = "rest"   # 从哪条通道测绘出来的

class GuardRef(BaseModel):
    collection: str
    action: str                  # 状态机方法名（validate/approve/close…）
    method: str
    target: str | None = None    # 状态跳转的落点状态
    refusals: list[str] = []     # 拒绝原因文案（给 agent 看的）

class Operation(BaseModel):
    code: str                    # 应用内唯一，如 B0002
    app_slug: str
    capability_code: str         # 所属模块，如 B
    name: str                    # 人读名，如「创建询价单（草稿）」
    desc: str | None = None
    risk: RiskLevel
    channel: Channel
    cover: Cover
    method: str                  # GET/POST/PUT/DELETE
    path: str                    # /api/index.php/supplierProposals
    aliases: list[str] = []      # 同操作的多条 path
    ui_path: str | None = None   # supplier_proposal/card.php
    ui_action: str | None = None # create / valid / delete
    confirm: str | None = None   # 上游确认文案
    inpage: bool = False
    state_action: str | None = None
    collection: str | None = None
    fields: list[Field] = []
    guard: GuardRef | None = None
    unresolved: str | None = None  # 为什么 cover=none/out、缺什么

    @property
    def tool_name(self) -> str:   # MCP 工具名
        return f"{self.app_slug}__{self.code}"

class Capability(BaseModel):        # = 原型的「模块」
    code: str                      # A/B/C…（单字母，应用内唯一）
    name: str                      # 采购 / 合作方 / 销售…
    description: str | None = None
    state: Literal["pilot", "mapped", "todo", "out"] = "mapped"
    operations: list[Operation] = []

class AppCapabilityDoc(BaseModel):  # 一个应用一份，落 specs/<app>/capability.json
    schema_version: Literal["capability-v0"]
    app: AppRef                     # slug/name/type/base_url/auth_ref/spec_version
    capabilities: list[Capability]
    stats: dict[str, int]           # 按 cover/risk 的计数，控制台直接用
```

`Grant` / `ApiKey` 不进这份文档（它们是**授权侧**实体，落控制面 DB）：

```python
class Grant(BaseModel):
    api_key_id: str
    operation_code: str
    field_names: list[str] | Literal["*"]   # "*" = 该工具全部 grantable 字段
```

## 3. id 规则（全局唯一，决定了授权怎么表达）

| 东西 | 规则 | 例 |
|---|---|---|
| 工具名（对 agent 可见） | `{app_slug}__{operation_code}`，小写 slug + `__` + 原 code；正则 `^[a-z][a-z0-9_]*__[A-Z][0-9]{4}$`，长度 ≤128，字符集 `A-Za-z0-9_-.` | `dolibarr__B0012` |
| 字段授权 id（控制台/审计/契约用） | `{operation_code}.{field_name}` | `B0012.date_commande` |
| 模块 | `{app_slug}.{capability_code}` | `dolibarr.B` |
| 应用 | `{app_slug}` | `dolibarr` |

约束：`app_slug` 一旦发布**不可改**（改了等于把所有工具名和授权全废掉）；`operation_code` 在应用内不可复用（删除后不复用，避免授权错挂）。

## 4. 从 doli_cli 的映射（adapter 契约）

| 源（`action-map.mjs` 的 `ACTION_MAP[code]`） | 目标 |
|---|---|
| `code` | `Operation.code` |
| `desc` | `name`（截断到 40 字）+ `desc` 全文 |
| `mod` / `modName` | `capability_code` / `Capability.name` |
| `rest` / `restMethod` | `path` / `method`；`rest-specs.json.paths[]` 的其余项进 `aliases` |
| `ui` / `action` | `ui_path` / `ui_action` |
| `verb` / `confirm` / `inpage` | 同名 |
| `params` / `fields[[name,type,required,rule,label]]` | `fields`（5 元组 → Field；`type` 用封闭枚举，未知回落 STRING 并记 warning） |
| `fieldSource` | `Field.source`（rest/ui/both） |
| `coll` / `stateAction` | `collection` / `state_action` |
| `state-machine.json[coll].guards` + `ACTION_ALIAS` | `guard`（`GuardRef`） |
| `cover` | `cover`；`cover∈{none,out}` 时写 `unresolved` 说明 |

**267 条无损的判据**：转换后 `sum(len(cap.operations)) == 267`，且每个原 code 都能一一定位；`cover` 分布不变（ok 88 / partial 30 / ui 73 / none 74 / out 14 的原型口径）。

## 5. risk 推导规则（不许手填）

| 条件 | risk |
|---|---|
| `method == GET` 且无 `state_action` | `read` |
| `method ∈ {POST,PUT,PATCH}` 且无 `state_action` 且 `ui_action ∉ {delete,cancel}` | `write` |
| 有 `state_action`，或 `ui_action ∈ {delete,cancel,reopen,valid,approve,close}` | `destructive` |
| `cover ∈ {none,out}` | 不进 tools（risk 照算，仅供展示） |

理由：risk 是可施工的判定，不是标注。写了 `destructive` 就必须走"需人工确认"，不能靠人忘记标。

## 6. 校验规则（进 `spec-validate` skill / CI）

- **V1** 工具名合法（正则 + 长度）；**V2** `operation_code` 应用内唯一；
- **V3** `field.name` 在 operation 内唯一（重复 → 该字段标记 `grantable=false` 并告警）；
- **V4** `required=true` 的字段必须 `grantable=true`（否则"必填但不可授权"会造出永远不可见的工具 → 直接报错）；
- **V5** `guard` 必须能解析到 `state-machine.json` 的 `collection + action`，解析不到 → `guard=None` + warning（不阻断）；
- **V6** `cover∈{none,out}` 必须在 `unresolved` 里写原因；
- **V7** `channel=ui` 且无 `path` 时，`path` 留空、`ui_path` 必有；
- **V8** `FieldType` 必须是封闭枚举值；
- **V9** `app_slug` 与所有 `tool_name` 前缀一致；
- **V10** 同一 `path` + `method` 不得对应两个 operation（除显式 `aliases` 共用的），否则工具语义冲突。

## 7. 授权 → inputSchema 生成算法（边缘层实现依据）

```python
def input_schema(op: Operation, field_names: set[str]) -> dict | None:
    granted = [f for f in op.fields if f.grantable and f.name in field_names]
    granted_names = {f.name for f in granted}
    # 规则：任一必填字段未授权 → 该工具对此 key 完全不可见
    if any(f.required and f.name not in granted_names for f in op.fields if f.grantable):
        return None
    return {
        "type": "object",
        "properties": {f.name: to_jsonschema(f) for f in granted},
        "required": [f.name for f in granted if f.required],
        "additionalProperties": False,   # 未授权字段传了就 -32602
    }
```

响应侧同构：`outputSchema` 保持**宽松统一版**（全部 grantable 字段），运行时按 key 投影 `structured_content`，未授权字段**不出现**（不是 null）。

## 8. 示例：B0002（创建，write）

```json
{
  "code": "B0002", "app_slug": "dolibarr", "capability_code": "B",
  "name": "创建询价单（草稿）", "risk": "write", "channel": "rest", "cover": "ok",
  "method": "POST", "path": "/api/index.php/supplierProposals",
  "ui_path": "supplier_proposal/card.php", "ui_action": "create",
  "collection": "supplierProposals",
  "fields": [
    {"name": "socid", "type": "ID_REF", "required": true, "label": "供应商", "grantable": true},
    {"name": "date_commande", "type": "DATE", "required": false, "label": "订单日期"},
    {"name": "note_private", "type": "TEXT", "required": false, "label": "内部备注"}
  ],
  "guard": null, "unresolved": null
}
```

## 9. 示例：B0012（状态转换，destructive）

```json
{
  "code": "B0012", "app_slug": "dolibarr", "capability_code": "B",
  "name": "订单 草稿→已批准", "risk": "destructive", "channel": "rest", "cover": "ok",
  "method": "POST", "path": "/api/index.php/supplierOrders/{id}/validate",
  "ui_path": "fourn/commande/card.php", "ui_action": "valid",
  "state_action": "validate", "collection": "supplierOrders",
  "fields": [{"name": "id", "type": "ID_REF", "required": true, "label": "订单 ID"}],
  "guard": {"collection": "supplierOrders", "action": "validate", "method": "valid",
            "target": "1", "refusals": ["只有草稿状态可批准"]}
}
```

`guard` 是**双读**依据：执行前后各读一次实时状态，供边缘层写防护与审计使用。

## 10. 待定（票 #3 的三个交互问题，直接影响原型）

- **Q1 矩阵布局**：单页三级联动（左应用→中工具→右字段）vs 两步（先选工具、再逐工具开字段）。→ 推荐单页。
- **Q2 新工具字段默认值**：仅必填可见（严格）vs 全部可见（宽松）。→ 推荐仅必填。
- **Q3 必填冲突呈现**：整行禁用 + tooltip vs 允许保存但标红阻止发布。→ 推荐整行禁用。

未决（票 #7）：`cover: ui` 的 73 条怎么进 tools（走浏览器通道的 MCP 工具？还是只留展示）。这决定 schema 里是否要给 `Operation` 加 `upstream_kind` 字段——**先在 v0 留空**，等 #7 裁决再升 v1。

## 11. 验收（本票）

1. Dolibarr 267 条能无损装入（数量、code、cover 分布三项对齐）。
2. B0002（创建类）与 B0012（状态转换类）都能完整表达（含 guard）。
3. 勾选字段 → 能直接生成合法 `inputSchema`（`additionalProperties:false` + 必填规则），agent 侧不需要任何翻译层。