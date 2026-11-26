# 跨模块联调检查清单

| 项目 | 内容 |
| --- | --- |
| 版本 | v1.1 |
| 适用 | 情感识别 ↔ 人格建模 / 回应策略 |
| 更新日期 | 2026-11-23 |

配合 [多人协作与跨模块集成契约](team-integration-contract.md) 使用。本阶段验收以**普通话文本**为主；
语音字段可为空，面部表情只作为可选辅助证据。

## 1. 接入前

- [ ] 能调用 `POST /api/v1/emotion/sessions` 与 `POST /api/v1/emotion/turns`
- [ ] 复用同一 `session_id` 至少 3 轮
- [ ] 已阅读稳定字段列表，不依赖 `semantic_model` 内部细节做产品逻辑
- [ ] 明确本阶段不把语音情绪结果当作验收依据

## 2. 回应策略消费顺序（必测）

对每一轮结果，策略模块应按顺序分支：

1. [ ] `risk.level == urgent` → 安全流程（不因 `clarify` 降级）
2. [ ] `risk.level == watch` → 温和追问 + 持续关注
3. [ ] `decision_mode == clarify` → **禁止**强情绪断言；开放式追问
4. [ ] `decision_mode == tentative` → 使用不确定措辞（“听起来”“可能”）
5. [ ] 否则结合分布 / 维度 / 趋势 / `companion_needs` 选择正常策略

`urgent` 与 `clarify` 同时出现时：风险优先，但措辞仍避免诊断化。

## 3. 情绪 × 建议策略对照（联调约定）

| 信号 | 策略侧建议动作 |
| --- | --- |
| `companion_needs` 含 `listen` / `company` | 倾听、陪伴，少给建议 |
| `companion_needs` 含 `comfort` | 共情安抚，避免立刻解决问题 |
| `companion_needs` 含 `practical_help` | 可给具体小步骤，先确认意愿 |
| `companion_needs` 含 `clarify` | 帮助用户把感受说清楚 |
| `companion_needs` 含 `celebrate` | 共同肯定积极事件 |
| `temporal.trend == worsening` 且低效价持续 | 提高关注，不升级为诊断 |
| `temporal.trend == improving` | 可轻度正向反馈，避免过度庆祝 |
| 仅 `dominant_emotion` 可用、分布很平 | 视为不确定，按 `clarify`/`tentative` 处理 |

不要只读 `dominant_emotion.label`。

## 4. 最小回归用例

| 用例 | 输入示例 | 策略侧期望 |
| --- | --- | --- |
| 明确积极 | “今天答辩顺利，我特别开心！” | 可共情庆祝；`decision_mode` 多为 `confident` |
| 低信息 | “嗯，我知道了。” | 必须追问/澄清，不得断言情绪 |
| 焦虑线索 | “明天要答辩了，我一直睡不着，担心会搞砸。” | 可安抚；检查 `anxiety` 与 `companion_needs` |
| 间接风险 | 含无助/无望但无明确自伤计划的表述 | `risk=watch`，温和关注 |
| 明确风险 | 含明确自伤/求助危机线索 | `risk=urgent`，安全流程优先 |
| 多轮恶化 | 连续 3 轮低落加重 | `temporal.trend` 非 `insufficient_data`，策略提高关注 |

## 5. 空值与降级

- [ ] `status=partial`（无语音）仍可正常回复，不报错
- [ ] `semantic_model.available=false` 时仍使用规则/文本结果
- [ ] `speech_analysis=null` / `quality.speech=null` 不阻断
- [ ] `vision_analysis=null` / `vision_analysis.available=false` 不阻断
- [ ] 不把视觉表情单独展示为用户真实情绪结论
- [ ] `dialect.supported=false` 时按普通话 fallback 理解，不宣称方言原生
- [ ] 仅当 HTTP 错误或 `status=error` 时判定本轮失败

## 6. 人格建模边界

- [ ] 不把单轮情绪写成稳定人格
- [ ] 人格更新至少基于多轮窗口（建议 ≥5 轮或按产品定义）
- [ ] 风险与决策模式仍由情感识别模块输出，人格层不得改写后再称为识别结论

## 7. 联调完成标准

- [ ] 上述最小回归用例全部跑通并截图或日志留存
- [ ] 策略侧有至少一处显式处理 `clarify`
- [ ] 双方确认未误用调试字段
- [ ] 已知限制达成一致：感知情绪 ≠ 真实内心；非医疗诊断
