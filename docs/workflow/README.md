# 交付工作流：需求 → PRD → 压测 → 锁规格 → 开发 → 验收

一句话：**每个功能走同一条流水线，每步有产物、有门、有人工拍板点；门是「产物齐全」的判据，不是仪式。**

本目录回答四件事：写什么（模板）、查什么（压测清单）、什么时候算写完（锁规格）、谁来判（门与拍板点）。

## 为什么需要这套东西

本项目已经付过三次学费，都不是"想得不够"，而是**产物缺位**：

1. **职责靠聊天记**——数据面 / 控制面 / 边缘层谁是唯一校验权威，起初散在对话里，直到票 #9 才落成四条不变量（`docs/research/control-plane-gateway-contract.md`）。
2. **原型当规格**——票 #3 一度想把可点击原型塞进交付物，结果是"规格冻结"和"原型还在改"两条流水线互相追尾；最后把它移交 `/prototype`（`docs/specs/console-authz-interaction-v1.md` §12）。
3. **待定项没票号**——地图 Not yet specified 里的雾，如果不在 PRD 里写成"待定 → 票 #N"，实现期就会被人用默认值悄悄填掉。

## 流水线总图

| 步 | 动作 | 产物 | 门 | 谁能判 |
|---|---|---|---|---|
| 0 | 取证与拍板 | wayfinder 票的 Decisions + `docs/research/*.md` | 无（HITL：只有人能裁决） | 人 |
| 1 | 写 PRD | `docs/prd/prd-<v>.md`（照 `prd-template.md`） | **G1 PRD 门** | AI 自查表 + 人签字 |
| 2 | 逐条压测 | PRD §7 填满 8 轴答案 + 缺口各开一张票 | G1 复检 | AI 列出缺口，人确认取舍 |
| 3 | 锁规格 | `docs/specs/*` + `specs/<app>/*` + `tests/contract/*` | **G2 规格门** | CI 零 diff + 人签字 |
| 4 | 开发 | PR + CI | **G3 实现门** | CI required checks |
| 5 | 验收 | E2E 执行记录（PRD §8 的每条断言） | **G4 验收门** | 人执行、人记录 |

门的详细检查项、通过条件、失败处置见 [verification-gates.md](verification-gates.md)。

## 文件索引

| 文件 | 用途 | 谁读 |
|---|---|---|
| [prd-template.md](prd-template.md) | PRD 骨架，复制后填空，每节带「合格判据」 | 写 PRD 的人 / AI |
| [boundary-stress-checklist.md](boundary-stress-checklist.md) | 8 轴边界压测清单，逐轴问到底；本项目已知答案带指针 | 写 PRD 与验收的人 |
| [spec-lock.md](spec-lock.md) | 锁什么、锁的 DoD、锁后允许与禁止的变更 | 规格阶段与实现阶段都读 |
| [verification-gates.md](verification-gates.md) | 四道门的检查项、判据、谁能判、不过怎么办 | 所有人 |
| [human-decision-points.md](human-decision-points.md) | 必须人定的决策清单 + 默认值（人不在时怎么办） | AI 开工前必读 |
| [pilot-run-issue-7.md](pilot-run-issue-7.md) | 拿子票 #7 实跑一遍的记录：门拦住了哪些缺项 | 想验证这套流程的人 |
| `../../.agents/skills/delivery-workflow/SKILL.md` | 同一个工作流的 skill 形态，AI 开工前加载 | AI |

## 与 wayfinder 的取舍（票 #8 明确要求写明）

- **wayfinder 管拍板前**：一张票只问一个问题、HITL 票（grilling / prototype）只能由人回答、结论回写地图 Decisions。
- **本工作流管拍板后**：从 PRD 到上线的产物与门。
- **冲突点**：wayfinder 规定「一次会话最多解决一张票（research 票除外）」，而本工作流要求「产物齐全才过关」。
- **取舍**：以产物为准，不以会话为准。
  - 一个子票允许跨多次会话推进，但**关闭它必须同时满足它对应阶段的门**（决策票 = G1 前的取证；规格票 = G2；实现票 = G3）。
  - 反过来，门通过**不要求**在同一会话内关票；门判的是仓库状态，不是聊天状态。
  - 理由：wayfinder 的"一票"约束是为了防上下文漂移，工作流的门是为了防产物缺位。两者的作用对象不同（会话 vs 仓库），把它们绑在一起会让"门过了但票没关"和"票关了但门没过"两种坏状态都变得无法表达。

## 不适用的场景

判据：**改动是否新增或修改对外契约、权限判定、数据模型**。

- 不适用：单文件 typo、注释、纯措辞调整、依赖补丁升级（无契约变化）。
- 适用：新增/改工具、字段、错误码、授权语义、存储结构、上游接入方式——哪怕只改一行。

## 迁移说明

本仓（`doli_cli`）当前是**设计基线仓**：地图与全部规格都落在这里。`mcp-hub` 仓建好后，`docs/` 与 `.agents/skills/delivery-workflow/` 整体平移；`specs/<app>/` 与 `tests/contract/` 在 mcp-hub 里才真正开始填（本仓只放模板与试跑记录）。
