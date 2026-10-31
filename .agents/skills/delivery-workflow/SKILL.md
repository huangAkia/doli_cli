---
name: delivery-workflow
description: 本项目的交付流水线——需求→PRD→逐条压测→锁规格→开发→验收，四道验证门与人工拍板点。写 PRD、开写规格、准备提交 PR、或宣布里程碑完成之前加载。
---

# 交付工作流（delivery-workflow）

**触发**：要写 PRD / 要开写规格 / 要提 PR / 要宣布里程碑完成；或用户说"按流程走""过一遍门""锁规格"。

## 开工前必须读

| 场景 | 必读 |
|---|---|
| 写 PRD | `docs/workflow/prd-template.md`（照节填空，每节看合格判据） |
| 填边界 | `docs/workflow/boundary-stress-checklist.md`（8 轴，逐条给答案或票号） |
| 判门 | `docs/workflow/verification-gates.md`（G1–G4 检查项） |
| 要人拍板 | `docs/workflow/human-decision-points.md`（10 类，AI 不得代签） |
| 锁规格 / 改契约 | `docs/workflow/spec-lock.md`（锁什么、锁后能改什么） |

## 五步

1. **取证**：决策性问题走 wayfinder 票；事实性问题派 research。产物落 `docs/research/`，只记路径 + 一句话结论。
2. **PRD**：复制模板 → 逐节填 → 自查 G1 十项 → 请人签字（票评论 `gate: G1 passed by <人> @ <日期>`）。
3. **压测**：8 轴逐条问；答案给指针，未定当场开票。**"待定"两个字单独出现 = G1 不通过。**
4. **锁规格**：五份产物进同一 PR → 零漂移检查 → 人签字 `gate: G2 locked by <人> @ <日期>`。
5. **开发与验收**：PR 过 G3 required checks；里程碑收尾跑 G4 并把执行记录写到 `docs/acceptance/`。

## 硬规则

- 无票不开工（typo 除外）；不跳门（G1 未过不写规格，G2 未过不写实现）。
- 锁后改工具名 / 必填性 / 错误码语义 / 权限判定层 → 必须**变更票 + 版本 bump + 宽限期**。
- 每条待定项必须有票号 + 责任人 + deadline。
- 人工拍板点（授权语义、破坏性操作、对外契约、预算、合规、新依赖、例外放行、关 HITL 票、宣布完成、线上回滚）由人签字，AI 只给选项与推荐。
- 人不在场时按 `human-decision-points.md` 的默认值推进，并在产物里标 `provisional`。

## 与 wayfinder 的取舍

wayfinder 管"拍板前"（一票一问题、HITL 人答），本工作流管"拍板后"（产物与门）。冲突时以**产物为准**：子票可跨会话推进，但关闭它必须满足对应阶段的门的检查项；门通过不要求同会话关票。

## 完成判据

- PRD：G1 十项全绿且有 `gate: G1 passed` 评论。
- 规格：五件产物齐全、零漂移、`pytest tests/contract` 有结果、有 `gate: G2 locked` 评论。
- 实现：required checks 全绿，PR 写明"契约未变"或"契约变更见 ADR-xxx"。
- 验收：每条 PRD §8 断言都有执行记录（命令 + 实际输出 + 判定），存 `docs/acceptance/`。

## 反例（照做会返工）

- 把可点击原型当规格交付（规格与原型互相追尾）。
- 规格里写"参照某某文档"（文档一改，规格失效）。
- 验收写"正常返回"（不可二值判定，等于没写）。
- 手写契约文件（真源与契约漂移，CI 抓不到）。
- 把 `provisional` 默认值当已确认结论写进结论。
