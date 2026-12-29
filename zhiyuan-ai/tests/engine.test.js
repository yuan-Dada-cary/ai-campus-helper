const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../js/engine.js');
const D = require('../js/data.js');

const allDocs = D.DOCUMENTS.map(d => ({ ...d, enabled: true }));
const chunks = E.chunkDocuments(allDocs);
const index = E.createSearchIndex(chunks);

// 1. 与网页端一致的 20 项验收断言，在 Node 中逐条独立执行
const acceptance = E.runAcceptanceTests([]);
for (const item of acceptance.tests) {
  test(`${item.id} [${item.group}] ${item.name}`, () => {
    assert.equal(item.passed, true, item.detail);
  });
}

// 2. 补充深度测试
test('拒答边界：10 个非课程生活/娱乐问题全部拒答且 citations 为空', () => {
  const negatives = [
    '红烧肉怎么做才好吃，放多少冰糖？', '今天天气适合去爬山吗？', '给我推荐一部搞笑电影',
    '某明星昨晚演唱会在哪里举办？', '双十一笔记本电脑怎么凑单最省钱', '王者荣耀哪个英雄上分快',
    '怎么给猫咪剪指甲？', '北京到上海高铁票多少钱', '帮我写一封情书给女朋友', '世界杯决赛比分是多少'
  ];
  const wrong = negatives.filter(q => E.retrieveAnswer(q, index).grounded);
  assert.deepEqual(wrong, [], '以下越界问题被误判为可回答：' + wrong.join(' | '));
});

test('知识覆盖：每大类至少 3 个不同问法能命中对应模块', () => {
  const probes = [
    ['basics', '图灵测试是什么'], ['basics', '专家系统为什么衰落'], ['basics', 'A*搜索的可采纳性'],
    ['ml', 'L1和L2正则的区别'], ['ml', '交叉验证要注意什么'], ['ml', '无监督学习有哪些任务'],
    ['dl', '反向传播和链式法则'], ['dl', 'CNN为什么能提取局部特征'], ['dl', 'LSTM门控机制'],
    ['nlp', 'TF-IDF怎么计算权重'], ['nlp', 'Word2Vec词向量的作用'], ['nlp', '命名实体识别是做什么的'],
    ['cv', '什么是实例分割'], ['cv', 'IoU交并比含义'], ['cv', '迁移学习怎么微调'],
    ['llm', 'RLHF和DPO的区别'], ['llm', 'Token是什么'], ['llm', '少样本提示有什么技巧'],
    ['ethics', '差分隐私保护什么'], ['ethics', '为什么模型准确率高也可能不公平'], ['ethics', 'AI使用声明写什么'],
    ['eval', 'ROC曲线和AUC'], ['eval', '推荐系统冷启动怎么解决'], ['eval', '智能客服如何转人工与降级']
  ];
  const misses = [];
  for (const [cat, q] of probes) {
    const r = E.retrieveAnswer(q, index);
    if (!r.grounded || !r.citations.some(c => c.category === cat)) misses.push(`${q} -> ${r.citations[0]?.category || '拒答'}`);
  }
  assert.deepEqual(misses, [], '未覆盖问题：' + misses.join(' | '));
});

test('自定义文档：上传后可以被检索到且带自定义标识', () => {
  const customDoc = [{ id: 'u-course-1', title: '周老师第 11 周补充讲义', category: 'cv', source: '课堂补充', tags: ['知识蒸馏', '教师模型'], custom: true, enabled: true, content: '知识蒸馏（Knowledge Distillation）使用大型教师模型的软标签概率分布来训练较小的学生模型，使学生模型在保持较小参数量的同时尽量继承教师模型的泛化能力。温度参数 T 可以软化 softmax 输出。' }];
  const localIndex = E.createSearchIndex(E.chunkDocuments([...allDocs, ...customDoc]));
  const r = E.retrieveAnswer('知识蒸馏中教师模型软标签是什么', localIndex);
  assert.equal(r.grounded, true);
  assert.ok(r.citations.some(c => c.docId === 'u-course-1'));
});

test('文档编号与答案引用编号一致', () => {
  const r = E.retrieveAnswer('什么是过拟合，怎么缓解？', index);
  assert.ok(r.grounded);
  assert.deepEqual(r.citations.map(c => c.refNumber), [1, 2, 3, 4].slice(0, r.citations.length));
});
