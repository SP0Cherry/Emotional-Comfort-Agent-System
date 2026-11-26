# 两周前沿论文精读计划

| 项目 | 内容 |
| --- | --- |
| 周期 | 约两周（建议 2026-11-24 起） |
| 目标 | 补齐文本情感识别与下游陪伴策略的前沿语境，服务组会讨论与联调设计 |
| 范围 | 本阶段仍以**文本情绪**为主；语音论文不作为必读 |
| 产出 | 每篇一份精读笔记（模板见文末）；两周结束交一份 1 页对照表 |

## 选文原则

1. 和当前模块直接相关：你们已用 BRIGHTER、有 Qwen/微调双路径、有风险与决策字段。
2. 能指导下一步：多轮对话情绪、LLM 情感识别边界、情绪如何驱动陪伴策略。
3. 篇幅可控：两周精读 **3 篇必读**，第 4 篇为选读。

## 必读清单

### P1. BRIGHTER（数据与评测根基）

- 标题：BRIGHTER: BRIdging the Gap in Human-Annotated Textual Emotion Recognition Datasets for 28 Languages
- 会议：ACL 2025
- 链接：https://aclanthology.org/2025.acl-long.436/
- 建议配对略读：SemEval-2025 Task 11 overview
  https://aclanthology.org/2025.semeval-1.327/
- 为什么读：你们密封测试和微调都建立在 BRIGHTER 中文子集上；需要搞清标注定义（perceived emotion）、强度标签、多标签设定、以及官方指标（Macro-F1 / Pearson）。
- 精读重点：
  1. “感知情绪”与说话人真实情绪的区别；
  2. 中文子集来源、标注流程与噪声；
  3. Track A / B 任务差异，和你们六类映射是否合理；
  4. LLM zero-shot 与微调结果差距对你们 Qwen 回退路径的启示。
- 对照本仓库：`docs/brighter-chinese-results.md`、`docs/finetuned-model-results.md`

### P2. Affect Recognition in Conversations Using LLMs（LLM 能力边界）

- 标题：Affect Recognition in Conversations Using Large Language Models
- 会议：SIGDIAL 2024
- 链接：https://aclanthology.org/2024.sigdial-1.23/
- 为什么读：系统比较 LLM 在对话情感上的 zero-shot / few-shot / 微调表现，并讨论 ASR 错误影响；可直接对照你们“规则 + 微调主模型 + Qwen 回退”的设计。
- 精读重点：
  1. 不同设定下准确率天花板与失败模式；
  2. 开放域闲聊 vs 任务型 / 临床访谈的差异；
  3. 提示词与上下文窗口怎么影响情绪判断；
  4. 哪些结论支持“小模型微调优于临时提示 LLM”。
- 对照本仓库：`docs/text-eval-regression-2026-11-23.md`、`src/emotion-engine.js` 融合策略

### P3. IntentionESC 或 ESCoT（二选一精读，另一篇略读）

推荐主读 **IntentionESC**（更新、更贴近“情绪 → 意图 → 策略”联调）：

- 标题：IntentionESC: An Intention-Centered Framework for Enhancing Emotional Support in Dialogue Systems
- 会议：ACL 2025 Findings
- 链接：https://aclanthology.org/2025.findings-acl.1358.pdf
- 备选：ESCoT: Towards Interpretable Emotional Support Dialogue Systems（ACL 2024）
  https://aclanthology.org/2024.acl-long.723.pdf
- 为什么读：情感识别模块的下游是回应策略；这两篇把情绪识别、可解释推理和支持策略串起来，能帮你们定义联调时该输出哪些字段、何时用 `clarify` / `watch`。
- 精读重点：
  1. 情绪状态需要哪些侧面（刺激、评价、意图），哪些适合放进我们的 API；
  2. 策略选择如何依赖情绪，而不是只看离散标签；
  3. 可解释链（CoT）哪些步骤可工程化，哪些只适合演示；
  4. 对风险/安全边界是否有明确处理，缺什么要我们自己补。
- 对照本仓库：`docs/team-integration-contract.md` 中的 `risk`、`decision_mode`、`companion_needs`

## 选读（有余力再读）

### P4. DialoguePFM（多轮对话 ERC + 中文）

- 标题：DialoguePFM: Prompt-based Fusion Model for Emotion Recognition in Conversation
- 出处：ACM TALLIP, 2025
- 链接：https://dl.acm.org/doi/10.1145/3714410
- 价值：说话人感知注意力 + 中文 CPED；若以后要从单轮扩到真正多轮上下文模型，这篇是方法参考。
- 当前优先级低于 P1–P3，因为本阶段默认仍是轮次级识别 + 会话趋势，不是完整 ERC 重训。

## 两周时间表（建议）

| 时间 | 任务 |
| --- | --- |
| 第 1 周前半 | 精读 P1 BRIGHTER；对照密封测试与标签映射写笔记 |
| 第 1 周后半 | 精读 P2 SIGDIAL LLM affect；列出对我们融合策略的 3 条改动建议（可先不实现） |
| 第 2 周前半 | 精读 P3 IntentionESC（略读 ESCoT）；画“情绪字段 → 策略”对照图 |
| 第 2 周后半 | 汇总 1 页对照表；组会分享 8–10 分钟；可选开读 P4 |

可与联调并行：论文阅读不阻塞端到端 demo，但联调字段讨论应引用 P3 笔记。

## 精读笔记模板（每篇一份）

保存到 `docs/paper-notes/`，文件名示例：`2026-11-brighter.md`。

```markdown
# 论文笔记：<短标题>

- 文献：作者，会议/期刊，年份
- 链接：
- 阅读日期：
- 与本项目关系：高 / 中 / 低

## 问题与贡献（5 行内）

## 方法要点

## 关键与局限

## 对我们的启示（至少 3 条，尽量可执行）

1.
2.
3.

## 是否建议改代码 / 接口

- [ ] 否，仅认知更新
- [ ] 是：建议改 ____（需另开任务）
```

## 两周结束验收

- [ ] 3 篇必读笔记齐全
- [ ] 1 页对照表：论文结论 vs 当前模块能力 vs 下两周可做/不可做
- [ ] 组会能讲清：为什么文本微调优先于再堆 LLM 提示；情绪输出如何服务策略模块
- [ ] （可选）P4 笔记或半页摘要

## 不纳入本两周

- 语音情绪 / emotion2vec 专文（语音验收已后置）
- 大规模复现论文实验（精读以理解与设计输入为主）
