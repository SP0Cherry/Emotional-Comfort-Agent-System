# Emotional Comfort Agent System

情感陪伴机器人项目的多人协作仓库。当前已交付的是**普通话情感识别模块**，它接入本地多任务 RoBERTa、Qwen、SenseVoice、emotion2vec 和面部表情辅助，同时保留文本规则、专用分类器和浏览器声学特征作为自动回退。

人格建模、回复策略和方言 TTS 仍由其他模块负责。当前方言接口只提供显式普通话 fallback，不包含方言 ASR 或方言情绪模型。

## 交付入口

| 文档 | 用途 |
| --- | --- |
| [情感识别接口与协作规约](docs/emotion-recognition-spec.md) | 当前 HTTP 端点、字段、枚举和兼容性规则 |
| [多人协作与跨模块集成契约](docs/team-integration-contract.md) | 模块边界、下游消费顺序、数据和分支规范 |
| [情感识别模块交付报告](docs/emotion-recognition-delivery-report.md) | 能力、指标、模型交接、限制和接手方式 |
| [模型权重交接](docs/model-handoff.md) | 文件清单、哈希、目录结构和加载检查 |
| [技术问答稿](docs/group-meeting-technical-qa.md) | 常见技术追问和回答口径 |
| [两周阶段报告](docs/two-week-group-meeting-report.md) | 完整实验、数据和错误分析 |
| [长期需求与规划](docs/emotion-recognition-future-spec.md) | 文本、语音、视觉、方言和个人基线的后续设想 |
| [组会答辩 PPT](outputs/情感识别模块_三周组会汇报_v3.pptx) | 10 页三周阶段汇报材料 |
| [文本评测回归摘要](docs/text-eval-regression-2026-11-23.md) | 2026-11-23 文本默认链路复跑结果与验收范围 |
| [会话级情绪摘要报告](docs/session-summary-report.md) | v0.7.1 摘要接口、聚合规则和演示场景 |
| [两周论文精读计划](docs/two-week-paper-reading.md) | BRIGHTER / LLM 对话情感 / 情绪支持策略精读与笔记模板 |
| [跨模块联调检查清单](docs/integration-checklist.md) | 策略消费顺序、情绪×策略对照与最小回归用例 |
| [第三方依赖与数据说明](THIRD_PARTY_NOTICES.md) | 模型、数据许可证和使用注意 |

## 当前模块结构

```mermaid
flowchart LR
    A["文本 / WAV / 声学摘要 / 表情帧"] --> B["Node 服务<br/>127.0.0.1:4173"]
    B --> C["多任务 RoBERTa<br/>默认文本主模型"]
    B --> D["规则与风险"]
    B --> E["本地 Python 服务<br/>127.0.0.1:5055"]
    E --> F["Qwen / 专用分类器<br/>文本回退"]
    E --> G["SenseVoice + emotion2vec<br/>语音"]
    E --> J["YuNet + EmotiEffLib<br/>人脸质量与表情辅助"]
    C --> H["质量受限融合"]
    D --> H
    F --> H
    G --> H
    J --> H
    H --> I["情绪分布 / 连续维度 / 趋势 / 风险"]
```

主要目录：

| 路径 | 内容 |
| --- | --- |
| `src/` | Node API、会话存储、融合规则、模型客户端 |
| `public/` | 本地演示页面 |
| `test/` | 自动测试 |
| `scripts/` | 训练、模型服务、数据构建和评测 |
| `evaluation/` | 留出集、测试集、manifest 和结果 |
| `docs/` | 接口、实验、限制和交接文档 |
| `outputs/` | 答辩 PPT 等小型最终交付物 |

模型、虚拟环境和数据集缓存位于 `.gitignore` 排除的本机目录，不通过普通 Git 提交交接。

## 运行

启动模型服务和网页：

```bash
npm run demo
```

