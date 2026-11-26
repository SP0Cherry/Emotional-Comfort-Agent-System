# 文本评测回归摘要（2026-11-23）

本轮目标：复现当前**文本默认链路**数字，并明确本阶段验收范围为普通话文本情感识别；语音情绪未纳入验收。

## 自动化测试

- `npm test`：29/29 通过

## 小语料（实时微调模型推理）

| 语料 | 规则 Acc | 微调 Acc | 规则+微调 Acc |
| --- | ---: | ---: | ---: |
| mandarin-regression (36) | 100.0% | 58.3% | 100.0% |
| mandarin-challenge (7) | 100.0% | 57.1% | 100.0% |
| mandarin-holdout (10) | 40.0% | 70.0% | 70.0% |

说明：`mandarin-holdout` 当前默认微调融合为 **70%**，低于 README 中旧版 Qwen 融合 90% 的表述；回归集仍为规则主导 100%。

## 外部文本集（检查点重算，Macro-F1 仅统计 support>0 类）

| 数据 | 方法 | Accuracy | Macro-F1 |
| --- | --- | ---: | ---: |
| BRIGHTER 1000 | 规则 | 29.6% | 24.3% |
| BRIGHTER 1000 | Qwen | 45.3% | 44.3% |
| BRIGHTER 1000 | 规则+Qwen | 45.7% | 44.1% |
| BRIGHTER 1000 | 微调 RoBERTa | 76.5% | 66.0% |
| BRIGHTER 1000 | 规则+微调 | 74.3% | 66.4% |
| External Dialogue 650 | 规则 | 33.7% | 30.3% |
| External Dialogue 650 | Qwen | 59.4% | 61.0% |
| External Dialogue 650 | 规则+Qwen | 59.8% | 61.7% |
| External Dialogue 650 | 微调 RoBERTa | 63.7% | 59.5% |
| External Dialogue 650 | 规则+微调 | 64.9% | 62.1% |

与 README 对齐核对：BRIGHTER 上规则 29.6%、Qwen 45.3%、融合 45.7%、组合微调 76.5%/Macro-F1 66.0% —— **已复现**。

## 密封测试（训练产物）

- Accuracy：80.2%
- Macro-F1：75.2%
- 负面检测 F1：90.3%（Recall 93.4%）
- 从 `sealed-predictions.jsonl` 重算 Accuracy：80.2%

## 本阶段范围

1. **验收**：普通话文本情绪、风险、趋势、接口契约
2. **不验收**：语音情绪识别、说话人隔离评测、方言原生识别
3. **下一步优先**：跨模块联调（人格 / 回复策略），而非采集说话人语音

原始 JSON：`outputs/text-eval-regression-summary.json`
