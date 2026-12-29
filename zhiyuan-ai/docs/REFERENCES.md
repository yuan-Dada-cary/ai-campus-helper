# 参考文献清单

本文件列出「知源智学」系统与课程设计报告所引用的 13 篇文献，格式沿用 GB/T 7714—2015 顺序编码制。

清单与网站内置数据（`js/data.js` 中的 `REFERENCES`）逐条一致，网站「AI 协作与测试 → 参考文献」页面展示的即本清单。

## 一、教材与专著

[1] Russell S J, Norvig P. Artificial Intelligence: A Modern Approach[M]. 4th ed. Pearson, 2021.

[2] Goodfellow I, Bengio Y, Courville A. Deep Learning[M]. MIT Press, 2016.

[3] Bishop C M. Pattern Recognition and Machine Learning[M]. Springer, 2006.

## 二、关键技术论文

[4] Vaswani A, Shazeer N, Parmar N, et al. Attention Is All You Need[C]//Advances in Neural Information Processing Systems 30 (NeurIPS). 2017: 5998-6008.

[5] Devlin J, Chang M W, Lee K, et al. BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding[C]//Proceedings of NAACL-HLT. 2019: 4171-4186.

[6] Brown T B, Mann B, Ryder N, et al. Language Models are Few-Shot Learners[C]//Advances in Neural Information Processing Systems 33. 2020: 1877-1901.

[7] Ouyang L, Wu J, Jiang X, et al. Training language models to follow instructions with human feedback[C]//Advances in Neural Information Processing Systems 35. 2022: 27730-27744.

[8] Lewis P, Perez E, Piktus A, et al. Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks[C]//Advances in Neural Information Processing Systems 33. 2020: 9459-9474.

[9] Wei J, Wang X, Schuurmans D, et al. Chain-of-Thought Prompting Elicits Reasoning in Large Language Models[C]//Advances in Neural Information Processing Systems 35. 2022: 24824-24837.

[10] Robertson S, Zaragoza H. The Probabilistic Relevance Framework: BM25 and Beyond[J]. Foundations and Trends in Information Retrieval, 2009, 3(4): 333-389.

## 三、研究报告、标准与政策文件

[11] Bommasani R, Hudson D A, Adeli E, et al. On the Opportunities and Risks of Foundation Models[R]. arXiv:2108.07258, 2021.

[12] National Institute of Standards and Technology. Artificial Intelligence Risk Management Framework (AI RMF 1.0)[S]. NIST AI 100-1, 2023.

[13] 国家互联网信息办公室, 国家发展和改革委员会, 教育部, 等. 生成式人工智能服务管理暂行办法[Z]. 2023-07-13 公布, 2023-08-15 施行.

## 四、文献与系统模块的对应关系

| 文献 | 支撑的知识模块 | 对应实现 |
|---|---|---|
| [1] | AI 基础与历史（概念、学派、搜索） | basics 讲义 2 篇、A* 最优性判断题 |
| [2][3] | 机器学习基础、深度学习 | ml / dl 讲义，过拟合与正则化题、交叉验证题 |
| [4] | 注意力机制与 Transformer | dl 讲义「自注意力 Q/K/V」、对应简答题要点评分 |
| [5][6] | 预训练语言模型与大模型能力边界 | nlp / llm 讲义，预训练—SFT—RLHF 题 |
| [7] | 对齐与人类反馈 | llm 讲义「对齐」章节 |
| [8] | 检索增强生成（RAG） | 溯源问答链路：BM25 检索 → 证据拼接 → 引用编号 |
| [9] | 链式提示与分步推理 | 问答页「启发式引导」模式的分步提示设计 |
| [10] | BM25 概率相关框架 | `js/engine.js` 的 BM25 评分与 IDF 实现 |
| [11][12] | 基础模型风险与 AI 风险管理 | ethics 讲义、AI 使用声明页的伦理条目 |
| [13] | 生成式人工智能合规要求 | ethics 讲义、资料上传与 API Key 隐私提示 |

## 五、引用说明

1. 清单共 13 篇，满足课程设计「参考文献不少于 10 篇」的要求。
2. 序号与正文引用顺序一致；在报告中引用时按 GB/T 7714—2015 标注为 `[1]` 形式。
3. 网站内置的知识库讲义为依据上列文献与课程教学大纲整理的二次材料，不是文献原文，引用时以原文献为准。