打开 [http://127.0.0.1:4173](http://127.0.0.1:4173)。

如果终端提示检测到旧版模型服务，请先停止原来的 Python 模型服务，再重新运行
`npm run demo`。模型服务常驻进程不会自动热更新代码。

仅启动网页并依赖已有模型服务：

```bash
npm start
```

两个服务只监听本机回环地址，不在局域网开放。停止时按 `Ctrl+C`。

## 本地模型

| 模态 | 模型 | 用途 |
| --- | --- | --- |
| 文本主模型 | [Qwen2.5-1.5B-Instruct](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct) | 简中短对话语义情绪 |
| 本地微调模型 | `hfl/chinese-roberta-wwm-ext` + BRIGHTER | 五类主情绪、多标签与负面检测 |
| 文本回退 | [Johnson8187/Chinese-Emotion-Small](https://huggingface.co/Johnson8187/Chinese-Emotion-Small) | 八类中文语境情绪，MIT |
| 语音 | [FunAudioLLM/SenseVoiceSmall](https://huggingface.co/FunAudioLLM/SenseVoiceSmall) | 普通话 ASR、语言识别、语音情绪、音频事件 |
| 语音情绪 | [emotion2vec+base](https://huggingface.co/emotion2vec/emotion2vec_plus_base) | 九类专用语音情绪概率 |
| 表情辅助 | [EmotiEffLib](https://github.com/sb-ai-lab/EmotiEffLib) `enet_b0_8_best_vgaf` + YuNet | 可选摄像头、人脸质量门控和低权重表情证据 |

Qwen 和微调 RoBERTa 运行在 PyTorch MPS 上，SenseVoice、emotion2vec、EmotiEffLib 和 YuNet 运行在 CPU 上。模型和 Python 依赖都位于项目目录：

```text
.venv-text/       文本依赖
.venv-speech/     语音依赖与本地模型服务
.model-cache/     模型权重缓存
```

运行时会优先使用本地 Hugging Face 快照，网络瞬断不会影响已下载模型启动。

如需从空环境恢复，使用 `requirements-text.txt` 和 `requirements-speech.txt` 创建独立虚拟环境。安装或首次加载需要数分钟。

## 当前能力

- 六类情绪分布：高兴、平静、悲伤、焦虑、烦躁、中性；
- Qwen 简体中文语义分类，并保留专用文本分类器作为回退；
- 浏览器麦克风采集音量、音高变化、有效语音比例和停顿，不上传原始录音；
- 浏览器生成 16 kHz WAV，仅在本地发送给 SenseVoice；
- emotion2vec 九类语音情绪概率与 SenseVoice 转写/标签融合；
- 可选的面部表情辅助：用户主动开启摄像头后，每轮抽取最多三帧，视觉最多贡献约 24% 权重；
- 人脸过小、模糊、光线差、多人或角度过大时自动拒绝视觉结论；
- 效价、唤醒度、强度和置信度；
- 陪伴需求线索与文本判断依据；
- 独立风险检测：`none`、`watch`、`urgent`；
- 最近五轮情绪趋势、稳定性和低效价持续时间；
- 会话级摘要：主要情绪、平均连续维度、风险轮次和澄清轮次；
- 会话创建、查询、摘要和删除；
- 浏览器语音转写入口；是否可用取决于浏览器和麦克风权限；
- 响应式和深色模式界面。

## 测试

```bash
npm test
```

测试覆盖主要情绪、否定表达、低信息输入、风险检测、多轮趋势、API 生命周期和静态页面。

当前共 40 项测试，包含会话摘要、微调模型支配策略、`decision_mode` 模糊样本澄清、emotion2vec 和表情辅助适配器、方言 fallback、语音激活度估计、音频与视觉接口。

普通话行为回归集：

```bash
npm run evaluate
```

用于错误分析的普通话挑战集：

```bash
npm run evaluate:challenge
```

更重要的全新留出集：

```bash
npm run evaluate:holdout
```

外部公开数据评测：

```bash
npm run build:external
npm run evaluate:external
EXTERNAL_CORPUS=brighter-chinese npm run evaluate:external
```

外部数据说明见 [公开数据源记录](docs/external-data-sources.md)。评测结果分别写入 `docs/external-chinese-dialogue-results.md` 和 `docs/brighter-chinese-results.md`。

当前外部评测结果：

| 数据 | 测试量 | 规则 | Qwen | 融合 |
| --- | ---: | ---: | ---: | ---: |
| Chinese Multi-Emotion Dialogue | 650 | 33.7% | 59.4% | 59.8% |
| BRIGHTER Chinese | 1000 | 29.6% | 45.3% | 45.7% |

BRIGHTER 上多数类 Accuracy 为 40.8%，但其 Macro-F1 只有 11.6%；Qwen 的 Macro-F1 为 44.3%。专用文本分类器 Accuracy 为 44.4%，Macro-F1 为 38.0%。在 dev 集拟合校准后，Qwen 的 ECE 从 41.3% 降到 8.3%。

这些是当前最可信的泛化结果，但仍不是说话人隔离实验。完整置信区间、逐类指标和混淆矩阵见外部评测报告。

同一组 1000 条测试上的监督微调结果：

| 方法 | Accuracy | Macro-F1 | 校准后 ECE |
| --- | ---: | ---: | ---: |
| Qwen 少样本提示 | 45.3% | 44.3% | 8.3% |
| 组合训练 RoBERTa | 76.5% | 66.0% | 9.6% |

进一步使用 BRIGHTER 官方 train 与另一套含焦虑样本的 train 联合微调多任务中文 RoBERTa 后，在未参与训练和调参的 1449 条 BRIGHTER 官方 test 补充集上：

- Accuracy：80.2%
- Macro-F1：75.2%
- 负面检测 F1：90.3%，Recall 93.4%

另一套数据自己的独立 test split 上，Accuracy 91.8%、Macro-F1 91.5%，焦虑 F1 88.9%、召回 92.6%。该模型见过同源 train，所以这是同分布留出结果，不是跨数据集结果。

应用默认优先调用这个组合微调模型；普通情绪由模型主导，明确的“平静”规则保留，Qwen 与规则负责失败回退和独立风险检测。详细结果见 [微调模型报告](docs/finetuned-model-results.md)，权重交接见 [模型交接说明](docs/model-handoff.md)。

当前对照（2026-11-23 用默认微调 RoBERTa 复跑）：

| 语料 | 规则 | 微调模型 | 规则 + 微调 |
| --- | ---: | ---: | ---: |
| 36 条回归集 | 100% | 58.3% | 100% |
| 10 条全新留出集 | 40% | 70% | 70% |

回归集由规则主导防退化；留出集观察语义泛化。旧版 README 中留出集 90% 对应当时 Qwen 融合，**不是**当前默认微调结果。两者都不是正式说话人隔离评测。

## API 示例

```bash
curl http://127.0.0.1:4173/health

curl -X POST http://127.0.0.1:4173/api/v1/emotion/turns \
  -H 'Content-Type: application/json' \
  -d '{
    "session_id": "sess-demo",
    "text": "明天要答辩了，我一直睡不着，担心会搞砸。",
    "dialect": "mandarin"
  }'
```

同一会话产生多轮结果后，可读取最近五轮摘要：

```bash
curl http://127.0.0.1:4173/api/v1/emotion/sessions/sess-demo/summary
```

语音特征是可选的。浏览器在本地提取声学摘要后，将其附加到同一接口：

```json
{
  "session_id": "sess-demo",
  "text": "明天要答辩了，我一直睡不着。",
  "asr_confidence": 0.78,
  "speech_features": {
    "duration_ms": 3200,
    "speech_ratio": 0.72,
    "mean_db": -22,
    "variation_db": 11,
    "mean_pitch_hz": 218,
    "pitch_variation_hz": 54,
    "pause_count": 2,
    "clipping_ratio": 0
  }
}
```

浏览器录音时还会附带 `speech_audio_base64`（仅本地 WAV）；Node 服务只转发给回环地址上的模型服务。

面部表情是可选辅助模态。浏览器在用户主动开启摄像头后，将当前画面缩放到最大边 480 px，并附带最多三帧 JPEG：

```json
{
  "session_id": "sess-demo",
  "text": "明天要答辩了，我一直睡不着。",
  "vision_frames_base64": ["<base64-jpeg-1>", "<base64-jpeg-2>", "<base64-jpeg-3>"]
}
```

视觉不能单独调用情绪分析，也不会覆盖明确文本或语音结论。画面只发送到 `127.0.0.1:5055`，推理后丢弃，不保存原始帧或视频。

## 当前边界

当前实现不能用于医学判断，也尚未经过说话人隔离的正式精度评测。本版本只覆盖普通话。Qwen 单句热推理约 1.3～1.8 秒，因此当前只用它补足规则未覆盖的语义。面部表情分类表示可观察到的表情，不等同于用户真实内在情绪，也尚未在中文陪伴场景做目标域校准。它主要解决的问题是：

1. 固定模块接口；
2. 验证团队联调流程；
3. 提前展示情绪分布、趋势、风险和降级状态；
4. 为普通话文本模型和语音模型提供替换位置。

仅文本时结果标记为 `partial`；文本和可用语音结果同时存在时标记为 `ok`。收到方言代码时接口不会报错，而是返回：

```json
{
  "dialect": {
    "requested": "sichuan",
    "used": "mandarin",
    "supported": false,
    "mode": "fallback",
    "calibrated": false
  }
}
```

原始文本只进入当前进程内存。录音在浏览器内生成 WAV，并通过回环地址交给本机 SenseVoice；不上传外部服务，临时音频推理后删除。结构化会话在四小时无访问后自动过期。

## 本阶段验收范围

**验收**：普通话文本情绪分布、连续维度、多轮趋势、风险信号，以及稳定 HTTP 契约。

**视觉辅助**：可选摄像头表情证据已接入，但不作为情绪结论或医学判断；本阶段不验收表情精度和中文目标域校准。

**不验收**：语音情绪识别（SenseVoice / emotion2vec / 声学融合）、说话人隔离评测、方言原生 ASR 与方言情绪模型。相关接口可保留演示与回退，但不作为本阶段交付标准。

最近一次文本评测回归见 [文本评测回归摘要（2026-11-23）](docs/text-eval-regression-2026-11-23.md)。

## 下一阶段

1. 两周内完成 [前沿论文精读](docs/two-week-paper-reading.md)（BRIGHTER、LLM 对话情感、情绪支持策略）；
2. 与人格建模、回应策略模块按契约联调（优先于新采集语音数据）；
3. 用组内少量真实陪伴**文本**做错误分析（不做说话人隔离宣称）；
4. 文本链路稳定后，再决定是否恢复语音情绪与说话人隔离评测；
5. 普通话文本验收通过后，再增加真正的方言 ASR、模型和校准器。

若后续恢复语音采集，规范见 [普通话数据采集规范](docs/data-collection-protocol.md)。校验清单：

```bash
npm run validate:data -- data/emotion-samples.jsonl
```

详细需求和接口定义见 [情感识别模块需求与接口规约](docs/emotion-recognition-spec.md)，执行状态见 [工作清单](docs/worklist.md)。

阶段成果、测试方法和限制见 [MVP 阶段报告](docs/mvp-report.md)。

模型接入、许可和资源记录见 [本地模型集成说明](docs/model-integration.md)，通宵执行状态见 [执行状态](docs/overnight-status.md)。
