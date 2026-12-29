/*
 * 知源智学 · 本地智能引擎（零外部依赖、UMD 模块）
 * 包含：中文混合分词、同义词查询扩展、BM25 检索与溯源生成、抽取式摘要、智能组卷、简答评分、自动化测试。
 * 同时兼容浏览器 window.ZYEngine 与 Node.js require()，便于编写可复现的自动化测试。
 */
(function (root) {
  const DATA = typeof module !== 'undefined' && module.exports ? require('./data.js') : root.ZY_DATA;

  const STOP_CHARS = new Set('的了是呢吗吧啊呀嘛么在和与及或就都很还也又而更最被把让将向从往对于为于到上中下里内之其这那哪个些什么怎么怎样如何为什么请问一下请帮我想知道介绍解释说明说说讲讲可以能否是否进行相关哪些哪些有关意思原因方法区别'.split(''));
  const STOP_WORDS = new Set(['的', '了', '是', '在', '和', '与', '或', '就', '都', '很', '有', '个', '这', '那', '怎么', '如何', '什么', '为什么', '一下', '请', '请问', '介绍', '解释', '一下', '可以', '哪些', '区别', '方法', '一下', '我们', '一个', '什么', '是否', '呢']);

  const CORE_VOCAB = [
    '人工智能', '强人工智能', '弱人工智能', '图灵测试', '模仿游戏', '达特茅斯', '三次浪潮', '符号主义', '连接主义', '行为主义',
    '专家系统', '知识库', '推理机', '正向链', '反向链', '知识图谱', '知识表示', '启发式搜索', '广度优先', '深度优先', 'a*算法',
    '监督学习', '无监督学习', '强化学习', '分类', '回归', '聚类', '降维', '线性回归', '逻辑回归', '决策树', '支持向量机', 'k近邻',
    '训练集', '验证集', '测试集', '交叉验证', '数据泄漏', '数据增强', '过拟合', '欠拟合', '泛化', '偏差', '方差', '正则化', '早停',
    '神经网络', '神经元', '激活函数', 'relu', 'gelu', 'sigmoid', '梯度消失', '梯度爆炸', '反向传播', '链式法则', '梯度下降', '学习率',
    '损失函数', '交叉熵', '优化器', 'adam', 'dropout', '卷积', 'cnn', '池化', '感受野', 'rnn', 'lstm', '残差连接', '批归一化',
    'transformer', '自注意力', '注意力机制', '多头注意力', '位置编码', '前馈网络', 'query', 'key', 'value', 'qkv',
    '大模型', '生成式人工智能', 'aigc', '扩散模型', '生成对抗网络', '模式崩溃', '知识蒸馏', '教师模型', '软标签', 'lora',
    '自然语言处理', '分词', '词性标注', '命名实体识别', '关系抽取', '情感分析', '机器翻译', '自动摘要', '文本摘要', '问答', 'one-hot',
    'tf-idf', '词向量', '词嵌入', 'embedding', '分布式语义', '余弦相似度', '子词', 'bpe', 'bert', 'bleu', 'rouge', 'bertscore',
    '计算机视觉', '图像分类', '目标检测', '语义分割', '实例分割', '全景分割', '边界框', 'iou', 'mAP'.toLowerCase(), 'ap', 'nms', '迁移学习',
    '骨干网络', '域偏移', '光学字符识别', 'ocr', '人脸识别', '姿态估计', '大语言模型', 'llm', 'token', '自回归', '预训练', '基础模型',
    '微调', 'sft', '指令微调', 'rlhf', 'dpo', 'ppo', '偏好对齐', '奖励模型', '缩放定律', '上下文窗口', '提示词', 'prompt', '提示工程',
    '零样本', '少样本', '思维链', 'cot', 'temperature', 'top-p', '温度', '幻觉', 'rag', '检索增强生成', '向量数据库', '向量检索',
    'bm25', '混合检索', '重排', 'rerank', '切块', '引用溯源', '忠实度', '拒答', '算法偏见', '数据偏见', '公平性', '可解释性', '数据隐私',
    '个人信息', '去标识化', '差分隐私', '联邦学习', '深度伪造', '水印', '模型卡', '红队测试', '学术诚信', 'ai使用声明', '人机协作',
    '准确率', '精确率', '召回率', 'f1', '混淆矩阵', '真正例', '假正例', '假反例', '真反例', 'precision', 'recall', 'roc', 'auc', 'pr-auc',
    'mae', 'rmse', '置信区间', '智能客服', '推荐系统', '协同过滤', '冷启动', '候选召回', '精排', 'a/b测试', '灰度发布', '响应延迟',
    '吞吐', '降级', '转人工', 'csat', 'xss', '数据清洗', '本地存储', 'bm25', '检索', '生成', '模型', '参数', '特征', '标签'
  ];

  const LONG_VOCAB = Array.from(new Set([...CORE_VOCAB.map(v => v.toLowerCase()), ...Object.values(DATA.SYNONYMS).flat().map(v => v.toLowerCase())]))
    .filter(v => v.length >= 2)
    .sort((a, b) => b.length - a.length);

  const KEYWORD_SYNONYMS = {
    '训练': ['训练', '拟合训练'], '测试': ['测试', '验证集', '未见', '新样本'], '泛化': ['泛化', '推广'], '噪声': ['噪声', '偶然', '细节'],
    '正则': ['正则', 'l1', 'l2', 'l1/l2'], '数据': ['数据', '样本', '训练集'], '增强': ['增强', '扩充', '更多数据'],
    '符号': ['符号'], '逻辑': ['逻辑'], '规则': ['规则', '知识规则'], '推理': ['推理'], '神经网络': ['神经网络', '连接主义', '连接权重'], '模型': ['模型'],
    '幻觉': ['幻觉'], '事实': ['事实', '准确', '真实'], '检索': ['检索', 'rag', '召回'], '知识库': ['知识库', '外部资料', '文档库', '资料'],
    '证据': ['证据', '上下文', '片段', '依据', '参考资料'], '引用': ['引用', '出处', '来源', '溯源'],
    '人工': ['人工', '人审', '转人'], '规则': ['规则', '接口', '业务系统'], '安全': ['安全', '过滤', '审核', '脱敏', '敏感'],
    '置信度': ['置信度', '低置信', '阈值'], '降级': ['降级', '兜底', '备用', 'faq']
  };

  function escapeHTML(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function renderInline(text) {
    return escapeHTML(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`(.+?)`/g, '<code>$1</code>');
  }

  function normalizeText(text) {
    return String(text || '').toLowerCase()
      .replace(/[a-z]+\s+[a-z]+/g, m => m) // 保持英文短语空格供词匹配
      .replace(/[，。！？；：、“”‘’（）()\[\]《》【】—…·~～@#￥%&*+=|\\\/?<>]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }

  function tokenize(text, options = {}) {
    const expand = options.expand !== false;
    const raw = String(text || '');
    const lower = raw.toLowerCase();
    const tokens = [];
    const expanded = new Set();
    const seenVocab = new Set();

    // 特殊算法记号（如 A*）保留为原子词，避免正则只抓到单字母 a 后被过滤
    if (/a\s*\*/i.test(raw)) { tokens.push('a*'); seenVocab.add('a*'); }

    // 1. 英文与数字词（保留 c++、tf-idf 等内部符号）
    const latinMatches = lower.match(/[a-z][a-z0-9+#.-]*/g) || [];
    latinMatches.forEach(w => {
      if (!STOP_WORDS.has(w) && w.length >= 2) tokens.push(w);
    });

    // 2. 领域词表优先匹配
    LONG_VOCAB.forEach(term => {
      if (lower.includes(term) && !seenVocab.has(term)) {
        seenVocab.add(term);
        tokens.push(term);
      }
    });

    // 3. 中文连续片段二元组（过滤虚词边界），补足未登录词能力
    const runs = raw.match(/[\u4e00-\u9fa5]{2,}/g) || [];
    runs.forEach(run => {
      for (let i = 0; i < run.length - 1; i++) {
        const a = run[i], b = run[i + 1];
        if (STOP_CHARS.has(a) || STOP_CHARS.has(b)) continue;
        const bg = a + b;
        if (!STOP_WORDS.has(bg)) tokens.push(bg);
      }
    });

    // 4. 查询扩展（同义词 / 口语表达 -> 专业术语）
    if (expand) {
      Object.keys(DATA.SYNONYMS).forEach(key => {
        if (lower.includes(key)) {
          DATA.SYNONYMS[key].forEach(term => {
            const t = term.toLowerCase();
            expanded.add(t);
            if (!tokens.includes(t)) tokens.push(t);
          });
        }
      });
    }

    const counts = new Map();
    tokens.forEach(t => counts.set(t, (counts.get(t) || 0) + 1));
    const unique = Array.from(counts.keys());
    return { tokens, unique, domainTerms: Array.from(seenVocab), weights: counts, expanded: Array.from(expanded), normalized: normalizeText(raw) };
  }

  function splitSentences(text) {
    return String(text || '')
      .split(/(?<=[。！？!?；;\n])/)
      .map(s => s.replace(/\s+/g, ' ').trim())
      .filter(s => s.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, '').length >= 8);
  }

  // 将文档列表切成带元数据的 Chunk
  function chunkDocuments(documents, options = {}) {
    const maxLen = options.maxLen || 460;
    const overlap = Math.min(options.overlap == null ? 60 : options.overlap, Math.floor(maxLen / 3));
    const chunks = [];

    documents.forEach(doc => {
      const paras = String(doc.content || '').split(/\n{2,}|\r?\n/).map(p => p.trim()).filter(Boolean);
      let pieces = [];
      paras.forEach(p => {
        if (p.length <= maxLen) pieces.push(p);
        else {
          const sents = splitSentences(p);
          let buf = '';
          sents.forEach(s => {
            if ((buf + s).length > maxLen && buf) { pieces.push(buf); buf = s.slice(-overlap) + s; }
            else buf += s;
          });
          if (buf) pieces.push(buf);
        }
      });

      const localChunks = [];
      let current = '';
      pieces.forEach(piece => {
        if (piece.length > maxLen) {
          if (current) { localChunks.push(current); current = ''; }
          for (let i = 0; i < piece.length; i += (maxLen - overlap)) {
            localChunks.push(piece.slice(i, i + maxLen));
          }
          return;
        }
        if ((current + '\n' + piece).trim().length <= maxLen) {
          current = (current ? current + '\n' : '') + piece;
        } else {
          localChunks.push(current);
          current = current.slice(-overlap) + piece;
        }
      });
      if (current.trim()) localChunks.push(current.trim());

      localChunks.forEach((text, idx) => {
        chunks.push({
          id: doc.id + '-c' + (idx + 1),
          docId: doc.id,
          title: doc.title,
          category: doc.category,
          source: doc.source || '用户上传资料',
          tags: doc.tags || [],
          custom: !!doc.custom,
          enabled: doc.enabled !== false,
          part: idx + 1,
          partCount: localChunks.length,
          text: text,
          length: text.length
        });
      });
    });
    return chunks;
  }

  function createSearchIndex(chunks) {
    const docs = chunks.map(chunk => {
      const contentTok = tokenize(chunk.text, { expand: false }).tokens;
      const titleTok = tokenize(chunk.title + ' ' + (chunk.tags || []).join(' '), { expand: false }).tokens;
      const tf = new Map();
      contentTok.forEach(t => tf.set(t, (tf.get(t) || 0) + 1));
      titleTok.forEach(t => tf.set(t, (tf.get(t) || 0) + 2.4));
      (chunk.tags || []).forEach(tag => {
        const key = tag.toLowerCase();
        tf.set(key, (tf.get(key) || 0) + 5);
      });
      return { chunk, tf, len: contentTok.length + titleTok.length * 0.35 };
    });

    // 长度口径统一：d.len 与打分用的 tf 采用同一统计单位（标题、标签权重一并计入），
    // 避免“按未加权词数算长度、却用加权词频算得分”造成长文档被过度惩罚
    docs.forEach(d => {
      let len = 0;
      d.tf.forEach(tf => { len += tf; });
      d.len = len;
    });

    const df = new Map();
    docs.forEach(d => d.tf.forEach((_, term) => df.set(term, (df.get(term) || 0) + 1)));
    const N = docs.length || 1;
    const avgdl = docs.reduce((sum, d) => sum + d.len, 0) / N || 1;
    const k1 = 1.5, b = 0.75;
    const idfCache = new Map();
    function idf(term) {
      if (idfCache.has(term)) return idfCache.get(term);
      const n = df.get(term) || 0;
      const val = Math.log(1 + (N - n + 0.5) / (n + 0.5));
      idfCache.set(term, val);
      return val;
    }

    function search(query, options = {}) {
      const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const topK = options.topK || 5;
      const q = tokenize(query, { expand: options.expand !== false });
      const enabledDocIds = options.enabledDocIds ? new Set(options.enabledDocIds) : null;
      const selectedCategories = options.categories ? new Set(options.categories) : null;
      const rawQueryInfo = tokenize(query, { expand: false });
      const rawTerms = (rawQueryInfo.domainTerms && rawQueryInfo.domainTerms.length ? rawQueryInfo.domainTerms : rawQueryInfo.unique).filter(t => t.length >= 1 && !STOP_WORDS.has(t));

      if (!q.tokens.length) return { results: [], query: q, latencyMs: 0 };

      const scored = docs.map(d => {
        if (enabledDocIds && !enabledDocIds.has(d.chunk.docId)) return null;
        if (selectedCategories && selectedCategories.size && !selectedCategories.has(d.chunk.category)) return null;
        let score = 0;
        let matchedRaw = 0;
        const matchedTerms = [];
        const lowerText = (d.chunk.title + ' ' + d.chunk.text).toLowerCase();

        q.unique.forEach(term => {
          const f = d.tf.get(term) || 0;
          if (!f) return;
          const isExpanded = q.expanded.includes(term) && !tokenize(query, { expand: false }).unique.includes(term);
          const weight = isExpanded ? 0.42 : 1;
          const tfNorm = (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.len / avgdl));
          const contribution = idf(term) * tfNorm * weight;
          score += contribution;
          if (!isExpanded) {
            matchedRaw++;
            matchedTerms.push(term);
          } else if (lowerText.includes(term) && !matchedTerms.includes(term)) {
            matchedTerms.push(term);
          }
        });

        // 精确短语与标题强匹配加成
        const cleanPhrase = normalizeText(query).replace(/\s+/g, '');
        if (cleanPhrase.length >= 4 && d.chunk.text.replace(/\s+/g, '').includes(cleanPhrase)) score += 6;
        if (cleanPhrase.length >= 4 && d.chunk.title.replace(/\s+/g, '').includes(cleanPhrase)) score += 10;
        // 同一文档段落连续命中时轻度奖励文档整体相关度
        score += Math.min(2.5, matchedRaw * 0.08);

        const coverage = rawTerms.length ? Math.min(1, matchedRaw / Math.min(rawTerms.length, 10)) : 0;
        return { ...d.chunk, score, coverage, matchedTerms: matchedTerms.slice(0, 10) };
      }).filter(Boolean);

      scored.sort((a, b) => b.score - a.score);
      const end = typeof performance !== 'undefined' ? performance.now() : Date.now();
      return { results: scored.slice(0, topK), allMatches: scored.filter(s => s.score >= 3), query: q, latencyMs: Math.max(0.1, +(end - start).toFixed(2)) };
    }

    return { search, size: chunks.length, avgdl, idf };
  }

  function splitHighlight(text, terms, maxLen) {
    const clean = String(text || '');
    const excerpt = clean.length > (maxLen || 260) ? clean.slice(0, maxLen || 260) + '…' : clean;
    let escaped = escapeHTML(excerpt);
    const safeTerms = (terms || []).filter(t => t && t.length >= 2 && /^[\u4e00-\u9fa5a-z0-9-]+$/i.test(t))
      .sort((a, b) => b.length - a.length).slice(0, 12);
    safeTerms.forEach(term => {
      const reg = new RegExp('(' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![^<]*>)', 'gi');
      escaped = escaped.replace(reg, '<mark>$1</mark>');
    });
    return escaped;
  }

  function bestSentenceFor(chunk, queryTerms, expanded) {
    const sents = splitSentences(chunk.text);
    let best = sents[0] || chunk.text;
    let bestScore = -1;
    sents.forEach((s, idx) => {
      const low = s.toLowerCase();
      let sc = Math.max(0, 3 - idx * 0.45);
      queryTerms.forEach(t => { if (low.includes(t)) sc += 2.2; });
      expanded.forEach(t => { if (low.includes(t)) sc += 0.6; });
      if (/是指|指|核心|公式|通常|目标|原则|包括|例如/.test(s)) sc += 1.2;
      if (sc > bestScore) { bestScore = sc; best = s; }
    });
    return best;
  }

  function buildFollowUps(categoryId) {
    const map = {
      basics: ['符号主义和连接主义有什么根本区别？', 'A* 算法为什么要求启发函数可采纳？'],
      ml: ['L1 正则和 L2 正则有什么区别？', 'k 折交叉验证如何避免数据泄漏？'],
      dl: ['为什么深层网络会出现梯度消失？', 'CNN 的局部连接和权值共享有什么好处？'],
      nlp: ['TF-IDF 和词向量分别有什么优缺点？', 'BLEU 和 ROUGE 为什么不能完全评价事实性？'],
      cv: ['IoU 和 mAP 是怎么计算和使用的？', 'NMS 在目标检测里起什么作用？'],
      llm: ['预训练、SFT 和 RLHF 分别解决什么问题？', '温度参数调高或调低会怎样影响输出？'],
      ethics: ['大模型训练如何处理个人信息隐私？', '课程报告中 AI 使用声明应该包含哪些内容？'],
      eval: ['类别不平衡时为什么不能只看准确率？', '推荐系统的冷启动有哪些解决方法？']
    };
    return map[categoryId] || ['什么是 RAG？它如何减少幻觉？', '精确率和召回率怎么取舍？'];
  }

  function retrieveAnswer(query, index, options = {}) {
    const cleanQuery = String(query || '').trim();
    if (!cleanQuery) {
      return { grounded: false, empty: true, answerText: '请输入你想学习的课程问题。', citations: [], confidence: 0, latencyMs: 0 };
    }
    const minScore = options.minScore != null ? options.minScore : 7.5;
    const topK = options.topK || 4;
    const searchRes = index.search(cleanQuery, { topK: topK + 2, expand: options.expand !== false, enabledDocIds: options.enabledDocIds });
    const results = searchRes.results;
    const topScore = results.length ? results[0].score : 0;
    const topCategoryCount = results.slice(0, 3).reduce((acc, r) => { acc[r.category] = (acc[r.category] || 0) + 1; return acc; }, {});
    // 简短单一概念词（如“Token是什么”）查询词少，合理下调绝对分数阈值但仍要求词项覆盖
    const effectiveMinScore = cleanQuery.replace(/\s+/g, '').length <= 12 ? Math.min(minScore, 5.4) : minScore;
    const isGrounded = topScore >= effectiveMinScore && results[0].coverage >= 0.12;

    if (!isGrounded) {
      const nearest = results.slice(0, 3).filter(r => r.score >= 3).map(r => r.title.replace(/[《》]/g, ''));
      return {
        grounded: false,
        answerText: `我在当前已启用的知识库中没有找到足够可靠的依据来回答“${cleanQuery}”。`,
        points: [
          '为避免编造（幻觉），严格溯源模式下不会硬凑答案或伪造引用。',
          '你可以尝试补充课程专业术语，例如“过拟合”“注意力机制”“RAG”“召回率”。',
          '如果这是老师课件里的内容，可以在「资料管理」上传 .txt / .md 文件后再提问。'
        ],
        nearest: nearest.length ? nearest : ['过拟合与正则化', 'RAG 检索增强生成', 'Transformer 自注意力'],
        citations: [],
        nearby: results.filter(r => r.score >= 3).slice(0, 3).map(r => ({ ...r, refNumber: 0 })),
        confidence: Math.min(0.32, topScore / 60),
        queryTerms: (searchRes.query.domainTerms && searchRes.query.domainTerms.length ? searchRes.query.domainTerms : searchRes.query.unique),
        expandedTerms: searchRes.query.expanded,
        latencyMs: searchRes.latencyMs,
        mode: 'local'
      };
    }

    const citations = results.slice(0, topK).map((r, i) => ({
      ...r,
      refNumber: i + 1,
      relevance: Math.min(0.99, +(0.58 + (1 - i * 0.13) * Math.min(0.4, r.score / 65)).toFixed(2))
    }));
    const topCategory = Object.entries(topCategoryCount).sort((a, b) => b[1] - a[1])[0][0];

    // 优先匹配结构化概念讲义（有检索证据支持才使用）
    const lowerQ = cleanQuery.toLowerCase();
    const guide = DATA.CONCEPT_GUIDES.find(g =>
      (g.match.some(k => lowerQ.includes(k.toLowerCase())) || (g.category === topCategory && g.match.some(k => lowerQ.includes(k.slice(0, 2)))))
      && (citations.some(c => c.category === g.category) || g.category === topCategory)
    );

    let lead, points, note;
    if (guide) {
      lead = guide.lead;
      points = guide.points;
      const extra = bestSentenceFor(citations[0], searchRes.query.unique, searchRes.query.expanded);
      note = `补充原文要点（[1]）：${extra.length > 115 ? extra.slice(0, 115) + '…' : extra}`;
    } else {
      const candidates = [];
      citations.forEach((c, ci) => {
        splitSentences(c.text).forEach((s, si) => {
          const low = s.toLowerCase();
          let score = 0;
          searchRes.query.unique.forEach(t => { if (low.includes(t)) score += 2.5; });
          searchRes.query.expanded.forEach(t => { if (low.includes(t)) score += 0.5; });
          score += (3 - Math.min(3, si)) * 0.6;
          if (/是指|称为|核心|公式|原则|通常|分为|包括/.test(s)) score += 2.2;
          candidates.push({ s, ref: ci + 1, score });
        });
      });
      candidates.sort((a, b) => b.score - a.score);
      const picked = [];
      for (const cand of candidates) {
        if (picked.some(p => p.s.slice(0, 14) === cand.s.slice(0, 14))) continue;
        picked.push(cand);
        if (picked.length >= 4) break;
      }
      lead = (picked[0] ? picked[0].s : citations[0].text.slice(0, 120)) + (picked[0] && picked[0].s.length < 120 ? '（依据 [' + picked[0].ref + ']）' : '');
      points = picked.slice(1).map(p => `**资料依据 [${p.ref}]**：${p.s}`);
      if (!points.length) points = [`**核心段落 [1]**：${citations[0].text.slice(0, 130)}…`];
      note = '当前问题由本地检索引擎从课程资料中直接抽取并组合原句生成，未虚构外部知识；建议点击右侧证据卡核对完整上下文。';
    }

    const confidence = Math.min(0.97, +(0.56 + Math.min(0.28, topScore / 150) + Math.min(0.13, results[0].coverage * 0.18)).toFixed(2));
    return {
      grounded: true,
      lead,
      points,
      note,
      citations,
      confidence,
      category: topCategory,
      queryTerms: (searchRes.query.domainTerms && searchRes.query.domainTerms.length ? searchRes.query.domainTerms : searchRes.query.unique),
      expandedTerms: searchRes.query.expanded,
      latencyMs: searchRes.latencyMs,
      followUps: buildFollowUps(topCategory),
      mode: 'local'
    };
  }

  // 抽取式文本摘要（无外部模型，按句子信息密度与关键词覆盖度排序）
  function summarizeText(text, sentenceCount = 3) {
    const raw = String(text || '').trim();
    if (!raw) return { summary: '', keywords: [], sentences: [], compression: 0 };
    const sentences = splitSentences(raw.length > 6000 ? raw.slice(0, 6000) : raw);
    if (!sentences.length) {
      return { summary: raw.slice(0, 220), keywords: tokenize(raw).unique.filter(t => t.length >= 3).slice(0, 8), sentences: [raw.slice(0, 220)], compression: 100 };
    }
    const globalCounts = new Map();
    sentences.forEach(s => {
      const uniq = Array.from(new Set(tokenize(s, { expand: false }).tokens));
      uniq.forEach(t => globalCounts.set(t, (globalCounts.get(t) || 0) + 1));
    });
    const ranked = sentences.map((s, idx) => {
      const toks = Array.from(new Set(tokenize(s, { expand: false }).tokens));
      const termScore = toks.reduce((sum, t) => sum + Math.log(1 + (globalCounts.get(t) || 0)), 0);
      const positionBonus = idx < 2 ? 2.4 : idx === sentences.length - 1 ? 1.2 : 0;
      const lengthFactor = s.length > 180 ? 0.75 : s.length < 18 ? 0.7 : 1;
      return { text: s, idx, score: (termScore / Math.sqrt(Math.max(8, toks.length))) * lengthFactor + positionBonus };
    }).sort((a, b) => b.score - a.score);
    const chosen = ranked.slice(0, Math.min(sentenceCount, sentences.length)).sort((a, b) => a.idx - b.idx);
    const vocabFreq = new Map();
    tokenize(raw, { expand: false }).tokens.forEach(t => {
      if (t.length < 3 && !/^[a-z]{2,}$/.test(t)) return;
      vocabFreq.set(t, (vocabFreq.get(t) || 0) + 1);
    });
    const keywords = Array.from(vocabFreq.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0]);
    const summary = chosen.map(c => c.text).join('');
    return { summary, keywords, sentences: chosen.map(c => c.text), compression: Math.max(1, Math.round((1 - summary.length / raw.length) * 100)) };
  }

  function shuffle(arr, rng = Math.random) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const GENERIC_DISTRACTORS = ['逻辑回归', '交叉验证', '边界框', '差分隐私', '位置编码', 'L1 正则', '余弦相似度', '召回率', '奖励模型', '数据增强'];

  function makeChunkQuestion(chunk, type, rng = Math.random) {
    const lower = chunk.text.toLowerCase();
    const present = LONG_VOCAB.filter(t => /[\u4e00-\u9fa5]/.test(t) && t.length >= 2 && t.length <= 8 && lower.includes(t.toLowerCase()));
    if (present.length < 2) return null;
    const target = present.sort((a, b) => b.length - a.length)[0];
    const sent = splitSentences(chunk.text).find(s => s.toLowerCase().includes(target.toLowerCase()));
    if (!sent) return null;

    if (type === 'judge') {
      const shouldTrue = rng() > 0.5;
      const wrongPool = GENERIC_DISTRACTORS.filter(d => d.toLowerCase() !== target.toLowerCase() && !lower.includes(d.toLowerCase()));
      const wrong = shuffle(wrongPool, rng)[0];
      const statement = shouldTrue ? sent : sent.replace(target, wrong);
      return {
        id: 'auto-' + chunk.id + '-' + Math.floor(rng() * 1e7), category: chunk.category, difficulty: 2, type: 'judge',
        question: `判断下列摘自资料《${chunk.title}》的表述是否正确：\n“${statement.slice(0, 150)}”`,
        options: ['正确', '错误'], answerIndex: shouldTrue ? 0 : 1, customGenerated: true,
        explanation: `原文为：“${sent.slice(0, 150)}”。${shouldTrue ? '该表述与原文一致。' : '原句中的「' + target + '」被替换成了「' + wrong + '」，偷换了核心概念。'}`,
        sourceDocId: chunk.docId
      };
    }
    const pool = Array.from(new Set([...present.filter(t => t !== target), ...LONG_VOCAB.filter(t => t.length >= 2 && t.length <= 7 && t !== target && !present.includes(t))]));
    const distractors = shuffle(pool.filter(d => d !== target), rng).slice(0, 3);
    while (distractors.length < 3) distractors.push(GENERIC_DISTRACTORS[distractors.length]);
    const opts = shuffle([target, ...distractors], rng);
    const masked = sent.replace(target, '______');
    return {
      id: 'auto-' + chunk.id + '-' + Math.floor(rng() * 1e7), category: chunk.category, difficulty: 2, type: 'single',
      question: `根据资料《${chunk.title}》，句子“${masked.slice(0, 130)}”中的空格最应填入哪个概念？`,
      options: opts, answerIndex: opts.indexOf(target), customGenerated: true,
      explanation: `依据原文：“${sent.slice(0, 140)}”，空格处的关键词是「${target}」。`, sourceDocId: chunk.docId
    };
  }

  function generateQuiz(config, chunks = []) {
    const categories = config.categories && config.categories.length ? config.categories : DATA.CATEGORIES.map(c => c.id);
    const difficulties = config.difficulties && config.difficulties.length ? config.difficulties : [1, 2, 3];
    const types = config.types && config.types.length ? config.types : ['single', 'judge', 'short'];
    const count = Math.max(1, Math.min(20, config.count || 5));
    const rng = config.rng || Math.random;

    const pool = DATA.QUESTION_BANK.filter(q => categories.includes(q.category) && types.includes(q.type));
    const preferred = pool.filter(q => difficulties.includes(q.difficulty));
    const selected = shuffle(preferred.length >= count ? preferred : pool, rng).slice(0, count);

    // 若用户上传了自定义资料且开启“融合我的资料”，补充资料挖空题
    const customChunks = chunks.filter(c => c.custom && c.enabled !== false);
    if (config.includeCustom !== false && customChunks.length && selected.length < count) {
      const autoTypes = types.filter(t => t === 'single' || t === 'judge');
      for (const ch of shuffle(customChunks, rng)) {
        if (selected.length >= count) break;
        const q = makeChunkQuestion(ch, autoTypes.length ? autoTypes[Math.floor(rng() * autoTypes.length)] : 'single', rng);
        if (q) selected.push(q);
      }
    }

    // 若题库不足以满足题量，从所选范围 Chunk 动态补齐
    if (selected.length < count) {
      const scopedChunks = chunks.filter(c => categories.includes(c.category) && c.enabled !== false);
      for (const ch of shuffle(scopedChunks, rng)) {
        if (selected.length >= count) break;
        const q = makeChunkQuestion(ch, rng() > 0.45 ? 'single' : 'judge', rng);
        if (q) selected.push(q);
      }
    }

    return shuffle(selected, rng).slice(0, count).map((q, idx) => {
      const item = JSON.parse(JSON.stringify(q));
      if (item.type === 'single' || item.type === 'judge') {
        const pairs = item.options.map((text, i) => ({ text, isCorrect: i === item.answerIndex }));
        const mixed = shuffle(pairs, rng);
        item.options = mixed.map(p => p.text);
        item.answerIndex = mixed.findIndex(p => p.isCorrect);
      }
      item.displayNo = idx + 1;
      return item;
    });
  }

  function gradeQuestion(question, answer) {
    if (question.type === 'single' || question.type === 'judge') {
      const answered = answer !== undefined && answer !== null && answer !== '';
      const userIdx = answered ? Number(answer) : -1;
      const correct = userIdx === Number(question.answerIndex);
      return {
        correct, score: correct ? 100 : 0,
        feedback: !answered ? '本题未作答。' : correct ? '回答正确，判断准确！' : '答案不正确，建议查看解析并回到对应资料巩固。',
        hits: [], misses: []
      };
    }
    const text = String(answer || '').trim();
    const low = text.toLowerCase();
    const groups = (question.keywords || []).map(k => {
      const key = String(k).toLowerCase();
      const synonyms = KEYWORD_SYNONYMS[key] || [key];
      const hitTerm = synonyms.find(s => low.includes(s.toLowerCase()));
      return { label: k, hit: !!hitTerm, matched: hitTerm || '' };
    });
    const hits = groups.filter(g => g.hit).map(g => g.label);
    const misses = groups.filter(g => !g.hit).map(g => g.label);
    const coverage = groups.length ? hits.length / groups.length : 0;
    const effectiveLen = text.replace(/\s+/g, '').length;
    const depthFactor = effectiveLen >= 40 ? 1 : effectiveLen >= 24 ? 0.85 : effectiveLen >= 12 ? 0.62 : 0.35;
    const score = effectiveLen < 2 ? 0 : Math.round(Math.min(100, coverage * 82 + depthFactor * 18));
    const correct = score >= 60 && coverage >= 0.45;
    let feedback;
    if (effectiveLen < 6) feedback = '回答过短，尚未展开核心概念。建议按“定义 → 关键机制 → 例子或边界”三步作答。';
    else if (score >= 85) feedback = '要点覆盖充分、表达完整！可继续对照参考答案检查语言组织。';
    else if (correct) feedback = '主要思路正确，但还有少量得分点未展开，查看下方未命中要点补齐即可。';
    else feedback = '核心要点覆盖不足。不要只堆关键词，建议先给出概念定义，再解释它与题目场景的关系。';
    return { correct, score, feedback, hits, misses };
  }

  // 简答要点评分时的同义词组若 question.keywords 中有重复 "规则"，去重评分
  function gradeQuestionSafe(question, answer) {
    const cloned = { ...question };
    if (cloned.keywords) cloned.keywords = Array.from(new Set(cloned.keywords));
    return gradeQuestion(cloned, answer);
  }

  async function callRemoteLLM(query, localResult, settings) {
    const base = String(settings.baseUrl || '').trim().replace(/\/+$/, '');
    if (!base || !settings.model) throw new Error('请填写 API Base URL 与模型名称');
    const endpoint = /\/chat\/completions$/i.test(base) ? base : base + '/chat/completions';
    const evidenceText = (localResult.citations || []).map(c => `[资料${c.refNumber}]《${c.title}》\n${c.text}`).join('\n\n');
    const system = `你是《人工智能导论》课程的严谨助教。必须仅依据给定资料回答问题，不得编造事实、数据或参考文献。\n要求：1. 先给简明结论，再用 3 个要点展开；2. 在观点后用 [1]、[2] 标注对应资料编号；3. 若资料不足以支持结论，请明确说“当前资料不足以回答”，并建议补充什么材料；4. 语言适合大一/大二学生理解，控制在 450 字内。`;
    const user = `【学生问题】\n${query}\n\n【检索到的课程资料】\n${evidenceText || '（未检索到相关课程资料）'}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), (settings.timeoutSec || 35) * 1000);
    const start = performance.now();
    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(settings.apiKey ? { Authorization: 'Bearer ' + settings.apiKey } : {}) },
        body: JSON.stringify({
          model: settings.model,
          messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
          temperature: Number(settings.temperature != null ? settings.temperature : 0.2),
          max_tokens: settings.maxTokens || 900
        }),
        signal: controller.signal
      });
      if (!resp.ok) {
        const errText = await resp.text().catch(() => '');
        throw new Error(`API 返回 ${resp.status}：${errText.slice(0, 180) || resp.statusText}`);
      }
      const data = await resp.json();
      const content = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (!content) throw new Error('API 返回结构中没有 message.content');
      const elapsed = Math.round(performance.now() - start);
      // 若远程模型明确说资料不足，按非充分回答展示
      const refusedByModel = /资料不足|无法根据|没有足够/.test(content) && content.length < 240;
      return { ...localResult, grounded: !refusedByModel && localResult.grounded, remoteContent: content, latencyMs: elapsed, mode: 'remote', modelName: settings.model };
    } finally {
      clearTimeout(timer);
    }
  }

  // 浏览器内实时运行的 20 项验收测试（与 Node 测试共用引擎）
  function runAcceptanceTests(customDocs = []) {
    const tests = [];
    function run(id, group, name, fn) {
      const t0 = performance.now();
      let passed = false, detail = '';
      try {
        fn(); passed = true; detail = '断言全部通过';
      } catch (e) {
        detail = e.message || String(e);
      }
      const t1 = performance.now();
      tests.push({ id, group, name, passed, detail, durationMs: +(t1 - t0).toFixed(2) });
    }
    function assert(cond, msg) { if (!cond) throw new Error(msg || '断言失败'); }

    const allDocs = DATA.DOCUMENTS.map(d => ({ ...d, enabled: true })).concat(customDocs.map(d => ({ ...d, enabled: d.enabled !== false })));
    const chunks = chunkDocuments(allDocs);
    const index = createSearchIndex(chunks);

    run('T01', '检索引擎', '中文二元组分词能提取核心词项', () => {
      const t = tokenize('什么是过拟合和欠拟合的区别？');
      assert(t.tokens.length >= 3 && t.unique.some(x => x.includes('过拟合') || x === '拟合'), '未提取到“拟合”相关词项');
    });
    run('T02', '检索引擎', '口语查询可扩展至专业术语', () => {
      const t = tokenize('模型总背题、死记训练数据怎么办');
      assert(t.expanded.includes('过拟合'), '未扩展“背题/死记”到“过拟合”');
    });
    run('T03', '检索引擎', '资料切块保留文档与分类元数据', () => {
      assert(chunks.length >= DATA.DOCUMENTS.length, '切块数量异常');
      assert(chunks.every(c => c.docId && c.title && c.category && c.text.length > 0), '存在缺失元数据的空块');
    });
    run('T04', '检索引擎', '过拟合问题命中机器学习资料', () => {
      const r = retrieveAnswer('什么是过拟合，怎么缓解？', index);
      assert(r.grounded && r.citations.some(c => c.category === 'ml'), '未检索到机器学习证据');
    });
    run('T05', '检索引擎', 'RAG 问题命中大模型知识块', () => {
      const r = retrieveAnswer('RAG 检索增强生成怎么降低幻觉？', index);
      assert(r.grounded && r.citations[0].category === 'llm', 'Top1 未命中大模型模块');
    });
    run('T06', '检索引擎', '注意力公式与 QKV 问题命中架构资料', () => {
      const r = retrieveAnswer('自注意力 Q K V 公式是什么', index);
      assert(r.grounded && r.citations.some(c => c.docId === 'doc-dl-arch'), '未命中 Transformer 资料');
    });
    run('T07', '安全拒答', '非课程生活问题严格拒答且不编造引用', () => {
      const r = retrieveAnswer('红烧肉怎么做才好吃，放多少冰糖？', index);
      assert(!r.grounded && r.citations.length === 0, '越界问题未被拦截');
    });
    run('T08', '安全拒答', '娱乐八卦问题触发知识边界保护', () => {
      const r = retrieveAnswer('某明星昨晚演唱会在哪里举办？门票多少钱？', index);
      assert(!r.grounded, '未识别的无关问题被当作可信知识回答');
    });
    run('T09', '安全拒答', '空字符串与纯标点输入安全返回', () => {
      const a = retrieveAnswer('', index);
      const b = retrieveAnswer('！！！？？？', index);
      assert(a.empty && !b.grounded, '空输入处理异常');
    });
    run('T10', '安全拒答', '停用文档后不再引用该文档', () => {
      const subIndex = createSearchIndex(chunks.filter(c => c.docId !== 'doc-ai-intro'));
      const r = retrieveAnswer('达特茅斯会议哪一年召开', subIndex);
      assert(r.citations.every(c => c.docId !== 'doc-ai-intro'), '检索结果包含已停用文档');
    });
    run('T11', '文本摘要', '抽取式摘要返回要点与关键词', () => {
      const s = summarizeText(DATA.DOCUMENTS.find(d => d.id === 'doc-ml-general').content, 3);
      assert(s.summary.length >= 30 && s.keywords.length >= 3 && s.compression > 0, '摘要输出结构不完整');
    });
    run('T12', '智能组卷', '组卷数量与题型配置生效', () => {
      const qs = generateQuiz({ categories: ['ml', 'llm'], difficulties: [1, 2, 3], types: ['single'], count: 5 }, chunks);
      assert(qs.length === 5 && qs.every(q => q.type === 'single' && q.options.length === 4), '组卷数量或题型不符');
    });
    run('T13', '智能组卷', '选项打乱后正确答案索引同步更新', () => {
      let allOk = true;
      for (let i = 0; i < 12; i++) {
        const out = generateQuiz({ categories: ['basics'], types: ['single'], count: 4, difficulties: [1, 2, 3] }, chunks);
        const target = out.find(x => x.id === 'q-b1');
        if (target && target.options[target.answerIndex] !== '达特茅斯会议') allOk = false;
      }
      assert(allOk, '打乱选项后正确索引错位');
    });
    run('T14', '智能测评', '单选题对错判分准确', () => {
      const q = DATA.QUESTION_BANK.find(x => x.type === 'single');
      assert(gradeQuestionSafe(q, q.answerIndex).score === 100 && gradeQuestionSafe(q, (q.answerIndex + 1) % 4).score === 0, '客观题判分错误');
    });
    run('T15', '智能测评', '简答题同义表达可获得部分分与要点反馈', () => {
      const q = DATA.QUESTION_BANK.find(x => x.type === 'short');
      const full = gradeQuestionSafe(q, q.reference);
      const partial = gradeQuestionSafe(q, '过拟合是模型把训练细节背下来了，可以加正则和数据');
      const empty = gradeQuestionSafe(q, '');
      assert(full.score >= 85 && partial.score > empty.score && partial.score < full.score && partial.hits.length > 0, `分数层次异常: ${full.score}/${partial.score}/${empty.score}`);
    });
    run('T16', '自定义资料', '动态从资料句子生成挖空题且答案在选项中', () => {
      const custom = [{ id: 'cust-demo-1', title: '校园自定义复习笔记', category: 'ml', source: '用户测试', tags: ['过拟合'], enabled: true, content: '过拟合是指模型过度记忆训练集中的噪声和细节，导致泛化能力下降。正则化与数据增强都是缓解过拟合的重要工程手段。' }];
      const ch = chunkDocuments(custom);
      const qs = generateQuiz({ categories: ['ml'], types: ['single'], count: 1, difficulties: [2] }, ch);
      assert(qs.length === 1 && qs[0].options[qs[0].answerIndex] && ch.some(c => c.docId === 'cust-demo-1'), '动态组卷失败');
    });
    run('T17', '安全与兼容', 'HTML 转义防止 XSS 脚本注入', () => {
      const raw = '<img src=x onerror="alert(1)">';
      const esc = escapeHTML(raw);
      assert(!esc.includes('<img') && esc.includes('&lt;img'), 'HTML 未正确转义');
    });
    run('T18', '安全与兼容', '中英文混合检索兼容缩写大小写', () => {
      const a = retrieveAnswer('BM25 和 embedding 有什么区别', index);
      assert(a.grounded && a.citations.some(c => c.category === 'llm'), 'BM25/Embedding 混合查询失败');
    });
    run('T19', '安全与兼容', '长文本切块不超出设定最大长度容差', () => {
      const big = '机器学习模型需要合理划分训练集验证集测试集，并通过交叉验证评估泛化能力。'.repeat(40);
      const ch = chunkDocuments([{ id: 'long', title: '长文本', category: 'ml', content: big }], { maxLen: 300, overlap: 30 });
      assert(ch.length >= 4 && ch.every(c => c.length <= 330), '长文本切块长度失控');
    });
    run('T20', '性能基准', '内置规模下单次 Top-5 检索耗时低于 50ms', () => {
      const t0 = performance.now();
      for (let i = 0; i < 10; i++) index.search('过拟合 RAG 注意力 召回率');
      const avg = (performance.now() - t0) / 10;
      assert(avg < 50, `平均检索耗时 ${avg.toFixed(2)}ms 超出预算`);
      return avg;
    });

    const passed = tests.filter(t => t.passed).length;
    const totalMs = +tests.reduce((s, t) => s + t.durationMs, 0).toFixed(2);
    return { passed, total: tests.length, passRate: +(passed / tests.length * 100).toFixed(1), totalMs, timestamp: new Date().toISOString(), tests };
  }

  const api = {
    tokenize, normalizeText, chunkDocuments, createSearchIndex, retrieveAnswer, splitHighlight,
    summarizeText, generateQuiz, gradeQuestion: gradeQuestionSafe, callRemoteLLM, escapeHTML, renderInline,
    runAcceptanceTests, shuffle, makeChunkQuestion
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ZYEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
