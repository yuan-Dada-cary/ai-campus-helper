/*
 * 检索效果基准评估：24 个带标注领域问题 + 10 个越界负样本
 * 运行：node tests/evaluation.js
 */
const fs = require('node:fs');
const path = require('node:path');
const D = require('../js/data.js');
const E = require('../js/engine.js');

const dataset = [
  ['basics', '人工智能和图灵测试是什么关系？'], ['basics', '符号主义和连接主义有什么区别'], ['basics', 'A* 算法为什么能最优'],
  ['ml', '模型背下了训练题但新题不会做怎么办'], ['ml', 'L1 正则和 L2 正则有什么不同'], ['ml', '交叉验证时怎样避免数据泄漏'],
  ['dl', '反向传播为什么是链式法则'], ['dl', '为什么多层网络不能只用线性激活'], ['dl', '自注意力 Q K V 的公式与含义'],
  ['nlp', 'TF-IDF 如何降低常见词的权重'], ['nlp', 'One-Hot 为什么无法表达语义相似'], ['nlp', 'BLEU 与 ROUGE 指标有什么局限'],
  ['cv', '目标检测和语义分割有什么不同'], ['cv', 'NMS 非极大值抑制解决什么问题'], ['cv', 'IoU 和 mAP 是怎么评价的'],
  ['llm', '预训练、SFT 和 RLHF 三个阶段做什么'], ['llm', '大模型幻觉怎么通过 RAG 减少'], ['llm', '温度参数对生成随机性有什么影响'],
  ['ethics', '历史数据里的性别歧视会导致算法偏见吗'], ['ethics', '个人身份证号能直接发给公网模型吗'], ['ethics', '课程设计 AI 使用声明写哪些内容'],
  ['eval', '为什么癌症筛查更重视召回率'], ['eval', '不平衡数据只看准确率有什么问题'], ['eval', '推荐系统冷启动分哪几类']
];
const negatives = [
  '红烧肉怎么做才好吃', '今晚电影院放什么电影', '世界杯比分多少', '王者荣耀用什么英雄上分', '怎么给猫咪洗澡',
  '北京到上海高铁票价', '双十一怎么凑单最划算', '帮我写一首情诗', '周末去哪爬山', '昨天明星演唱会门票'
];

const index = E.createSearchIndex(E.chunkDocuments(D.DOCUMENTS));
let top1Hit = 0, top3Hit = 0, groundedOk = 0, latSum = 0;
const detail = [];
for (const [cat, q] of dataset) {
  const t0 = performance.now();
  const r = E.retrieveAnswer(q, index);
  latSum += performance.now() - t0;
  const cats = r.citations.map(c => c.category);
  const t1 = cats[0] === cat;
  const t3 = cats.slice(0, 3).includes(cat);
  if (t1) top1Hit++;
  if (t3) top3Hit++;
  if (r.grounded) groundedOk++;
  detail.push({ query: q, expected: cat, top1Category: cats[0] || null, top1Hit: t1, top3Hit: t3, grounded: r.grounded });
}
let refused = 0;
for (const q of negatives) if (!E.retrieveAnswer(q, index).grounded) refused++;

const report = {
  generatedAt: new Date().toISOString(),
  positiveSamples: dataset.length,
  negativeSamples: negatives.length,
  categoryTop1Accuracy: +(top1Hit / dataset.length * 100).toFixed(1),
  categoryTop3Recall: +(top3Hit / dataset.length * 100).toFixed(1),
  answerableCoverage: +(groundedOk / dataset.length * 100).toFixed(1),
  outOfScopeRefusalRate: +(refused / negatives.length * 100).toFixed(1),
  avgRetrievalToAnswerMs: +(latSum / dataset.length).toFixed(2),
  top1Hits: top1Hit, top3Hits: top3Hit, groundedCount: groundedOk, refusedNegatives: refused,
  details: detail
};
console.log(JSON.stringify(report, null, 2));
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'EVALUATION.json'), JSON.stringify(report, null, 2), 'utf8');
