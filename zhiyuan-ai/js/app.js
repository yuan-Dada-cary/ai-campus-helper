/*
 * 知源智学 · 应用主控与状态管理
 */
(function () {
  const D = window.ZY_DATA;
  const E = window.ZYEngine;
  const V = window.ZYViews;
  const STORAGE_KEY = 'zhiyuan_study_state_v1';
  const VIEW_TITLES = {
    dashboard: '学习工作台', chat: '知识库问答', quiz: '智能测评', profile: '学习画像', sources: '资料管理', archive: 'AI 协作与测试'
  };
  const DIFF_DEFAULTS = { basics: 68, ml: 55, dl: 61, nlp: 72, cv: 66, llm: 58, ethics: 76, eval: 49 };

  function defaultPlan() {
    return [
      { id: 'p1', title: '机器学习基础：回顾过拟合与数据泄漏笔记', meta: '预计 15 分钟 · 薄弱点优先', category: 'ml', done: false },
      { id: 'p2', title: '大模型与提示词：对比 RAG 与纯提示词生成的差异', meta: '预计 12 分钟 · 核心考点', category: 'llm', done: false },
      { id: 'p3', title: 'AI 应用与评估：完成 5 道指标辨析题', meta: '预计 10 分钟 · 间隔重复', category: 'eval', done: true },
      { id: 'p4', title: '深度学习：用自注意力 Q/K/V 向同学复述一遍原理', meta: '预计 8 分钟 · 费曼学习法', category: 'dl', done: false }
    ];
  }

  function defaultState() {
    return {
      userName: '同学',
      theme: 'light',
      strictMode: true,
      guidedMode: false,
      chunkSize: 460,
      customDocs: [],
      disabledBuiltinIds: [],
      mastery: { ...DIFF_DEFAULTS },
      demoProfile: true,
      activity: {},
      chat: [],
      lastEvidence: null,
      wrongBook: [],
      history: [],
      reviewPlan: defaultPlan(),
      llmSettings: { mode: 'local', baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat', temperature: 0.2 },
      lastTestSummary: null
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        ...base, ...parsed,
        llmSettings: { ...base.llmSettings, ...(parsed.llmSettings || {}) },
        mastery: { ...base.mastery, ...(parsed.mastery || {}) }
      };
    } catch (e) {
      console.warn('本地状态读取失败，使用初始状态：', e);
      return defaultState();
    }
  }

  let state = loadState();
  let quizConfig = { categories: D.CATEGORIES.map(c => c.id), difficulties: [1, 2, 3], types: ['single', 'judge', 'short'], count: 5, includeCustom: true };
  try {
    const savedQc = JSON.parse(localStorage.getItem(STORAGE_KEY + '_quiz') || 'null');
    if (savedQc) quizConfig = { ...quizConfig, ...savedQc };
  } catch (_) { /* 忽略损坏配置 */ }

  let sessionApiKey = ''; // 安全策略：API Key 仅保存在当前页面内存，不写入 localStorage
  let currentView = 'dashboard';
  let quiz = null;
  let quizStage = 'setup';
  let archiveTab = 'overview';
  let sourceFilter = '';
  let sourceCatFilter = 'all';
  let sourceOnlyEnabled = false;
  let wrongFilter = 'all';
  let promptLabResult = null;
  let lastTestResult = null;
  let pendingQuery = '';
  let quizTimer = null;
  let sourceSearchTimer = null;

  let chunkVersion = 0;
  let cachedIndex = null;
  let cachedChunks = [];

  function getAllDocs() {
    const builtIn = D.DOCUMENTS.map(d => ({ ...d, enabled: !state.disabledBuiltinIds.includes(d.id) }));
    return builtIn.concat(state.customDocs.map(d => ({ ...d, custom: true, enabled: d.enabled !== false })));
  }

  function rebuildKnowledge() {
    chunkVersion++;
    cachedChunks = E.chunkDocuments(getAllDocs(), { maxLen: state.chunkSize || 460, overlap: Math.round((state.chunkSize || 460) * 0.13) });
    cachedIndex = E.createSearchIndex(cachedChunks);
  }

  function getChunks() {
    if (!cachedIndex || !cachedChunks.length) rebuildKnowledge();
    return cachedChunks;
  }
  function getIndex() {
    if (!cachedIndex) rebuildKnowledge();
    return cachedIndex;
  }

  function saveState() {
    try {
      const toSave = { ...state, chat: state.chat.slice(-30) };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
      localStorage.setItem(STORAGE_KEY + '_quiz', JSON.stringify(quizConfig));
    } catch (e) {
      toast('本地存储空间已满，本次修改仅临时保留在当前页面。建议清理部分自定义资料。', 'warn');
    }
  }

  function recordActivity(amount = 1) {
    const key = new Date().toISOString().slice(0, 10);
    state.activity[key] = (state.activity[key] || 0) + amount;
  }

  function toast(msg, type = '') {
    const wrap = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.innerHTML = `${V.icon(type === 'error' ? 'alert-circle' : type === 'warn' ? 'info' : 'check-circle')}<span>${E.escapeHTML(msg)}</span>`;
    wrap.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(8px)'; el.style.transition = 'all .25s'; setTimeout(() => el.remove(), 260); }, 3400);
  }

  const ctx = {
    get state() { return state; },
    get quiz() { return quiz; },
    get quizStage() { return quizStage; },
    get quizConfig() { return quizConfig; },
    get archiveTab() { return archiveTab; },
    get sourceFilter() { return sourceFilter; },
    get sourceCatFilter() { return sourceCatFilter; },
    get sourceOnlyEnabled() { return sourceOnlyEnabled; },
    get wrongFilter() { return wrongFilter; },
    get promptLabResult() { return promptLabResult; },
    get lastTestResult() { return lastTestResult; },
    getAllDocs, getChunks, getIndex, getPendingQuery: () => pendingQuery
  };

  function updateChrome() {
    document.documentElement.setAttribute('data-theme', state.theme || 'light');
    const themeIcon = document.querySelector('#themeToggle');
    if (themeIcon) themeIcon.innerHTML = `<svg viewBox="0 0 24 24" style="width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.85" stroke-linecap="round" stroke-linejoin="round">${state.theme === 'dark' ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>' : '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>'}</svg>`;
    document.getElementById('userNameSide').textContent = state.userName;
    document.getElementById('userAvatar').textContent = state.userName.slice(0, 1);
    document.getElementById('currentPageTitle').textContent = VIEW_TITLES[currentView] || '学习工作台';
    const remote = state.llmSettings.mode === 'remote';
    document.getElementById('engineLabelTop').textContent = remote ? `LLM · ${state.llmSettings.model || '远程模型'}` : '离线智能引擎';
    document.getElementById('engineLabelSide').textContent = remote ? '远程大模型 + RAG' : 'BM25 + 证据约束';
    const unmastered = state.wrongBook.filter(w => !w.mastered).length;
    const badge = document.getElementById('wrongNavCount');
    badge.textContent = unmastered;
    badge.hidden = unmastered === 0;
    document.querySelectorAll('.nav-item[data-view]').forEach(b => b.classList.toggle('active', b.getAttribute('data-view') === currentView));
  }

  function renderCurrent(options = {}) {
    updateChrome();
    if (currentView === 'dashboard') V.renderDashboard(ctx);
    else if (currentView === 'chat') V.renderChat(ctx, options);
    else if (currentView === 'quiz') V.renderQuiz(ctx);
    else if (currentView === 'profile') V.renderProfile(ctx);
    else if (currentView === 'sources') V.renderSources(ctx);
    else if (currentView === 'archive') V.renderArchive(ctx);
  }

  function navigate(view, options = {}) {
    if (!VIEW_TITLES[view]) view = 'dashboard';
    currentView = view;
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
    if (!options.keepHash) {
      try { history.replaceState(null, '', '#' + view); } catch (_) { location.hash = view; }
    }
    closeMobileSidebar();
    renderCurrent(options);
    if (!options.keepScroll) window.scrollTo({ top: 0, behavior: options.instant ? 'auto' : 'smooth' });
  }

  /* ---------------- 弹窗 ---------------- */
  let lastFocusedEl = null;
  function openModal(title, html, wide = false) {
    lastFocusedEl = document.activeElement;
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = html;
    document.getElementById('modalBox').classList.toggle('modal-wide', !!wide);
    document.getElementById('modalBackdrop').hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => document.getElementById('closeModalBtn').focus(), 30);
  }

  function closeModal() {
    if (document.getElementById('modalBackdrop').hidden) return;
    document.getElementById('modalBackdrop').hidden = true;
    document.getElementById('modalBody').innerHTML = '';
    document.body.style.overflow = '';
    if (lastFocusedEl && document.contains(lastFocusedEl)) lastFocusedEl.focus();
  }

  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarBackdrop').hidden = true;
  }

  function openMobileSidebar() {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebarBackdrop').hidden = false;
  }

  function downloadText(filename, content, mime = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function nowTime() { return new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }); }
  function nowFull() { return new Date().toLocaleString('zh-CN', { hour12: false }); }
  function hashCode(str) { let h = 0; for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0; return Math.abs(h).toString(36); }

  /* ---------------- 问答 ---------------- */
  async function sendQuestion(text) {
    const q = String(text || '').trim();
    if (!q || pendingQuery) {
      if (pendingQuery) toast('上一条问题正在检索中，请稍候～', 'warn');
      return;
    }
    if (currentView !== 'chat') navigate('chat');
    state.chat.push({ role: 'user', text: q, time: nowTime() });
    pendingQuery = q;
    renderCurrent({ scroll: true });

    setTimeout(async () => {
      let result;
      try {
        result = E.retrieveAnswer(q, getIndex(), { minScore: state.strictMode ? 7.5 : 4.2, topK: 4 });
        if (state.llmSettings.mode === 'remote') {
          try {
            result = await E.callRemoteLLM(q, result, { ...state.llmSettings, apiKey: sessionApiKey });
          } catch (apiErr) {
            result.remoteError = apiErr.message || String(apiErr);
            toast('远程模型调用未成功，已自动回退到本地离线引擎：' + result.remoteError.slice(0, 50), 'warn');
          }
        }
      } catch (err) {
        result = { grounded: false, answerText: '检索处理出现异常：' + (err.message || err), points: [], citations: [], confidence: 0, latencyMs: 0 };
      }
      pendingQuery = '';
      state.chat.push({ role: 'assistant', result, time: nowTime() });
      if (state.chat.length > 40) state.chat = state.chat.slice(-40);
      state.lastEvidence = result;
      if (result.category && result.grounded) {
        state.mastery[result.category] = Math.min(100, Math.round((state.mastery[result.category] || 0) * 0.985 + 1));
      }
      recordActivity(1);
      saveState();
      if (currentView === 'chat') renderCurrent({ scroll: true });
      else updateChrome();
    }, 210);
  }

  function openDocPreview(docId, highlightChunkId = '') {
    const doc = getAllDocs().find(d => d.id === docId);
    if (!doc) { toast('未找到该讲义（可能已被删除）。', 'warn'); return; }
    const docChunks = E.chunkDocuments([{ ...doc, enabled: true }], { maxLen: state.chunkSize || 460 });
    const sum = E.summarizeText(doc.content, 3);
    const html = `
      <div class="flex-wrap" style="margin-bottom:12px">${V.categoryTag(doc.category)}<span class="tag">${E.escapeHTML(doc.source || '课程讲义')}</span><span class="tag">${doc.content.length} 字 · ${docChunks.length} 个检索块</span></div>
      <div class="note-box" style="margin-bottom:16px"><strong>内容速览摘要：</strong>${E.escapeHTML(sum.summary)}</div>
      <div style="margin-bottom:10px;font-weight:700;font-size:13px">分段原文（检索与引用以以下段落为单位）</div>
      ${docChunks.map((c, i) => `<div class="chunk-box" id="preview-chunk-${c.id}" style="${highlightChunkId === c.id ? 'border-color:var(--primary);background:var(--primary-soft)' : ''}"><div class="row-between" style="margin-bottom:6px"><span class="pill pill-green">块 #${i + 1} · ${c.length} 字</span><span class="muted-sm">来源：${E.escapeHTML(doc.title)}</span></div><div style="white-space:pre-wrap;line-height:1.75">${E.escapeHTML(c.text)}</div></div>`).join('')}
      <div class="row-between" style="margin-top:16px;flex-wrap:wrap">
        <label class="switch-label"><input type="checkbox" data-modal-doc-toggle="${E.escapeHTML(doc.id)}" ${doc.enabled !== false ? 'checked' : ''}><span class="switch-ui"></span><span>纳入知识库检索</span></label>
        <div class="flex-wrap"><button class="btn btn-secondary btn-sm" data-action="ask-about-doc" data-doc="${E.escapeHTML(doc.id)}" data-title="${E.escapeHTML(doc.title)}">就此讲义提问</button><button class="btn btn-primary btn-sm" data-action="close-modal">完成</button></div>
      </div>`;
    openModal(doc.title, html, true);
    if (highlightChunkId) setTimeout(() => {
      const el = document.getElementById('preview-chunk-' + highlightChunkId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
  }

  /* ---------------- 文件与资料管理 ---------------- */
  function guessCategory(text) {
    const lower = text.toLowerCase();
    const hints = {
      basics: ['人工智能', '图灵', '符号主义', '专家系统', '搜索'],
      ml: ['过拟合', '机器学习', '监督', '回归', '分类', '正则'],
      dl: ['神经网络', '反向传播', '卷积', '梯度', 'transformer'],
      nlp: ['文本', '分词', '词向量', '自然语言', '语言模型', 'tf-idf'],
      cv: ['图像', '视觉', '目标检测', '像素', 'iou'],
      llm: ['大模型', 'llm', 'rag', '提示词', '幻觉', '预训练', 'token'],
      ethics: ['隐私', '伦理', '偏见', '公平', '诚信'],
      eval: ['准确率', '精确率', '召回率', '推荐', '测试', '延迟']
    };
    let best = 'ml', bestScore = 0;
    Object.keys(hints).forEach(k => {
      let score = 0;
      hints[k].forEach(w => { if (lower.includes(w)) score += 2; });
      if (score > bestScore) { bestScore = score; best = k; }
    });
    return best;
  }

  function extractTags(text, category) {
    const knownTags = Array.from(new Set(D.DOCUMENTS.flatMap(d => d.tags).concat(D.CONCEPT_GUIDES.map(g => g.match[0]))));
    const low = text.toLowerCase();
    const hits = knownTags.filter(t => t.length >= 2 && low.includes(t.toLowerCase())).slice(0, 5);
    return hits.length ? hits : [V.catById(category).short, '个人笔记'];
  }

  function normalizeImport(title, content, meta = {}) {
    const cleanContent = String(content || '').replace(/\r\n/g, '\n').trim();
    const category = meta.category && D.CATEGORIES.some(c => c.id === meta.category) ? meta.category : guessCategory(title + ' ' + cleanContent.slice(0, 600));
    return {
      id: 'custom-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      title: String(title || '未命名资料').slice(0, 80),
      category, level: '个人资料',
      source: meta.source || '个人上传资料',
      tags: Array.isArray(meta.tags) ? meta.tags.slice(0, 8) : extractTags(cleanContent, category),
      content: cleanContent, custom: true, enabled: true,
      createdAt: new Date().toISOString()
    };
  }

  async function handleFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const added = [], skipped = [];
    for (const file of files) {
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      if (!['txt', 'md', 'markdown', 'json', 'csv'].includes(ext)) { skipped.push(`${file.name}（格式不支持）`); continue; }
      if (file.size > 2 * 1024 * 1024) { skipped.push(`${file.name}（超过 2MB）`); continue; }
      try {
        const text = await file.text();
        if (!text.trim()) { skipped.push(`${file.name}（空文件）`); continue; }
        if (ext === 'json') {
          try {
            const parsed = JSON.parse(text);
            if (Array.isArray(parsed)) {
              parsed.slice(0, 20).forEach((item, idx) => {
                if (item && item.content) added.push(normalizeImport(item.title || `${file.name} #${idx + 1}`, item.content, item));
              });
              continue;
            } else if (parsed && parsed.content) {
              added.push(normalizeImport(parsed.title || file.name, parsed.content, parsed));
              continue;
            }
          } catch (_) { /* 非标准 JSON 按普通文本处理 */ }
        }
        const baseTitle = file.name.replace(/\.[^.]+$/, '');
        added.push(normalizeImport(baseTitle, text));
      } catch (e) { skipped.push(`${file.name}（读取失败）`); }
    }
    if (added.length) {
      state.customDocs.push(...added);
      rebuildKnowledge(); saveState();
      toast(`成功导入 ${added.length} 份资料，已加入检索索引与动态组卷题库！`);
      if (currentView === 'sources') renderCurrent(); else navigate('sources');
    }
    if (skipped.length) toast(`部分文件未导入：${skipped.join('、')}`, 'warn');
  }

  function toggleDoc(docId, forceValue) {
    const custom = state.customDocs.find(d => d.id === docId);
    const curEnabled = custom ? custom.enabled !== false : !state.disabledBuiltinIds.includes(docId);
    const next = typeof forceValue === 'boolean' ? forceValue : !curEnabled;
    if (custom) custom.enabled = next;
    else if (next) state.disabledBuiltinIds = state.disabledBuiltinIds.filter(id => id !== docId);
    else if (!state.disabledBuiltinIds.includes(docId)) state.disabledBuiltinIds.push(docId);
    rebuildKnowledge(); saveState(); updateChrome();
  }

  /* ---------------- 智能测评 ---------------- */
  function startTimer() {
    clearInterval(quizTimer);
    quizTimer = setInterval(() => {
      if (quiz && !quiz.submitted && quizStage === 'running') {
        quiz.elapsed++;
        const el = document.getElementById('quizTimer');
        if (el) el.textContent = `${String(Math.floor(quiz.elapsed / 60)).padStart(2, '0')}:${String(quiz.elapsed % 60).padStart(2, '0')}`;
      }
    }, 1000);
  }

  function startQuiz(options = {}) {
    let questions;
    if (options.questions) {
      questions = JSON.parse(JSON.stringify(options.questions)).slice(0, 20).map((q, i) => ({ ...q, displayNo: i + 1 }));
    } else {
      if (!quizConfig.categories.length) { toast('请至少选择一个知识模块。', 'warn'); return; }
      if (!quizConfig.difficulties.length) { toast('请至少选择一个难度。', 'warn'); return; }
      if (!quizConfig.types.length) { toast('请至少选择一种题型。', 'warn'); return; }
      questions = E.generateQuiz(quizConfig, getChunks());
    }
    if (!questions.length) { toast('当前筛选条件下没有可生成的题目，请扩大范围。', 'warn'); return; }
    quiz = { questions, index: 0, answers: {}, flags: {}, elapsed: 0, submitted: false, results: {}, correctCount: 0, avgScore: 0, resultFilter: 'all' };
    quizStage = 'running';
    startTimer();
    navigate('quiz');
    recordActivity(1); saveState();
  }

  function syncCurrentAnswer() {
    if (!quiz || quiz.submitted) return;
    const q = quiz.questions[quiz.index];
    if (!q) return;
    const input = document.getElementById('shortAnswerInput');
    if (input && q.type === 'short') quiz.answers[q.id] = input.value;
  }

  function finishQuiz() {
    syncCurrentAnswer();
    clearInterval(quizTimer);
    let scoreSum = 0, correctCount = 0;
    const catScores = {};
    quiz.questions.forEach(q => {
      const r = E.gradeQuestion(q, quiz.answers[q.id]);
      quiz.results[q.id] = r;
      scoreSum += r.score;
      if (r.correct) correctCount++;
      if (!catScores[q.category]) catScores[q.category] = [];
      catScores[q.category].push(r.score);

      const wbId = 'wb-' + hashCode(q.question);
      const existing = state.wrongBook.find(w => w.id === wbId);
      const ansText = quiz.answers[q.id] === undefined || quiz.answers[q.id] === ''
        ? '未作答'
        : (q.type === 'short' ? String(quiz.answers[q.id]) : (q.options[Number(quiz.answers[q.id])] || String(quiz.answers[q.id])));
      if (!r.correct) {
        if (existing) { existing.wrongCount++; existing.lastAt = nowFull(); existing.mastered = false; existing.lastAnswer = ansText; existing.question = q; }
        else state.wrongBook.unshift({ id: wbId, question: q, wrongCount: 1, lastAt: nowFull(), mastered: false, lastAnswer: ansText });
      } else if (existing) {
        existing.mastered = true; existing.lastAt = nowFull(); existing.lastAnswer = ansText;
      }
    });
    Object.keys(catScores).forEach(cat => {
      const avg = catScores[cat].reduce((a, b) => a + b, 0) / catScores[cat].length;
      const old = state.mastery[cat] || 0;
      const weight = state.demoProfile ? 0.65 : 0.28;
      state.mastery[cat] = Math.round(old * (1 - weight) + avg * weight);
    });
    state.demoProfile = false;
    quiz.avgScore = Math.round(scoreSum / quiz.questions.length);
    quiz.correctCount = correctCount;
    quiz.submitted = true;
    state.history.unshift({ time: nowFull(), count: quiz.questions.length, avgScore: quiz.avgScore, correctCount, durationSec: quiz.elapsed });
    if (state.history.length > 40) state.history.length = 40;
    quizStage = 'result';
    recordActivity(quiz.questions.length); saveState();
    closeModal();
    renderCurrent();
    toast(`批改完成：平均分 ${quiz.avgScore} 分，${correctCount}/${quiz.questions.length} 题达标，错题与画像已更新！`);
  }

  /* ---------------- AI 档案下载 ---------------- */
  function buildPromptsMarkdown() {
    const lines = [
      '# 《人工智能导论》课程设计 · 关键提示词与人机协作记录', '',
      `- 项目题目：知源智学——基于检索增强与自适应测评的课程智能学习助手`,
      `- 导出时间：${nowFull()}`,
      '- 开发辅助工具：WorkBuddy（AI 编程与对话助手，模型标识 Kimi-K3.2-Flash）',
      '- 本地引擎说明：网站默认问答使用自研 BM25 统计检索 + 同义词扩展 + 规则要点评分，不依赖外部大模型；可选 OpenAI 兼容 API。', '',
      '## 一、分轮次关键提示词与迭代记录', ''
    ];
    D.PROMPT_ITERATIONS.forEach((it, i) => {
      lines.push(`### ${it.round}：${it.goal}`, '', `- **记录性质**：${it.kind === 'original' ? '逐字原始用户指令' : '按真实开发环节整理的复现提示词（非逐字聊天转录）'}`, `- **使用工具**：${it.tool}`, '', '**提示词内容：**', '', '```text', it.prompt, '```', '',
        `- **AI 初版问题**：${it.problem}`, `- **人工判断与调整**：${it.action}`, `- **验证结果**：${it.result}`, '');
      void i;
    });
    lines.push('## 二、RAG 远程大模型约束提示词模板（可选 API 模式）', '', '```text',
      '你是《人工智能导论》课程的严谨助教。必须仅依据给定资料回答问题，不得编造事实、数据或参考文献。',
      '1. 先给简明结论，再用 3 个要点展开；',
      '2. 在观点后用 [1]、[2] 标注对应资料编号；',
      '3. 若资料不足以支持结论，明确说“当前资料不足以回答”；',
      '4. 面向初学者表达，控制在 450 字内。', '```', '',
      '## 三、本机学习过程中的真实提问摘录', '');
    const userMsgs = state.chat.filter(m => m.role === 'user').slice(-15);
    lines.push(...(userMsgs.length ? userMsgs.map((m, i) => `${i + 1}. ${m.text}`) : ['（尚未在本机发起对话提问）']));
    lines.push('', '## 四、学术诚信与责任边界', '', '学生本人对选题判断、测试真实性、参考资料核验与最终结论负责。AI 生成代码均经过本地运行、自动化断言与界面验证。');
    return lines.join('\n');
  }

  function buildProfileMarkdown() {
    const rows = D.CATEGORIES.map(c => `| ${c.name} | ${state.mastery[c.id] || 0}% |`);
    const plans = state.reviewPlan.map(p => `- [${p.done ? 'x' : ' '}] ${p.title}（${p.meta}）`);
    return `# 个人学习画像报告\n\n- 学生昵称：${state.userName}\n- 导出时间：${nowFull()}\n- 数据说明：${state.demoProfile ? '含演示基线数据' : '基于真实测评与问答记录更新'}\n\n## 一、八维掌握度\n\n| 模块 | 掌握度 |\n| --- | --- |\n${rows.join('\n')}\n\n## 二、复习计划\n\n${plans.join('\n')}\n\n## 三、错题概况\n\n- 错题收录：${state.wrongBook.length} 道；未掌握：${state.wrongBook.filter(w => !w.mastered).length} 道\n- 测评次数：${state.history.length} 次\n\n> 由「知源智学」本地生成。AI 学习分析仅供参考，最终学习判断请结合自身实际。\n`;
  }

  /* ---------------- 全局搜索 ---------------- */
  function openGlobalSearch() {
    openModal('全局搜索', `<input class="input" id="globalSearchInput" placeholder="输入关键词，例如：过拟合、RAG、召回率…" autocomplete="off"><div id="globalSearchResults" style="margin-top:14px"></div>`);
    updateGlobalSearch('');
    setTimeout(() => document.getElementById('globalSearchInput')?.focus(), 60);
  }

  function updateGlobalSearch(kw) {
    const box = document.getElementById('globalSearchResults');
    if (!box) return;
    const q = String(kw || '').trim().toLowerCase();
    const docs = D.DOCUMENTS.filter(d => !q || (d.title + ' ' + d.tags.join(' ') + ' ' + d.content).toLowerCase().includes(q)).slice(0, 6);
    const qs = D.QUESTION_BANK.filter(x => q && (x.question + ' ' + x.explanation).toLowerCase().includes(q)).slice(0, 5);
    box.innerHTML = `
      <div class="eyebrow" style="margin-bottom:4px">课程讲义（${docs.length}）</div>
      ${docs.map(d => `<button class="search-result-item" data-action="search-open-doc" data-doc="${d.id}"><span class="ref-index">文</span><div><strong style="font-size:13px;display:block">${E.escapeHTML(d.title)}</strong><span class="muted-sm">${E.escapeHTML(d.tags.slice(0, 4).join(' · '))}</span></div></button>`).join('') || '<div class="muted-sm" style="padding:8px">无匹配讲义</div>'}
      ${q ? `<div class="eyebrow" style="margin:10px 0 4px">相关题目（${qs.length}）</div>${qs.map(x => `<button class="search-result-item" data-action="search-open-question" data-qid="${x.id}"><span class="ref-index">题</span><div><strong style="font-size:13px;display:block;line-height:1.5">${E.escapeHTML(x.question.slice(0, 60))}</strong><span class="muted-sm">${V.catById(x.category).short} · ${V.typeLabel(x.type)}</span></div></button>`).join('') || '<div class="muted-sm" style="padding:8px">无匹配题目</div>'}` : ''}`;
  }

  /* ---------------- 设置弹窗 ---------------- */
  function openSettingsModal() {
    const s = state.llmSettings;
    openModal('学习空间与 AI 引擎设置', `
      <form id="settingsForm">
        <div class="field"><label for="setUserName">学习昵称（用于工作台问候）</label><input class="input" id="setUserName" name="userName" maxlength="16" value="${E.escapeHTML(state.userName)}"></div>
        <div class="field"><label for="setMode">问答引擎通道</label><select class="select" id="setMode" name="mode"><option value="local" ${s.mode !== 'remote' ? 'selected' : ''}>本地离线引擎（推荐演示默认使用，零密钥、快速可复现）</option><option value="remote" ${s.mode === 'remote' ? 'selected' : ''}>远程大模型 API + 本地 RAG 证据约束</option></select></div>
        <div style="background:var(--surface-soft);padding:14px;border-radius:12px;border:1px solid var(--line)">
          <div class="muted-sm" style="margin-bottom:10px">兼容 OpenAI Chat Completions 格式（DeepSeek、通义千问、Moonshot 或本地 Ollama/OpenAI 兼容服务）。跨域限制由服务提供方决定。</div>
          <div class="grid-2" style="gap:10px">
            <div class="field"><label for="setBaseUrl">API Base URL</label><input class="input" id="setBaseUrl" value="${E.escapeHTML(s.baseUrl)}" placeholder="https://api.deepseek.com/v1"></div>
            <div class="field"><label for="setModel">模型名称 Model</label><input class="input" id="setModel" value="${E.escapeHTML(s.model)}" placeholder="deepseek-chat"></div>
          </div>
          <div class="grid-2" style="gap:10px">
            <div class="field"><label for="setApiKey">API Key（仅保留内存，刷新后需重填）</label><input class="input" type="password" id="setApiKey" value="${E.escapeHTML(sessionApiKey)}" autocomplete="off" placeholder="sk-..."></div>
            <div class="field"><label for="setTemp">温度 Temperature</label><input class="input" type="number" min="0" max="1.5" step="0.1" id="setTemp" value="${s.temperature}"></div>
          </div>
          <div class="row-between"><button type="button" class="btn btn-secondary btn-sm" data-action="test-api-connection">测试连接</button><span id="apiTestStatus" class="muted-sm">未测试</span></div>
        </div>
        <div class="note-box" style="margin-top:14px">安全提示：不配置远程 API 时，网站所有问答、摘要、组卷、批改完全在本机浏览器完成，不会向任何服务器发送你的问题或资料。</div>
        <div class="row-between" style="margin-top:18px"><button type="button" class="btn btn-ghost btn-sm text-coral" data-action="clear-all-data">清除本机全部学习数据</button><div class="flex-wrap"><button type="button" class="btn btn-secondary" data-action="close-modal">取消</button><button type="submit" class="btn btn-primary">保存设置</button></div></div>
      </form>`);
  }

  function readSettingsForm() {
    return {
      mode: document.getElementById('setMode').value,
      baseUrl: document.getElementById('setBaseUrl').value.trim(),
      model: document.getElementById('setModel').value.trim(),
      apiKey: document.getElementById('setApiKey').value.trim(),
      temperature: Number(document.getElementById('setTemp').value || 0.2)
    };
  }

  /* ---------------- 动作分发 ---------------- */
  async function handleAction(action, el, event) {
    const data = el.dataset;
    switch (action) {
      case 'close-modal': closeModal(); break;
      case 'ask-prompt': navigate('chat'); sendQuestion(data.prompt); break;
      case 'start-quick-quiz':
        startQuiz({ questions: E.generateQuiz({ categories: D.CATEGORIES.map(c => c.id), difficulties: [1, 2, 3], types: ['single', 'judge'], count: 5 }, getChunks()) });
        break;
      case 'clear-demo':
        openModal('清空演示学习数据？', `<p class="muted" style="margin-bottom:16px">将清空演示掌握度、演示热力图与当前错题记录（不会删除已上传的个人资料），让画像从你的第一次真实测评开始记录。</p><div class="row-between"><button class="btn btn-secondary" data-action="close-modal">取消</button><button class="btn btn-primary" data-action="confirm-clear-demo">确认清空</button></div>`);
        break;
      case 'confirm-clear-demo':
        state.demoProfile = false;
        D.CATEGORIES.forEach(c => { state.mastery[c.id] = 0; });
        state.wrongBook = []; state.history = []; state.activity = {};
        saveState(); closeModal(); renderCurrent(); toast('演示学习数据已清空，现在从真实学习开始。'); break;
      case 'generate-plan': {
        const weak = D.CATEGORIES.map(c => ({ ...c, v: state.mastery[c.id] || 0 })).sort((a, b) => a.v - b.v);
        state.reviewPlan = [
          { id: 'g1-' + Date.now(), title: `${weak[0].short}：速问 2 个核心概念并核对讲义原文`, meta: '预计 15 分钟 · 当前最薄弱模块', category: weak[0].id, done: false },
          { id: 'g2-' + Date.now(), title: `${weak[1].short}：完成 5 题针对性组卷`, meta: '预计 12 分钟 · 查漏补缺', category: weak[1].id, done: false },
          { id: 'g3-' + Date.now(), title: `${weak[2].short}：错题闭卷复述与重做`, meta: '预计 10 分钟 · 间隔重复', category: weak[2].id, done: false },
          { id: 'g4-' + Date.now(), title: '混合复习：完成一组跨模块 5 题快测', meta: '预计 10 分钟 · 综合迁移', category: '', done: false }
        ];
        saveState(); renderCurrent(); toast('已按你的薄弱项重新生成今日复习计划！'); break;
      }
      case 'toggle-plan': {
        const p = state.reviewPlan.find(x => x.id === data.id);
        if (p) { p.done = !p.done; if (p.done) recordActivity(1); saveState(); renderCurrent(); }
        break;
      }
      case 'citation-focus': {
        renderEvidence(state);
        const card = document.getElementById('evidence-card-' + data.ref);
        if (card) {
          card.classList.add('highlight');
          card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTimeout(() => card.classList.remove('highlight'), 2200);
        }
        break;
      }
      case 'open-source-preview': openDocPreview(data.doc, data.chunk); break;
      case 'ask-about-doc': closeModal(); navigate('chat'); sendQuestion(`请概括讲义《${data.title}》的核心考点，并列出 3 个容易混淆的点`); break;
      case 'chat-feedback': {
        const m = state.chat[Number(data.idx)];
        if (m) { m.feedback = data.value; saveState(); renderCurrent({ scroll: false }); toast(data.value === 'up' ? '感谢反馈，已记录这条正向评价。' : '感谢指出问题！建议点击上方引用查看原文，或换个更具体的问法。'); }
        break;
      }
      case 'copy-answer': {
        const m = state.chat[Number(data.idx)];
        if (m && m.result) {
          const text = m.result.remoteContent || `${m.result.lead || m.result.answerText}\n\n${(m.result.points || []).join('\n')}\n\n引用：\n${(m.result.citations || []).map(c => `[${c.refNumber}] ${c.title}`).join('\n')}`;
          copyText(text);
        }
        break;
      }
      case 'start-quiz': startQuiz(); break;
      case 'start-wrong-quiz': {
        const list = state.wrongBook.filter(w => !w.mastered).slice(0, 15).map(w => w.question);
        if (!list.length) { toast('太棒了，当前没有未掌握的错题！'); break; }
        startQuiz({ questions: list }); break;
      }
      case 'practice-wrong': {
        const item = state.wrongBook.find(w => w.id === data.id);
        if (item) startQuiz({ questions: [item.question] });
        break;
      }
      case 'go-wrongbook': quizStage = 'wrongbook'; navigate('quiz'); break;
      case 'back-to-quiz-setup': quiz = null; quizStage = 'setup'; clearInterval(quizTimer); renderCurrent(); break;
      case 'reset-quiz-config': quizConfig = { categories: D.CATEGORIES.map(c => c.id), difficulties: [1, 2, 3], types: ['single', 'judge', 'short'], count: 5, includeCustom: true }; saveState(); renderCurrent(); break;
      case 'select-all-cats':
        quizConfig.categories = quizConfig.categories.length === D.CATEGORIES.length ? [] : D.CATEGORIES.map(c => c.id);
        saveState(); renderCurrent(); break;
      case 'set-quiz-count': quizConfig.count = Number(data.count); saveState(); renderCurrent(); break;
      case 'select-option': {
        if (!quiz) break;
        syncCurrentAnswer(); quiz.answers[quiz.questions[quiz.index].id] = Number(data.value);
        V.renderQuiz(ctx); break;
      }
      case 'quiz-jump': syncCurrentAnswer(); if (quiz) quiz.index = Number(data.index); V.renderQuiz(ctx); break;
      case 'quiz-prev': syncCurrentAnswer(); if (quiz && quiz.index > 0) quiz.index--; V.renderQuiz(ctx); break;
      case 'quiz-next': syncCurrentAnswer(); if (quiz && quiz.index < quiz.questions.length - 1) quiz.index++; V.renderQuiz(ctx); break;
      case 'quiz-flag': if (quiz) { const id = quiz.questions[quiz.index].id; quiz.flags[id] = !quiz.flags[id]; V.renderQuiz(ctx); } break;
      case 'submit-quiz-open': {
        if (!quiz) break;
        syncCurrentAnswer();
        const un = quiz.questions.filter(q => quiz.answers[q.id] === undefined || String(quiz.answers[q.id]).trim() === '').length;
        openModal('确认交卷并智能批改？', `<p style="line-height:1.8;color:var(--ink-2)">共 ${quiz.questions.length} 题，已作答 ${quiz.questions.length - un} 题，未作答 <strong class="${un ? 'text-coral' : 'text-primary'}">${un}</strong> 题，用时 ${quiz.elapsed} 秒。<br>交卷后将立即计算分数、生成解析并更新错题本。</p><div class="row-between" style="margin-top:20px"><button class="btn btn-secondary" data-action="close-modal">继续检查</button><button class="btn btn-primary" data-action="confirm-submit-quiz">确认交卷</button></div>`);
        break;
      }
      case 'confirm-submit-quiz': finishQuiz(); break;
      case 'quit-quiz-open':
        openModal('退出本次测评？', `<p class="muted">尚未交卷，本次作答不会计入学习画像（已存在的错题记录不受影响）。</p><div class="row-between" style="margin-top:20px"><button class="btn btn-secondary" data-action="close-modal">继续答题</button><button class="btn btn-danger-soft" data-action="confirm-quit-quiz">确认退出</button></div>`);
        break;
      case 'confirm-quit-quiz': clearInterval(quizTimer); quiz = null; quizStage = 'setup'; closeModal(); renderCurrent(); break;
      case 'quiz-filter': if (quiz) quiz.resultFilter = data.filter; renderCurrent(); break;
      case 'wrong-filter': wrongFilter = data.filter; renderCurrent(); break;
      case 'remove-wrong': state.wrongBook = state.wrongBook.filter(w => w.id !== data.id); saveState(); renderCurrent(); toast('已从错题本移除。'); break;
      case 'master-wrong': { const w = state.wrongBook.find(x => x.id === data.id); if (w) w.mastered = true; saveState(); renderCurrent(); break; }
      case 'export-quiz-result': {
        if (!quiz || !quiz.submitted) break;
        const lines = [`# 知源智学测评报告\n\n- 时间：${nowFull()}\n- 平均分：${quiz.avgScore}\n- 达标题数：${quiz.correctCount}/${quiz.questions.length}\n- 用时：${quiz.elapsed} 秒\n`];
        quiz.questions.forEach((q, i) => {
          const r = quiz.results[q.id];
          const ua = quiz.answers[q.id];
          lines.push(`\n## ${i + 1}. ${q.question}\n\n- 题型：${V.typeLabel(q.type)} | 得分：${r.score}\n- 我的作答：${q.type === 'short' ? (ua || '未作答') : (ua !== undefined ? q.options[Number(ua)] : '未作答')}\n- 正确答案/参考：${q.type === 'short' ? q.reference : q.options[q.answerIndex]}\n- 解析：${q.explanation}\n`);
        });
        downloadText(`测评报告_${new Date().toISOString().slice(0, 10)}.md`, lines.join('\n'), 'text/markdown;charset=utf-8');
        toast('测评报告已导出为 Markdown。'); break;
      }
      case 'start-category-quiz': {
        const cat = data.cat;
        startQuiz({ questions: E.generateQuiz({ categories: [cat], difficulties: [1, 2, 3], types: ['single', 'judge', 'short'], count: 5 }, getChunks()) });
        break;
      }
      case 'ask-weakness': {
        const weak = D.CATEGORIES.map(c => ({ ...c, v: state.mastery[c.id] || 0 })).sort((a, b) => a.v - b.v)[0];
        navigate('chat');
        sendQuestion(`${weak.name}里最容易考的核心概念是什么？请给我入门讲解`);
        break;
      }
      case 'export-profile': downloadText('个人学习画像报告.md', buildProfileMarkdown(), 'text/markdown;charset=utf-8'); toast('学习画像报告已导出。'); break;
      case 'trigger-upload': document.getElementById('fileInput').click(); break;
      case 'paste-source-open':
        openModal('粘贴文本添加知识资料', `
          <form id="addDocForm">
            <div class="grid-2" style="gap:12px">
              <div class="field"><label for="docTitleInput">资料标题</label><input class="input" id="docTitleInput" required maxlength="80" placeholder="例如：第 7 章 机器学习复习笔记"></div>
              <div class="field"><label for="docCatInput">所属知识模块</label><select class="select" id="docCatInput">${D.CATEGORIES.map(c => `<option value="${c.id}">${E.escapeHTML(c.name)}</option>`).join('')}</select></div>
            </div>
            <div class="grid-2" style="gap:12px">
              <div class="field"><label for="docTagsInput">标签（逗号分隔，可留空自动提取）</label><input class="input" id="docTagsInput" placeholder="过拟合, 正则化"></div>
              <div class="field"><label for="docSourceInput">来源备注</label><input class="input" id="docSourceInput" value="个人课堂笔记"></div>
            </div>
            <div class="field"><label for="docContentInput">正文内容（不少于 40 字）</label><textarea class="textarea" id="docContentInput" style="min-height:210px" required placeholder="把老师的课件笔记或自己整理的复习资料粘贴到这里…"></textarea><div class="field-hint">导入后自动切块并加入 BM25 索引，也会生成资料挖空题。</div></div>
            <div class="row-between"><span class="muted-sm">资料只保存在当前浏览器 localStorage</span><div class="flex-wrap"><button type="button" class="btn btn-secondary" data-action="close-modal">取消</button><button type="submit" class="btn btn-primary">保存并加入知识库</button></div></div>
          </form>`);
        break;
      case 'export-sources': {
        const out = state.customDocs.length ? state.customDocs : D.DOCUMENTS;
        downloadText(`知源智学知识库_${state.customDocs.length ? '自定义资料' : '内置讲义'}.json`, JSON.stringify(out, null, 2), 'application/json;charset=utf-8');
        toast(state.customDocs.length ? '已导出你的自定义资料 JSON（可再次导入）。' : '当前未添加自定义资料，已导出内置讲义示例 JSON。');
        break;
      }
      case 'delete-doc':
        openModal('删除这份自定义资料？', `<p class="muted">删除后它将立即从检索索引和动态组卷中移除，此操作不可撤销。</p><div class="row-between" style="margin-top:18px"><button class="btn btn-secondary" data-action="close-modal">取消</button><button class="btn btn-danger-soft" data-action="confirm-delete-doc" data-id="${E.escapeHTML(data.id)}">确认删除</button></div>`);
        break;
      case 'confirm-delete-doc':
        state.customDocs = state.customDocs.filter(d => d.id !== data.id);
        rebuildKnowledge(); saveState(); closeModal(); renderCurrent(); toast('资料已删除，检索索引已重建。'); break;
      case 'run-summary': {
        const txt = document.getElementById('summaryInput')?.value || '';
        const s = E.summarizeText(txt, 3);
        const box = document.getElementById('summaryResult');
        if (box) {
          if (!s.summary) { box.textContent = '请先粘贴一段有效文本再生成摘要。'; break; }
          box.innerHTML = `<div class="row-between" style="margin-bottom:8px"><strong style="color:var(--ink)">摘要结果（压缩率 ${s.compression}%）</strong><button class="link-btn" data-action="copy-summary">复制摘要</button></div><p style="color:var(--ink);line-height:1.8">${E.escapeHTML(s.summary)}</p><div class="flex-wrap" style="margin-top:12px">${s.keywords.map(k => `<span class="tag">${E.escapeHTML(k)}</span>`).join('')}</div>`;
          box.dataset.plainSummary = s.summary;
        }
        break;
      }
      case 'copy-summary': copyText(document.getElementById('summaryResult')?.dataset.plainSummary || ''); break;
      case 'set-archive-tab': archiveTab = data.tab; renderCurrent({ keepScroll: true }); break;
      case 'copy-prompt': copyText(D.PROMPT_ITERATIONS[Number(data.index)]?.prompt || ''); break;
      case 'run-prompt-lab':
        promptLabResult = { query: '什么是过拟合，如何缓解？', result: E.retrieveAnswer('什么是过拟合，如何缓解？', getIndex(), { minScore: state.strictMode ? 7.5 : 4.2 }) };
        renderCurrent({ keepScroll: true });
        document.getElementById('archiveContent').scrollIntoView({ behavior: 'smooth', block: 'start' });
        break;
      case 'build-prompt': {
        const role = document.getElementById('pbRole').value.trim() || '课程助教';
        const task = document.getElementById('pbTask').value.trim() || '解释指定概念';
        const aud = document.getElementById('pbAudience').value.trim() || '大学初学者';
        const fmt = document.getElementById('pbFormat').value.trim() || '分点列出';
        const con = document.getElementById('pbConstraints').value.trim() || '不编造引用';
        document.getElementById('builderOutput').textContent = `你是${role}。请完成以下任务：${task}。\n目标受众：${aud}（请按受众的知识基础调整类比与术语解释）。\n输出格式：${fmt}。\n质量与边界约束：${con}。\n回答完成后，请自检是否每条结论都有明确依据，并列出 1 个可以检验读者是否理解的思考题。`;
        toast('已生成结构化提示词，可点击右下角复制。');
        break;
      }
      case 'run-tests': {
        el.disabled = true;
        el.innerHTML = '正在运行断言…';
        await new Promise(r => setTimeout(r, 60));
        const t0 = performance.now();
        lastTestResult = E.runAcceptanceTests(state.customDocs);
        const wallMs = (performance.now() - t0).toFixed(2);
        state.lastTestSummary = { ...lastTestResult, tests: undefined };
        state.lastTestSummary.wallMs = Number(wallMs);
        saveState();
        archiveTab = 'tests';
        if (currentView !== 'archive') navigate('archive'); else renderCurrent();
        toast(`测试完成：${lastTestResult.passed}/${lastTestResult.total} 通过（通过率 ${lastTestResult.passRate}%）`, lastTestResult.passRate === 100 ? '' : 'warn');
        break;
      }
      case 'export-tests':
        if (lastTestResult) downloadText(`知源智学测试报告_${Date.now()}.json`, JSON.stringify(lastTestResult, null, 2), 'application/json;charset=utf-8');
        toast('测试报告 JSON 已导出。'); break;
      case 'download-prompts': downloadText('关键提示词与人机协作记录.md', buildPromptsMarkdown(), 'text/markdown;charset=utf-8'); toast('关键提示词记录已下载。'); break;
      case 'print-archive': window.print(); break;
      case 'test-api-connection': {
        const cfg = readSettingsForm();
        const status = document.getElementById('apiTestStatus');
        status.textContent = '正在请求模型接口…';
        status.style.color = 'var(--muted)';
        try {
          const res = await E.callRemoteLLM('请只回复“连接成功”四个字。', { citations: [] }, { ...cfg, maxTokens: 30, timeoutSec: 25 });
          status.textContent = `连接成功（${res.latencyMs} ms）：${(res.remoteContent || '').slice(0, 30)}`;
          status.style.color = 'var(--primary)';
        } catch (err) {
          status.textContent = '连接失败：' + (err.message || err);
          status.style.color = 'var(--coral)';
        }
        break;
      }
      case 'clear-all-data':
        openModal('清除本机全部学习数据？', `<p class="muted">这会删除自定义资料、错题、对话、学习画像与测试摘要，恢复到首次打开的状态。此操作不可撤销。</p><div class="row-between" style="margin-top:18px"><button class="btn btn-secondary" data-action="close-modal">取消</button><button class="btn btn-danger-soft" data-action="confirm-clear-all">确认全部清除</button></div>`);
        break;
      case 'confirm-clear-all':
        localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(STORAGE_KEY + '_quiz');
        state = defaultState(); quiz = null; quizStage = 'setup'; sessionApiKey = ''; quizConfig = { categories: D.CATEGORIES.map(c => c.id), difficulties: [1, 2, 3], types: ['single', 'judge', 'short'], count: 5, includeCustom: true };
        rebuildKnowledge(); closeModal(); navigate('dashboard'); toast('已恢复初始状态。'); break;
      case 'search-open-doc': closeModal(); navigate('sources'); openDocPreview(data.doc); break;
      case 'search-open-question': {
        const q = D.QUESTION_BANK.find(x => x.id === data.qid);
        if (!q) break;
        openModal('题目速查与解析', `<div class="flex-wrap" style="margin-bottom:12px">${V.categoryTag(q.category)}<span class="tag">${V.typeLabel(q.type)}</span></div><h4 style="font-size:16px;line-height:1.6;white-space:pre-line;margin-bottom:12px">${E.escapeHTML(q.question)}</h4><div class="note-box" style="margin-bottom:12px"><strong>${q.type === 'short' ? '参考要点' : '正确答案'}</strong><br>${E.escapeHTML(q.type === 'short' ? q.reference : q.options[q.answerIndex])}</div><p style="font-size:13px;color:var(--ink-2)">${E.escapeHTML(q.explanation)}</p><div class="row-between" style="margin-top:16px"><button class="btn btn-secondary btn-sm" data-action="open-source-preview" data-doc="${q.sourceDocId}">查看来源讲义</button><button class="btn btn-primary btn-sm" data-action="close-modal">关闭</button></div>`);
        break;
      }
      default: break;
    }
    void event;
  }

  function copyText(text) {
    if (!text) return;
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => toast('已复制到剪贴板。')).catch(() => fallbackCopy(text));
    } else fallbackCopy(text);
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('已复制到剪贴板。'); } catch (_) { toast('当前浏览器限制复制，请手动选择文本。', 'warn'); }
    ta.remove();
  }

  /* ---------------- 事件绑定 ---------------- */
  document.addEventListener('click', e => {
    const navBtn = e.target.closest('.nav-item[data-view]');
    if (navBtn) { navigate(navBtn.getAttribute('data-view')); return; }
    const goBtn = e.target.closest('[data-go]');
    if (goBtn) { navigate(goBtn.getAttribute('data-go')); return; }
    const settingsBtn = e.target.closest('[data-open-settings]');
    if (settingsBtn) { openSettingsModal(); return; }
    const actEl = e.target.closest('[data-action]');
    if (actEl) {
      if (actEl.tagName === 'A') e.preventDefault();
      handleAction(actEl.dataset.action, actEl, e);
      return;
    }
    if (e.target.id === 'modalBackdrop') closeModal();
    if (e.target.id === 'closeModalBtn') closeModal();
  });

  document.getElementById('openSidebar').addEventListener('click', openMobileSidebar);
  document.getElementById('closeSidebar').addEventListener('click', closeMobileSidebar);
  document.getElementById('sidebarBackdrop').addEventListener('click', closeMobileSidebar);
  document.getElementById('themeToggle').addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark'; saveState(); updateChrome();
  });
  document.getElementById('topQuickAsk').addEventListener('click', () => { navigate('chat'); setTimeout(() => document.getElementById('chatInput').focus(), 200); });
  document.getElementById('globalSearchBtn').addEventListener('click', openGlobalSearch);
  document.getElementById('attachSourceBtn').addEventListener('click', () => document.getElementById('fileInput').click());
  document.getElementById('clearChatBtn').addEventListener('click', () => {
    if (!state.chat.length) { toast('当前对话已经是空的。'); return; }
    openModal('清空当前对话记录？', `<p class="muted">仅清空聊天消息，不会删除错题、掌握度或个人资料。</p><div class="row-between" style="margin-top:18px"><button class="btn btn-secondary" data-action="close-modal">取消</button><button class="btn btn-primary" id="confirmClearChatBtn">确认清空</button></div>`);
    setTimeout(() => document.getElementById('confirmClearChatBtn')?.addEventListener('click', () => {
      state.chat = []; state.lastEvidence = null; saveState(); closeModal(); renderCurrent(); toast('对话已清空。');
    }), 0);
  });

  document.getElementById('fileInput').addEventListener('change', e => {
    handleFiles(e.target.files); e.target.value = '';
  });

  document.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('[data-quiz-cat]')) {
      const id = t.getAttribute('data-quiz-cat');
      if (t.checked) quizConfig.categories = Array.from(new Set([...quizConfig.categories, id]));
      else quizConfig.categories = quizConfig.categories.filter(c => c !== id);
      saveState(); V.renderQuiz(ctx);
    } else if (t.matches('[data-quiz-diff]')) {
      const d = Number(t.getAttribute('data-quiz-diff'));
      if (t.checked) quizConfig.difficulties = Array.from(new Set([...quizConfig.difficulties, d]));
      else quizConfig.difficulties = quizConfig.difficulties.filter(x => x !== d);
      saveState(); V.renderQuiz(ctx);
    } else if (t.matches('[data-quiz-type]')) {
      const type = t.getAttribute('data-quiz-type');
      if (t.checked) quizConfig.types = Array.from(new Set([...quizConfig.types, type]));
      else quizConfig.types = quizConfig.types.filter(x => x !== type);
      saveState(); V.renderQuiz(ctx);
    } else if (t.id === 'includeCustomToggle') {
      quizConfig.includeCustom = t.checked; saveState();
    } else if (t.matches('[data-doc-toggle]')) {
      toggleDoc(t.getAttribute('data-doc-toggle'), t.checked); renderCurrent(); toast(t.checked ? '该资料已启用并加入检索。' : '该资料已停用，检索时不再引用。');
    } else if (t.matches('[data-modal-doc-toggle]')) {
      toggleDoc(t.getAttribute('data-modal-doc-toggle'), t.checked); toast(t.checked ? '已启用该讲义。' : '已停用该讲义。');
    } else if (t.id === 'guidedModeToggle') {
      state.guidedMode = t.checked; saveState(); renderCurrent({ scroll: false }); toast(t.checked ? '启发式引导已开启：先给思考线索与提问，参考解析默认折叠。' : '已切换回直接溯源答疑模式。');
    } else if (t.id === 'strictModeToggle') {
      state.strictMode = t.checked; saveState(); toast(t.checked ? '严格溯源已开启：证据不足将拒答。' : '已开启宽松检索：阈值降低，仍展示真实检索证据。');
    } else if (t.id === 'sourceCatFilter') {
      sourceCatFilter = t.value; renderCurrent();
    } else if (t.id === 'onlyEnabledDocs') {
      sourceOnlyEnabled = t.checked; renderCurrent();
    } else if (t.id === 'chunkSizeRange') {
      state.chunkSize = Number(t.value); rebuildKnowledge(); saveState(); renderCurrent();
      toast(`最大切块长度已调整为 ${state.chunkSize} 字，索引已重建。`);
    }
  });

  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'shortAnswerInput' && quiz) {
      quiz.answers[t.getAttribute('data-question-id')] = t.value;
      const idx = quiz.questions.findIndex(q => q.id === t.getAttribute('data-question-id'));
      const dots = document.querySelectorAll('.palette-dot');
      if (dots[idx]) dots[idx].classList.toggle('answered', t.value.trim().length > 0);
    } else if (t.id === 'chatInput') {
      t.style.height = 'auto'; t.style.height = Math.min(150, t.scrollHeight) + 'px';
    } else if (t.id === 'chunkSizeRange') {
      const label = document.getElementById('chunkSizeLabel'); if (label) label.textContent = t.value;
    } else if (t.id === 'sourceSearchInput') {
      sourceFilter = t.value;
      clearTimeout(sourceSearchTimer);
      sourceSearchTimer = setTimeout(() => {
        renderCurrent();
        const next = document.getElementById('sourceSearchInput');
        if (next) { next.focus(); try { next.setSelectionRange(sourceFilter.length, sourceFilter.length); } catch (_) {} }
      }, 220);
    } else if (t.id === 'globalSearchInput') updateGlobalSearch(t.value);
  });

  document.addEventListener('submit', e => {
    if (e.target.id === 'chatForm') {
      e.preventDefault();
      const input = document.getElementById('chatInput');
      const val = input.value; input.value = ''; input.style.height = 'auto';
      sendQuestion(val);
    } else if (e.target.id === 'dashboardAskForm') {
      e.preventDefault();
      const input = document.getElementById('dashboardAskInput');
      const val = input.value; input.value = '';
      navigate('chat'); sendQuestion(val);
    } else if (e.target.id === 'settingsForm') {
      e.preventDefault();
      const cfg = readSettingsForm();
      const name = document.getElementById('setUserName').value.trim() || '同学';
      state.userName = name;
      sessionApiKey = cfg.apiKey;
      state.llmSettings = { mode: cfg.mode, baseUrl: cfg.baseUrl, model: cfg.model, temperature: cfg.temperature };
      saveState(); closeModal(); updateChrome();
      toast(cfg.mode === 'remote' ? '已切换为远程大模型 + RAG 约束模式；若接口异常会自动回退本地引擎。' : '设置已保存，当前使用离线智能引擎。');
    } else if (e.target.id === 'addDocForm') {
      e.preventDefault();
      const title = document.getElementById('docTitleInput').value.trim();
      const category = document.getElementById('docCatInput').value;
      const tagsRaw = document.getElementById('docTagsInput').value;
      const source = document.getElementById('docSourceInput').value.trim() || '个人课堂笔记';
      const content = document.getElementById('docContentInput').value.trim();
      if (content.length < 40) { toast('正文至少 40 字，太短的内容难以形成有效检索证据。', 'warn'); return; }
      const tags = tagsRaw.split(/[,，、\s]+/).map(s => s.trim()).filter(Boolean).slice(0, 8);
      state.customDocs.push(normalizeImport(title || '个人资料', content, { category, source, tags: tags.length ? tags : undefined }));
      rebuildKnowledge(); saveState(); closeModal(); navigate('sources');
      toast('资料已保存，切块索引与动态出题语料已同步更新！');
    }
  });

  // 拖拽上传
  document.addEventListener('dragover', e => {
    const zone = e.target.closest('#uploadZone');
    if (zone) { e.preventDefault(); zone.classList.add('dragover'); }
  });
  document.addEventListener('dragleave', e => {
    const zone = e.target.closest('#uploadZone');
    if (zone) zone.classList.remove('dragover');
  });
  document.addEventListener('drop', e => {
    const zone = e.target.closest('#uploadZone');
    if (zone) { e.preventDefault(); zone.classList.remove('dragover'); handleFiles(e.dataTransfer.files); }
  });

  // 全局键盘
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openGlobalSearch(); return; }
    if (e.key === 'Escape') {
      if (!document.getElementById('modalBackdrop').hidden) closeModal();
      else closeMobileSidebar();
    }
    if (e.target.id === 'chatInput' && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const val = e.target.value; e.target.value = ''; e.target.style.height = 'auto';
      sendQuestion(val);
    }
    if (e.target.id === 'uploadZone' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault(); document.getElementById('fileInput').click();
    }
  });

  window.addEventListener('hashchange', () => {
    const v = location.hash.replace('#', '');
    if (VIEW_TITLES[v] && v !== currentView) navigate(v, { keepHash: true, instant: true });
  });

  // 初始化
  V.hydrateStaticIcons();
  rebuildKnowledge();
  const initialHash = location.hash.replace('#', '');
  navigate(VIEW_TITLES[initialHash] ? initialHash : 'dashboard', { keepHash: !!VIEW_TITLES[initialHash], instant: true });

  // 自动化验收辅助句柄（便于浏览器脚本复现测试）
  window.__ZY_APP__ = {
    navigate, sendQuestion, startQuiz, runEngineTests: () => E.runAcceptanceTests(state.customDocs),
    getState: () => state, getIndex, getChunks
  };
})();
