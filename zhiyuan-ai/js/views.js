/*
 * 知源智学 · 页面渲染层
 * 所有动态用户输入均经 ZYEngine.escapeHTML 转义，避免 DOM XSS。
 */
(function (root) {
  const E = root.ZYEngine;
  const D = root.ZY_DATA;
  const esc = E.escapeHTML;

  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-7h6v7"/>',
    'message-square': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    'clipboard-check': '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 13l2 2 4-4"/>',
    radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 3v18M3 12h18m-2.4-6.4L6.4 17.6"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v7c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12v7c0 1.7 3.6 3 8 3s8-1.3 8-3v-7"/>',
    'code-branch': '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M6 8.5v7M18 8.5c0 5-6 3-6 7"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1-2.9 2.9-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.8.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.8A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.8L4.2 7 7.1 4.1l.1.1a1.7 1.7 0 0 0 1.8.3A1.7 1.7 0 0 0 10 3v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.8-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.8 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1.1Z"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'chevron-right': '<path d="m9 6 6 6-6 6"/>',
    'chevron-left': '<path d="m15 6-6 6 6 6"/>',
    'arrow-right': '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    'arrow-left': '<path d="M19 12H5m6 6-6-6 6-6"/>',
    'arrow-up': '<path d="M12 19V5m-6 6 6-6 6 6"/>',
    sparkles: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/>',
    bot: '<rect x="4" y="7" width="16" height="13" rx="3"/><path d="M12 7V3m-4 0h8M8 12v2m8-2v2M9 17h6"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
    branch: '<circle cx="6" cy="5" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="19" r="2"/><path d="M6 7v10M8 10c5 0 10 1 10-2"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    chart: '<path d="M4 20V10m6 10V4m6 16v-7m4 7H2"/>',
    'book-open': '<path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2V4Zm20 0h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7V4Z"/>',
    upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 17v3h16v-3"/>',
    paperclip: '<path d="m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4L15.5 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M3 6h18M8 6V3h8v3m-9 0 1 15h8l1-15M10 10v7m4-7v7"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4L16.5 3.5Z"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    'alert-circle': '<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 4h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    flame: '<path d="M12 2c1 5 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-7 0 3 2 4 2 4s1-4 1-9Z"/>',
    'rotate-ccw': '<path d="M3 2v6h6M3.5 8A9 9 0 1 1 3 12"/>',
    'file-text': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z"/><path d="M14 2v6h6M8 13h8m-8 4h6"/>',
    play: '<path d="m7 4 13 8-13 8V4Z"/>',
    'thumbs-up': '<path d="M7 10v11H3V10h4Zm0 0 4-7a2 2 0 0 1 2 2v4h5a2 2 0 0 1 2 2l-1.5 8a2 2 0 0 1-2 2H7"/>',
    'thumbs-down': '<path d="M17 14V3h4v11h-4Zm0 0-4 7a2 2 0 0 1-2-2v-4H6a2 2 0 0 1-2-2L5.5 5a2 2 0 0 1 2-2H17"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    flag: '<path d="M5 21V4m0 0c4-3 7 3 13 0v10c-6 3-9-3-13 0"/>',
    lightbulb: '<path d="M9 18h6m-5 3h4M12 2a7 7 0 0 0-4 12c1 1 1 2 1 4h6c0-2 0-3 1-4a7 7 0 0 0-4-12Z"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8 14-2 8 6-3 6 3-2-8"/>',
    zap: '<path d="M13 2 3 14h8l-1 8 10-12h-8l1-8Z"/>',
    refresh: '<path d="M20 7v5h-5M4 17v-5h5M5.5 8A8 8 0 0 1 20 12M4 12a8 8 0 0 0 14.5 4"/>',
    link: '<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    quote: '<path d="M7 7H4a1 1 0 0 0-1 1v5h5V7Zm11 0h-3a1 1 0 0 0-1 1v5h5V7ZM3 13c0 4 2 6 5 6m6-6c0 4 2 6 5 6"/>'
  };

  function icon(name, cls = '') {
    const body = ICONS[name] || ICONS.info;
    return `<span class="icon-inline ${cls}" aria-hidden="true"><svg viewBox="0 0 24 24">${body}</svg></span>`;
  }

  function hydrateStaticIcons() {
    document.querySelectorAll('[data-icon]').forEach(el => {
      const name = el.getAttribute('data-icon');
      el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.info}</svg>`;
    });
    document.querySelectorAll('[data-icon-before]').forEach(el => {
      const name = el.getAttribute('data-icon-before');
      el.insertAdjacentHTML('afterbegin', icon(name));
    });
  }

  function catById(id) { return D.CATEGORIES.find(c => c.id === id) || D.CATEGORIES[0]; }
  function diffLabel(d) { return ({ 1: '基础', 2: '进阶', 3: '综合' })[d] || '进阶'; }
  function typeLabel(t) { return ({ single: '单选题', judge: '判断题', short: '简答题' })[t] || t; }

  function categoryTag(catId) {
    const c = catById(catId);
    return `<span class="pill" style="background:${c.color}14;color:${c.color}"><span class="badge-dot" style="background:${c.color}"></span>${esc(c.short)}</span>`;
  }

  function heatmapHtml(state) {
    const cells = [];
    const today = new Date();
    const days = 98;
    const baseSeed = state.demoProfile ? 1 : 0;
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      let count = (state.activity && state.activity[key]) || 0;
      if (!count && baseSeed) {
        const pseudo = ((d.getDay() * 7 + d.getDate() * 13 + i * 3) % 19);
        count = pseudo > 14 ? 3 : pseudo > 10 ? 2 : pseudo > 6 ? 1 : 0;
        if (d.getDay() === 0 || d.getDay() === 6) count = Math.max(0, count - 1);
      }
      const level = count >= 8 ? 4 : count >= 5 ? 3 : count >= 2 ? 2 : count >= 1 ? 1 : 0;
      cells.push(`<div class="hm-cell ${level ? 'l' + level : ''}" title="${key}：学习活动 ${count} 次"></div>`);
    }
    return `<div class="heatmap-wrap"><div class="heatmap-grid">${cells.join('')}</div></div>
      <div class="heatmap-legend"><span>少</span><span class="hm-cell"></span><span class="hm-cell l1"></span><span class="hm-cell l2"></span><span class="hm-cell l3"></span><span class="hm-cell l4"></span><span>多 · 近 14 周</span></div>`;
  }

  function radarSvg(mastery) {
    const cx = 210, cy = 192, R = 122, n = D.CATEGORIES.length;
    const angle = i => (-Math.PI / 2 + (2 * Math.PI * i) / n);
    const point = (i, r) => `${(cx + Math.cos(angle(i)) * r).toFixed(1)},${(cy + Math.sin(angle(i)) * r).toFixed(1)}`;
    const rings = [0.25, 0.5, 0.75, 1].map(r => `<polygon points="${D.CATEGORIES.map((_, i) => point(i, R * r)).join(' ')}" fill="none" stroke="var(--line-strong)" stroke-width="1" stroke-dasharray="${r === 1 ? '' : '3 4'}"/>`).join('');
    const axes = D.CATEGORIES.map((_, i) => `<line x1="${cx}" y1="${cy}" x2="${point(i, R).split(',')[0]}" y2="${point(i, R).split(',')[1]}" stroke="var(--line-strong)" stroke-width="1"/>`).join('');
    const pts = D.CATEGORIES.map((c, i) => point(i, R * ((mastery[c.id] || 0) / 100))).join(' ');
    const labels = D.CATEGORIES.map((c, i) => {
      const [x, y] = point(i, R + 28).split(',');
      const val = mastery[c.id] || 0;
      return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" fill="var(--ink-2)" font-size="11.5" font-weight="600"><tspan x="${x}">${esc(c.short)}</tspan><tspan x="${y ? x : x}" dy="14" fill="var(--muted)" font-size="10.5">${val}%</tspan></text>`;
    }).join('');
    const dots = D.CATEGORIES.map((c, i) => {
      const [x, y] = point(i, R * ((mastery[c.id] || 0) / 100)).split(',');
      return `<circle cx="${x}" cy="${y}" r="3.6" fill="#176b5b" stroke="var(--surface)" stroke-width="2"/>`;
    }).join('');
    return `<svg viewBox="0 0 420 384" role="img" aria-label="八个知识模块掌握度雷达图">
      ${rings}${axes}
      <polygon points="${pts}" fill="rgba(23,107,91,.19)" stroke="#176b5b" stroke-width="2.4" stroke-linejoin="round"/>
      ${dots}${labels}
    </svg>`;
  }

  function buildInsights(state) {
    const arr = D.CATEGORIES.map(c => ({ ...c, score: state.mastery[c.id] || 0 })).sort((a, b) => b.score - a.score);
    const strong = arr.slice(0, 2), weak = arr.slice(-2).reverse();
    const unmasteredWrong = state.wrongBook.filter(w => !w.mastered).length;
    const out = [
      { icon: '↑', bg: 'var(--primary-soft)', color: 'var(--primary)', title: `相对优势：${strong.map(c => c.name).join('、')}`, desc: `当前掌握度约 ${strong.map(c => c.score + '%').join(' / ')}，可尝试综合难度题目或向同学复述概念以巩固。` },
      { icon: '!', bg: 'var(--amber-soft)', color: 'var(--amber)', title: `优先补强：${weak.map(c => c.name).join('、')}`, desc: `当前掌握度约 ${weak.map(c => c.score + '%').join(' / ')}。建议先在知识库提问“${weak[0].short}核心考点”，再完成对应专项练习。` }
    ];
    if (unmasteredWrong > 0) {
      out.push({ icon: '↻', bg: 'var(--coral-soft)', color: 'var(--coral)', title: `错题本还有 ${unmasteredWrong} 道未掌握题`, desc: '错题在间隔 1 天、3 天后重做效果最好；重练答对后会自动标记为“已掌握”。' });
    } else {
      out.push({ icon: '✓', bg: 'var(--blue-soft)', color: 'var(--blue)', title: '错题闭环保持良好', desc: '当前没有待攻克的错题。保持每天 10 分钟检索复习与混合组卷的节奏。' });
    }
    return out;
  }

  function planHtml(state, limit = 5) {
    return state.reviewPlan.slice(0, limit).map(p => `
      <div class="plan-item ${p.done ? 'done' : ''}">
        <button class="plan-check ${p.done ? 'done' : ''}" data-action="toggle-plan" data-id="${esc(p.id)}" aria-label="${p.done ? '标记未完成' : '完成计划'}">${p.done ? icon('check') : ''}</button>
        <div style="flex:1">
          <div class="plan-title">${esc(p.title)}</div>
          <div class="plan-meta">${esc(p.meta)}</div>
        </div>
        ${p.category ? `<button class="link-btn" data-action="start-category-quiz" data-cat="${esc(p.category)}">练一练</button>` : ''}
      </div>`).join('');
  }

  function renderDashboard(ctx) {
    const { state } = ctx;
    const docs = ctx.getAllDocs();
    const enabledCount = docs.filter(d => d.enabled !== false).length;
    const chunkCount = ctx.getChunks().length;
    const mVals = D.CATEGORIES.map(c => state.mastery[c.id] || 0);
    const avgMastery = Math.round(mVals.reduce((a, b) => a + b, 0) / mVals.length);
    const attempts = state.history.length;
    const avgScore = attempts ? Math.round(state.history.reduce((s, h) => s + h.avgScore, 0) / attempts) : 0;
    const activeWrong = state.wrongBook.filter(w => !w.mastered).length;
    const hour = new Date().getHours();
    const greet = hour < 11 ? '早上好' : hour < 14 ? '中午好' : hour < 18 ? '下午好' : '晚上好';

    const html = `
      ${state.demoProfile ? `<div class="demo-banner">
        <span>${icon('info')} 当前画像包含一组<strong>演示学习记录</strong>，方便预览图表效果；完成一次真实测评或手动清空后将以你的数据为准。</span>
        <div class="flex-wrap"><button class="btn btn-warm btn-sm" data-action="clear-demo">清空演示数据</button><button class="btn btn-primary btn-sm" data-action="start-quick-quiz">做一次真实诊断</button></div>
      </div>` : ''}

      <div class="hero-panel">
        <div class="hero-grid">
          <div>
            <span class="eyebrow-pill"><span class="status-dot"></span>${greet}，${esc(state.userName)} · 让每一次提问都有据可查</span>
            <h1>把《人工智能导论》<br>学成一张<em>可追溯的知识网</em></h1>
            <p class="hero-desc">知源智学基于本地 BM25 混合检索、同义词查询扩展与可解释要点批改，帮助你查讲义、刷真题、分析薄弱点。无需配置 API Key，打开网页即可完整运行。</p>
            <div class="hero-actions">
              <button class="btn btn-primary btn-lg" data-go="chat">${icon('message-square')} 问一个知识点</button>
              <button class="btn btn-secondary btn-lg" data-action="start-quick-quiz">${icon('zap')} 5 题快速诊断</button>
              <button class="btn btn-ghost btn-lg" data-go="archive">课程评阅入口 ${icon('arrow-right')}</button>
            </div>
            <div class="hero-meta-row">
              <span>${icon('shield')} 低置信拒答防幻觉</span>
              <span>${icon('quote')} 段落级引用溯源</span>
              <span>${icon('lock')} 学习数据仅存本机</span>
            </div>
          </div>
          <div class="hero-visual" aria-hidden="true">
            <svg class="knowledge-orb" viewBox="0 0 380 250" fill="none">
              <ellipse cx="195" cy="128" rx="150" ry="62" stroke="#176B5B" stroke-opacity=".2" stroke-width="1.3" transform="rotate(-15 195 128)"/>
              <ellipse cx="195" cy="128" rx="150" ry="62" stroke="#D88B32" stroke-opacity=".28" stroke-width="1.3" transform="rotate(28 195 128)"/>
              <circle cx="195" cy="128" r="52" fill="#176B5B" fill-opacity=".1"/>
              <circle cx="195" cy="128" r="39" fill="#176B5B"/>
              <path d="M178 116c10-5 20-5 34 0v23c-14-5-24-5-34 0v-23Zm17-2v23" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
              <g stroke="#176B5B" stroke-opacity=".45" stroke-width="1.5">
                <path d="M95 72 166 116M236 91l35-39M239 145l54 26M146 160l-38 34M195 89V49"/>
              </g>
              <g>
                <circle cx="91" cy="69" r="18" fill="#fff" stroke="#C4E2D8"/><text x="91" y="74" text-anchor="middle" font-size="12" font-weight="700" fill="#176B5B">ML</text>
                <circle cx="278" cy="45" r="20" fill="#fff" stroke="#C4E2D8"/><text x="278" y="50" text-anchor="middle" font-size="12" font-weight="700" fill="#176B5B">RAG</text>
                <circle cx="302" cy="176" r="20" fill="#fff" stroke="#F0D2A7"/><text x="302" y="181" text-anchor="middle" font-size="12" font-weight="700" fill="#B76B19">NLP</text>
                <circle cx="102" cy="200" r="18" fill="#fff" stroke="#C4E2D8"/><text x="102" y="205" text-anchor="middle" font-size="11" font-weight="700" fill="#176B5B">CV</text>
                <circle cx="195" cy="40" r="17" fill="#fff" stroke="#C4E2D8"/><text x="195" y="45" text-anchor="middle" font-size="12" font-weight="700" fill="#D88B32">DL</text>
              </g>
            </svg>
            <div class="float-note one"><span class="float-note-icon">R</span><div>混合检索 Top-K 证据<div style="font-size:10px;color:#6e7d78;font-weight:500">答案附原文出处与分数</div></div></div>
            <div class="float-note two"><span class="float-note-icon">✓</span><div>自适应错题闭环<div style="font-size:10px;color:#6e7d78;font-weight:500">薄弱模块自动更新画像</div></div></div>
          </div>
        </div>
      </div>

      <div class="stat-grid">
        <div class="stat-card">
          <div class="stat-top"><span>可用知识讲义</span><span class="stat-icon" style="background:var(--primary-soft);color:var(--primary)">${icon('database')}</span></div>
          <div class="stat-value">${enabledCount}<small>/ ${docs.length} 篇</small></div>
          <div class="stat-foot"><span>检索索引共 ${chunkCount} 个语义块</span><button class="link-btn" data-go="sources">管理</button></div>
        </div>
        <div class="stat-card">
          <div class="stat-top"><span>综合掌握度</span><span class="stat-icon" style="background:var(--blue-soft);color:var(--blue)">${icon('target')}</span></div>
          <div class="stat-value">${avgMastery}<small>%</small></div>
          <div class="stat-foot"><span>覆盖 8 个核心模块</span><button class="link-btn" data-go="profile">画像</button></div>
        </div>
        <div class="stat-card">
          <div class="stat-top"><span>累计测评均分</span><span class="stat-icon" style="background:var(--amber-soft);color:var(--amber)">${icon('award')}</span></div>
          <div class="stat-value">${attempts ? avgScore : '—'}${attempts ? '<small>分</small>' : ''}</div>
          <div class="stat-foot"><span>${attempts ? `已完成 ${attempts} 次测评` : '完成首次测评后生成'}</span><button class="link-btn" data-go="quiz">测评</button></div>
        </div>
        <div class="stat-card">
          <div class="stat-top"><span>待攻克错题</span><span class="stat-icon" style="background:var(--coral-soft);color:var(--coral)">${icon('flag')}</span></div>
          <div class="stat-value">${activeWrong}<small>道</small></div>
          <div class="stat-foot"><span>错题本共收录 ${state.wrongBook.length} 道</span><button class="link-btn" data-action="go-wrongbook">重练</button></div>
        </div>
      </div>

      <div class="content-grid-2">
        <div class="stack-20">
          <div class="section-card">
            <div class="card-head"><div><div class="card-title">高效学习入口</div><div class="card-sub">围绕“理解 → 检索 → 测评 → 复盘”设计</div></div></div>
            <div class="quick-entry-grid">
              <button class="quick-entry" data-action="ask-prompt" data-prompt="请用通俗语言解释什么是过拟合，并给出缓解方法"><span class="quick-entry-icon" style="background:var(--primary-soft);color:var(--primary)">${icon('message-square')}</span><div><strong>概念速问</strong><span>带引用的讲义解释，不懂就追问</span></div></button>
              <button class="quick-entry" data-action="start-quick-quiz"><span class="quick-entry-icon" style="background:var(--amber-soft);color:var(--amber)">${icon('clipboard-check')}</span><div><strong>自适应测评</strong><span>3 分钟组卷，自动定位薄弱模块</span></div></button>
              <button class="quick-entry" data-go="sources"><span class="quick-entry-icon" style="background:var(--blue-soft);color:var(--blue)">${icon('upload')}</span><div><strong>导入个人笔记</strong><span>上传课件整理稿，生成专属题库</span></div></button>
            </div>
            <form class="ask-strip" id="dashboardAskForm">
              ${icon('sparkles')}
              <input type="text" id="dashboardAskInput" placeholder="直接输入问题，例如：精确率和召回率有什么区别？" aria-label="快速提问">
              <button class="btn btn-primary btn-sm" type="submit">提问 ${icon('arrow-right')}</button>
            </form>
          </div>

          <div class="section-card">
            <div class="card-head"><div><div class="card-title">八大知识模块掌握情况</div><div class="card-sub">每次交卷后按模块滚动更新（EWMA 平滑）</div></div><button class="btn btn-ghost btn-sm" data-go="profile">查看完整画像 ${icon('chevron-right')}</button></div>
            ${D.CATEGORIES.map(c => {
              const v = state.mastery[c.id] || 0;
              return `<div class="mastery-row"><div class="mastery-name"><span class="badge-dot" style="background:${c.color}"></span>${esc(c.short)}</div><div class="bar-track"><div class="bar-fill" style="width:${v}%;background:${c.color}"></div></div><strong style="text-align:right">${v}%</strong></div>`;
            }).join('')}
          </div>

          <div class="section-card">
            <div class="card-head"><div><div class="card-title">待复习错题快照</div><div class="card-sub">优先重练高频错误题，而不是盲目刷题</div></div><button class="link-btn" data-action="go-wrongbook">进入错题本</button></div>
            ${state.wrongBook.filter(w => !w.mastered).slice(0, 2).map(w => `<div class="wrong-card" style="margin-bottom:10px"><div class="row-between"><div class="flex-wrap">${categoryTag(w.question.category)}<span class="tag">错 ${w.wrongCount} 次</span></div><button class="btn btn-soft btn-sm" data-action="practice-wrong" data-id="${esc(w.id)}">立即重练</button></div><div style="font-weight:650;margin-top:10px;white-space:pre-line">${esc(w.question.question)}</div></div>`).join('') || `<div style="padding:20px;text-align:center;color:var(--muted);background:var(--surface-soft);border-radius:12px;font-size:13px">${icon('check-circle')} 暂无待攻克错题，去完成一次测评试试吧。</div>`}
          </div>
        </div>

        <div class="stack-20">
          <div class="section-card">
            <div class="card-head"><div><div class="card-title">今日复习建议</div><div class="card-sub">结合薄弱项与遗忘曲线生成</div></div><button class="icon-btn" data-action="generate-plan" title="重新生成计划">${icon('refresh')}</button></div>
            <div id="dashboardPlanList">${planHtml(state, 5)}</div>
            <button class="btn btn-secondary btn-sm" style="width:100%;margin-top:12px" data-action="generate-plan">${icon('sparkles')} 按当前薄弱项重新生成</button>
          </div>
          <div class="section-card">
            <div class="card-head"><div><div class="card-title">学习活跃热力图</div><div class="card-sub">记录提问、检索、组卷与复盘活动</div></div><span class="pill pill-green">坚持比突击重要</span></div>
            ${heatmapHtml(state)}
          </div>
          <div class="section-card" style="background:linear-gradient(135deg,var(--surface),var(--primary-soft))">
            <div class="eyebrow">For Reviewer · 评阅指引</div>
            <div class="card-title">按评分标准逐项核对功能</div>
            <p class="muted-sm" style="margin-bottom:12px">“AI 协作与测试”页内置系统架构、5 轮提示词迭代、真实运行截图、20 项在线测试与 AI 使用声明。</p>
            <button class="btn btn-primary btn-sm" data-go="archive">打开课程评阅档案 ${icon('arrow-right')}</button>
          </div>
        </div>
      </div>`;
    document.getElementById('dashboardContent').innerHTML = html;
  }

  function messageHtml(m, idx, state) {
    if (m.role === 'user') {
      return `<div class="message-row user"><div class="message-avatar">${esc(state.userName.slice(0, 1))}</div><div class="message-body"><div class="message-bubble">${esc(m.text)}</div><div class="message-meta"><span>${esc(m.time || '')}</span></div></div></div>`;
    }
    const r = m.result;
    if (!r) return '';
    const guidedBox = state.guidedMode && r.grounded && r.guided
      ? `<div style="background:var(--surface);border:1px solid var(--primary-border);border-left:4px solid var(--primary);border-radius:10px;padding:12px 14px;margin-bottom:12px"><div style="font-weight:750;color:var(--primary);font-size:13px;margin-bottom:5px">思考引导（先自己想一想，再展开参考解析）</div><div style="font-size:13px;line-height:1.7">${esc(r.guided.question)}</div><div class="muted-sm" style="margin-top:6px"><strong>提示线索：</strong>${esc(r.guided.hint)}</div></div>` : '';
    const refBlock = `<ul class="answer-points">${(r.points || []).map(p => `<li>${E.renderInline(p)}</li>`).join('')}</ul>`;
    const body = r.remoteContent
      ? `${guidedBox}<div class="answer-lead">${E.renderInline(r.remoteContent).replace(/\n/g, '<br>')}</div>`
      : (r.grounded ? (guidedBox ? `${guidedBox}<details style="margin:6px 0 10px"><summary style="cursor:pointer;font-weight:700;color:var(--primary);font-size:13px;padding:4px 0">展开查看参考解析与讲义要点</summary><div class="answer-lead" style="margin-top:10px">${E.renderInline(r.lead)}</div>${refBlock}<div class="note-box">${icon('info')} ${esc(r.note)}</div></details>` : `<div class="answer-lead">${E.renderInline(r.lead)}</div>${refBlock}<div class="note-box">${icon('info')} ${esc(r.note)}</div>`) : `<div class="answer-lead"><strong>${esc(r.answerText || '当前资料不足')}</strong></div>${refBlock}${r.nearest ? `<div class="flex-wrap" style="margin-top:10px"><span class="muted-sm">相关专题参考：</span>${r.nearest.map(n => `<span class="tag">${esc(n)}</span>`).join('')}</div>` : ''}`);

    return `<div class="message-row assistant">
      <div class="message-avatar">知</div>
      <div class="message-body">
        <div class="message-bubble">
          ${body}
          ${r.citations && r.citations.length ? `<div class="citation-list">${r.citations.map(c => `<button class="citation-chip" data-action="citation-focus" data-ref="${c.refNumber}">[${c.refNumber}] ${esc(c.title.length > 18 ? c.title.slice(0, 18) + '…' : c.title)} ${icon('quote')}</button>`).join('')}</div>` : ''}
        </div>
        <div class="message-meta">
          <span>${r.mode === 'remote' ? '大模型生成 · 基于检索上下文' : '本地检索综合引擎'}</span>
          <span>检索耗时 ${r.latencyMs || 0} ms</span>
          <span>可信度 ${Math.round((r.confidence || 0) * 100)}%</span>
          <span>${esc(m.time || '')}</span>
        </div>
        <div class="feedback-row">
          <button class="feedback-btn ${m.feedback === 'up' ? 'active' : ''}" data-action="chat-feedback" data-idx="${idx}" data-value="up">${icon('thumbs-up')} 有帮助</button>
          <button class="feedback-btn ${m.feedback === 'down' ? 'active' : ''}" data-action="chat-feedback" data-idx="${idx}" data-value="down">${icon('thumbs-down')} 不准确</button>
          <button class="feedback-btn" data-action="copy-answer" data-idx="${idx}">${icon('copy')} 复制回答</button>
        </div>
        ${r.followUps && r.followUps.length ? `<div class="followup-row">${r.followUps.map(f => `<button class="followup-btn" data-action="ask-prompt" data-prompt="${esc(f)}">${esc(f)}</button>`).join('')}</div>` : ''}
      </div>
    </div>`;
  }

  function renderEvidence(state) {
    const box = document.getElementById('evidenceContent');
    const latency = document.getElementById('evidenceLatency');
    const r = state.lastEvidence;
    if (!r) {
      latency.textContent = '待提问';
      box.innerHTML = `<div class="empty-evidence"><div class="big-icon">${icon('database')}</div><strong style="color:var(--ink);display:block;margin-bottom:6px">检索链路准备就绪</strong><p style="font-size:12px">提问后将在这里展示查询扩展词、置信度以及 Top-4 证据片段。</p></div>
        <div class="trace-steps"><div class="trace-step"><strong>01</strong>分词与扩展</div><div class="trace-step"><strong>02</strong>BM25 打分</div><div class="trace-step"><strong>03</strong>约束生成</div></div>
        <div class="note-box" style="line-height:1.7"><strong>为什么右边比聊天更重要？</strong><br>通用大模型可能编造看似正确的回答。这里把“模型看到了哪些原文”透明展示，老师评阅时可直接核查答案忠实度。</div>`;
      return;
    }
    latency.textContent = `${r.latencyMs} ms`;
    box.innerHTML = `
      <div class="trace-steps">
        <div class="trace-step"><strong>01</strong>分词/同义词</div><div class="trace-step"><strong>02</strong>BM25 Top-K</div><div class="trace-step"><strong>${r.grounded ? '✓' : '!'}</strong>${r.grounded ? '约束生成' : '拒答保护'}</div>
      </div>
      <div class="evidence-meter">
        <div class="meter-label"><span>回答可信度评估</span><span style="color:${r.confidence > .65 ? 'var(--primary)' : 'var(--amber)'}">${Math.round((r.confidence || 0) * 100)}%</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.round((r.confidence || 0) * 100)}%;background:${r.confidence > .65 ? 'var(--primary)' : 'var(--amber)'}"></div></div>
        <div style="font-size:11px;color:var(--muted);margin-top:8px">${r.grounded ? '证据相关度达到阈值，允许输出结论' : '最高检索分低于阈值，已触发防幻觉拒答'}</div>
      </div>
      <div style="margin-bottom:14px">
        <div class="muted-sm" style="margin-bottom:6px">本次识别词项 ${r.expandedTerms && r.expandedTerms.length ? '（含同义词扩展）' : ''}：</div>
        <div class="flex-wrap">${(r.queryTerms || []).slice(0, 12).map(t => `<span class="tag">${esc(t)}</span>`).join('') || '<span class="muted-sm">无</span>'}</div>
      </div>
      ${r.citations && r.citations.length ? `<div class="muted-sm" style="margin-bottom:8px;font-weight:650">${r.grounded ? `被引用的 ${r.citations.length} 条证据（点击高亮）` : '以下仅为相近词弱匹配，未用于作答'}</div>` : ''}
      ${((r.grounded ? r.citations : (r.nearby || [])) || []).map((c, ci) => `
        <article class="evidence-card" id="evidence-card-${c.refNumber || ci + 1}">
          <div class="evidence-card-head"><span class="ref-index">${c.refNumber || ci + 1}</span><div class="evidence-card-title">${esc(c.title)}<div style="font-weight:400;font-size:10.5px;color:var(--muted);margin-top:2px">第 ${c.part} 段 · ${c.relevance ? '相关度 ' + Math.round(c.relevance * 100) + '%' : '仅相近词弱匹配'} · 分数 ${c.score.toFixed(1)}</div></div></div>
          <div class="evidence-text">${E.splitHighlight(c.text, c.matchedTerms && c.matchedTerms.length ? c.matchedTerms : r.queryTerms, 185)}</div>
          <div class="evidence-foot"><span>${esc(c.source)}</span><button class="link-btn" data-action="open-source-preview" data-doc="${esc(c.docId)}" data-chunk="${esc(c.id)}">查看完整段落</button></div>
        </article>`).join('')}`;
  }

  function renderChat(ctx, options = {}) {
    const { state } = ctx;
    document.getElementById('strictModeToggle').checked = !!state.strictMode;
    const gt = document.getElementById('guidedModeToggle'); if (gt) gt.checked = !!state.guidedMode;
    const box = document.getElementById('chatMessages');
    const welcome = !state.chat.length ? `
      <div class="welcome-block">
        <span class="eyebrow-pill">基于 8 大模块课程知识库</span>
        <h3>问得具体，答得有据。</h3>
        <p>内置 AI 导论课程讲义与概念卡，支持口语化提问。遇到资料外的问题，严格溯源模式会明确告诉你“不知道”。</p>
        <div class="suggested-grid">${D.SUGGESTED_QUESTIONS.map(s => `<button class="suggested-card" data-action="ask-prompt" data-prompt="${esc(s.text)}"><div class="tag-label">${esc(s.label)}</div><div class="q-text">${esc(s.text)}</div></button>`).join('')}</div>
      </div>` : '';

    let itemsHtml = state.chat.map((m, idx) => messageHtml(m, idx, state)).join('');
    if (ctx.getPendingQuery()) {
      itemsHtml += `<div class="message-row assistant"><div class="message-avatar">知</div><div class="message-body"><div class="message-bubble"><div style="display:flex;align-items:center;gap:10px"><span class="typing-dots"><i></i><i></i><i></i></span><span class="muted-sm">正在检索讲义、核对证据链…</span></div></div></div></div>`;
    }
    box.innerHTML = welcome + itemsHtml;
    document.getElementById('chatQuickChips').innerHTML = D.SUGGESTED_QUESTIONS.slice(0, 4).map(s => `<button class="chip-btn" data-action="ask-prompt" data-prompt="${esc(s.text)}">${esc(s.label)} · ${esc(s.text.slice(0, 12))}…</button>`).join('');
    renderEvidence(state);
    if (options.scroll !== false) setTimeout(() => { box.scrollTop = box.scrollHeight; }, 30);
  }

  function renderQuiz(ctx) {
    const { quiz } = ctx;
    if (!quiz || ctx.quizStage === 'setup') return renderQuizSetup(ctx);
    if (ctx.quizStage === 'wrongbook') return renderWrongBook(ctx);
    if (ctx.quizStage === 'result' && quiz.submitted) return renderQuizResult(ctx);
    return renderQuizRunning(ctx);
  }

  function renderQuizSetup(ctx) {
    const { state, quizConfig } = ctx;
    const activeWrong = state.wrongBook.filter(w => !w.mastered);
    const totalBank = D.QUESTION_BANK.length;
    const typeNames = { single: '单选题', judge: '判断题', short: '简答题' };
    const html = `
      <div class="quiz-hero-strip">
        <div>
          <div class="eyebrow">${icon('clipboard-check')} Adaptive Assessment</div>
          <h1 id="quiz-heading">智能组卷与自适应测评</h1>
          <p class="page-sub">按模块、难度与题型自由组合。交卷后立即给出逐题解析、简答要点命中反馈，并自动同步错题本与学习画像。</p>
        </div>
        <div class="page-actions">
          <button class="btn btn-secondary" data-action="go-wrongbook">${icon('flag')} 错题本（${state.wrongBook.filter(w => !w.mastered).length}）</button>
          <button class="btn btn-soft" data-action="start-wrong-quiz" ${activeWrong.length ? '' : 'disabled'}>${icon('refresh')} 错题重练</button>
        </div>
      </div>

      <div class="content-grid-2">
        <div class="section-card">
          <div class="card-head"><div><div class="card-title">定制你的专属试卷</div><div class="card-sub">系统优先从精选题库抽取，并在资料融合开启时从你的笔记中动态挖空出题</div></div><button class="link-btn" data-action="reset-quiz-config">恢复默认</button></div>

          <div class="form-section">
            <div class="form-section-title"><span>1. 选择知识范围（已选 ${quizConfig.categories.length} / 8）</span><button class="link-btn" data-action="select-all-cats">全选 / 清空</button></div>
            <div class="scope-grid">
              ${D.CATEGORIES.map(c => `<label class="scope-item ${quizConfig.categories.includes(c.id) ? 'selected' : ''}"><input type="checkbox" data-quiz-cat="${c.id}" ${quizConfig.categories.includes(c.id) ? 'checked' : ''}><span class="badge-dot" style="background:${c.color};width:9px;height:9px"></span><div class="scope-item-text"><strong>${esc(c.name)}</strong><span>${esc(c.desc)}</span></div></label>`).join('')}
            </div>
          </div>

          <div class="form-section">
            <div class="form-section-title">2. 难度配比（可多选）</div>
            <div class="option-pill-grid">
              ${[[1, '基础概念'], [2, '原理进阶'], [3, '综合应用']].map(([d, label]) => `<label class="scope-item ${quizConfig.difficulties.includes(d) ? 'selected' : ''}" style="padding:9px 15px"><input type="checkbox" data-quiz-diff="${d}" ${quizConfig.difficulties.includes(d) ? 'checked' : ''}><span style="font-weight:650;font-size:12.5px">${d} · ${label}</span></label>`).join('')}
            </div>
          </div>

          <div class="grid-2">
            <div class="form-section">
              <div class="form-section-title">3. 题型选择</div>
              <div class="option-pill-grid">
                ${Object.entries(typeNames).map(([k, v]) => `<label class="chip-btn" style="padding:8px 12px;cursor:pointer;${quizConfig.types.includes(k) ? 'border-color:var(--primary);background:var(--primary-soft);color:var(--primary);font-weight:700' : ''}"><input type="checkbox" data-quiz-type="${k}" ${quizConfig.types.includes(k) ? 'checked' : ''} style="accent-color:var(--primary)">${v}</label>`).join('')}
              </div>
            </div>
            <div class="form-section">
              <div class="form-section-title">4. 题目数量</div>
              <div class="segment-group">${[5, 8, 10, 15].map(n => `<button class="segment-btn ${quizConfig.count === n ? 'active' : ''}" data-action="set-quiz-count" data-count="${n}">${n} 题</button>`).join('')}</div>
            </div>
          </div>

          <div class="row-between" style="background:var(--surface-soft);padding:12px 14px;border-radius:11px;margin-bottom:20px">
            <div><strong style="font-size:12.5px">融合我的自定义资料动态出题</strong><div class="muted-sm">当前已上传 ${state.customDocs.filter(d => d.enabled !== false).length} 份启用中的自定义资料</div></div>
            <label class="switch-label"><input type="checkbox" id="includeCustomToggle" ${quizConfig.includeCustom ? 'checked' : ''}><span class="switch-ui"></span></label>
          </div>

          <button class="btn btn-primary btn-lg" style="width:100%" data-action="start-quiz">${icon('play')} 生成试卷并开始测评</button>
        </div>

        <div class="stack-20">
          <div class="section-card">
            <div class="card-title" style="margin-bottom:14px">题库与智能能力概览</div>
            <div class="grid-3" style="gap:10px">
              <div style="padding:12px;border-radius:12px;background:var(--surface-soft);text-align:center"><div style="font-size:22px;font-weight:800;color:var(--primary)">${totalBank}</div><div class="muted-sm">精选题库</div></div>
              <div style="padding:12px;border-radius:12px;background:var(--surface-soft);text-align:center"><div style="font-size:22px;font-weight:800;color:var(--amber)">3</div><div class="muted-sm">题型支持</div></div>
              <div style="padding:12px;border-radius:12px;background:var(--surface-soft);text-align:center"><div style="font-size:22px;font-weight:800;color:var(--blue)">∞</div><div class="muted-sm">资料挖空生成</div></div>
            </div>
            <div class="note-box" style="margin-top:12px"><strong>简答题如何自动批改？</strong><br>引擎将参考答案拆成加权关键词组与同义表达（如“测试/验证/未见样本”），按覆盖率与展开深度给 0–100 分，并逐一展示命中与遗漏要点。它不是大模型主观印象分，每一分都可解释。</div>
          </div>

          <div class="section-card">
            <div class="card-head"><div class="card-title">最近测评记录</div><span class="pill pill-soft">共 ${state.history.length} 次</span></div>
            ${state.history.slice(0, 5).map(h => `<div class="row-between" style="padding:10px 0;border-bottom:1px solid var(--line)"><div><strong style="font-size:13px">${h.count} 题测评 · 平均 ${h.avgScore} 分</strong><div class="muted-sm">${esc(h.time)} · 用时 ${h.durationSec}s</div></div><span class="pill ${h.avgScore >= 80 ? 'pill-green' : h.avgScore >= 60 ? 'pill-amber' : 'pill-red'}">${h.correctCount}/${h.count} 达标</span></div>`).join('') || `<div class="muted-sm" style="text-align:center;padding:18px 0">暂无真实测评记录，点击左侧按钮完成第一组练习。</div>`}
          </div>
        </div>
      </div>`;
    document.getElementById('quizContent').innerHTML = html;
  }

  function formatTimer(sec) {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  function renderQuizRunning(ctx) {
    const { quiz } = ctx;
    const q = quiz.questions[quiz.index];
    if (!q) return renderQuizSetup(ctx);
    const answeredCount = quiz.questions.filter(x => {
      const a = quiz.answers[x.id];
      return a !== undefined && a !== null && String(a).trim() !== '';
    }).length;
    const isChoice = q.type === 'single' || q.type === 'judge';
    const selected = quiz.answers[q.id];

    const answerArea = isChoice
      ? `<div class="options-list">${q.options.map((opt, i) => `<button class="option-item ${String(selected) === String(i) ? 'selected' : ''}" data-action="select-option" data-value="${i}"><span class="option-letter">${q.type === 'judge' ? (i === 0 ? '✓' : '✕') : 'ABCD'[i] || i + 1}</span><span style="flex:1">${esc(opt)}</span></button>`).join('')}</div>`
      : `<div><textarea class="textarea short-answer-input" id="shortAnswerInput" data-question-id="${esc(q.id)}" placeholder="请按“核心定义 → 关键机制/表现 → 例子或改进方法”组织答案…">${esc(selected || '')}</textarea><div class="muted-sm" style="margin-top:8px">简答题按要点覆盖度与展开程度自动评分，作答过程中实时保存在本次答卷中。</div></div>`;

    document.getElementById('quizContent').innerHTML = `
      <div class="quiz-runner-layout">
        <aside class="section-card quiz-sidebar">
          <div class="eyebrow">答题卡</div>
          <div class="row-between"><div class="timer-box" id="quizTimer">${formatTimer(quiz.elapsed)}</div><span class="pill pill-soft">自动计时</span></div>
          <p class="muted-sm" style="margin:6px 0 14px">已作答 ${answeredCount} / ${quiz.questions.length} 题</p>
          <div class="bar-track" style="margin-bottom:8px"><div class="bar-fill" style="width:${Math.round(answeredCount / quiz.questions.length * 100)}%"></div></div>
          <div class="palette-grid">${quiz.questions.map((item, i) => {
            const a = quiz.answers[item.id];
            const done = a !== undefined && a !== null && String(a).trim() !== '';
            return `<button class="palette-dot ${i === quiz.index ? 'current' : done ? 'answered' : ''} ${quiz.flags[item.id] ? 'flagged' : ''}" data-action="quiz-jump" data-index="${i}" title="第 ${i + 1} 题${done ? '（已答）' : ''}">${i + 1}</button>`;
          }).join('')}</div>
          <div class="flex-wrap muted-sm" style="font-size:11px;margin-bottom:16px"><span><span class="badge-dot" style="background:var(--primary)"></span> 当前</span><span><span class="badge-dot" style="background:var(--primary-soft);border:1px solid var(--primary-border)"></span> 已答</span><span>${icon('flag')} 标记</span></div>
          <button class="btn btn-primary" style="width:100%" data-action="submit-quiz-open">${icon('check-circle')} 交卷并智能批改</button>
          <button class="btn btn-ghost btn-sm" style="width:100%;margin-top:8px" data-action="quit-quiz-open">退出本次测评</button>
        </aside>

        <div class="section-card question-card">
          <div class="row-between" style="margin-bottom:10px">
            <div class="question-meta" style="margin:0">
              <span class="pill pill-soft">第 ${quiz.index + 1} / ${quiz.questions.length} 题</span>
              ${categoryTag(q.category)}<span class="tag">${typeLabel(q.type)}</span><span class="tag">${diffLabel(q.difficulty)}</span>
              ${q.customGenerated ? '<span class="pill pill-blue">资料动态生成</span>' : ''}
            </div>
            <button class="btn btn-ghost btn-sm" data-action="quiz-flag">${icon('flag')} ${quiz.flags[q.id] ? '取消标记' : '标记本题'}</button>
          </div>
          <div class="question-title">${esc(q.question)}</div>
          ${answerArea}
          <div class="question-nav-footer">
            <button class="btn btn-secondary" data-action="quiz-prev" ${quiz.index === 0 ? 'disabled' : ''}>${icon('arrow-left')} 上一题</button>
            <span class="muted-sm">答题进度会自动保留在当前页面会话中</span>
            ${quiz.index < quiz.questions.length - 1
              ? `<button class="btn btn-primary" data-action="quiz-next">下一题 ${icon('arrow-right')}</button>`
              : `<button class="btn btn-primary" data-action="submit-quiz-open">${icon('check')} 完成作答，交卷</button>`}
          </div>
        </div>
      </div>`;
  }

  function renderQuizResult(ctx) {
    const { quiz } = ctx;
    const avgScore = quiz.avgScore;
    const circ = 2 * Math.PI * 62;
    const dash = (avgScore / 100) * circ;
    const showList = quiz.resultFilter === 'wrong' ? quiz.questions.filter(q => !quiz.results[q.id].correct) : quiz.questions;

    const cards = showList.map(q => {
      const r = quiz.results[q.id];
      const userAns = quiz.answers[q.id];
      const isChoice = q.type === 'single' || q.type === 'judge';
      const optsHtml = isChoice ? `<div class="options-list" style="gap:8px">${q.options.map((opt, i) => {
        const isRight = i === q.answerIndex;
        const isPicked = String(userAns) === String(i);
        const cls = isRight ? 'correct' : isPicked ? 'wrong' : '';
        return `<div class="option-item ${cls}" style="padding:10px 13px;font-size:13px;cursor:default"><span class="option-letter">${q.type === 'judge' ? (i === 0 ? '✓' : '✕') : 'ABCD'[i]}</span><span style="flex:1">${esc(opt)}</span>${isRight ? '<span class="pill pill-green">正确答案</span>' : isPicked ? '<span class="pill pill-red">你的选择</span>' : ''}</div>`;
      }).join('')}</div>` : `
        <div style="background:var(--surface-soft);border-radius:10px;padding:11px 13px;font-size:13px"><strong>你的作答：</strong><div style="margin-top:4px;color:var(--ink-2);white-space:pre-wrap">${esc(userAns || '（未作答）')}</div></div>
        <div class="keyword-feedback">
          ${r.hits.map(h => `<span class="pill pill-green">✓ 命中：${esc(h)}</span>`).join('')}
          ${r.misses.map(m => `<span class="pill pill-amber">○ 可补充：${esc(m)}</span>`).join('')}
          <span class="pill pill-blue">要点得分 ${r.score}/100</span>
        </div>
        <div class="explanation-box" style="border-left-color:var(--blue)"><strong>参考要点示例：</strong>${esc(q.reference)}</div>`;

      return `<article class="result-question">
        <div class="row-between" style="margin-bottom:10px;flex-wrap:wrap"><div class="question-meta" style="margin:0"><span class="pill ${r.correct ? 'pill-green' : 'pill-red'}">${r.correct ? '回答达标' : '需要巩固'} · ${r.score} 分</span>${categoryTag(q.category)}<span class="tag">${typeLabel(q.type)}</span></div><span class="muted-sm">第 ${q.displayNo} 题</span></div>
        <h3 style="font-size:16.5px;line-height:1.6;margin-bottom:14px;white-space:pre-line">${esc(q.question)}</h3>
        ${optsHtml}
        <div class="explanation-box"><strong>解析：</strong>${esc(q.explanation)}${isChoice ? `<div class="muted-sm" style="margin-top:6px">正确答案：${esc(q.options[q.answerIndex])} · 你的作答：${userAns !== undefined && userAns !== '' ? esc(q.options[Number(userAns)]) : '未作答'}</div>` : ''}</div>
        <div class="row-between" style="margin-top:11px"><span class="muted-sm">${esc(r.feedback)}</span><button class="btn btn-ghost btn-sm" data-action="open-source-preview" data-doc="${esc(q.sourceDocId)}">${icon('book-open')} 查看对应讲义</button></div>
      </article>`;
    }).join('');

    document.getElementById('quizContent').innerHTML = `
      <div class="result-hero">
        <div class="score-ring">
          <svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="62" fill="none" stroke="var(--line)" stroke-width="11"/><circle cx="75" cy="75" r="62" fill="none" stroke="${avgScore >= 80 ? '#176b5b' : avgScore >= 60 ? '#d88b32' : '#c75b52'}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${dash.toFixed(1)} ${circ.toFixed(1)}"/></svg>
          <div class="score-ring-text"><strong>${avgScore}</strong><span>综合平均分 / 100</span></div>
        </div>
        <div>
          <div class="eyebrow">${avgScore >= 85 ? 'Excellent · 掌握扎实' : avgScore >= 60 ? 'Keep Going · 稳步提升' : 'Focus · 建议针对性复习'}</div>
          <h2 style="font-size:25px;font-weight:850;margin-bottom:8px">${avgScore >= 80 ? '表现不错！知识主干已经打通。' : '每一次错题，都是下一次提分的坐标。'}</h2>
          <p class="muted">本次共 ${quiz.questions.length} 题，用时 ${quiz.elapsed} 秒。${quiz.correctCount} 题达到掌握标准（≥60 分）；新增或更新错题已同步至错题本，各模块掌握度已重新计算。</p>
          <div class="page-actions" style="margin-top:18px">
            <button class="btn btn-primary" data-action="back-to-quiz-setup">${icon('rotate-ccw')} 再练一组</button>
            <button class="btn btn-secondary" data-action="start-wrong-quiz">${icon('flag')} 重练错题</button>
            <button class="btn btn-soft" data-go="profile">查看更新后的画像 ${icon('arrow-right')}</button>
          </div>
        </div>
      </div>
      <div class="toolbar">
        <div class="segment-group"><button class="segment-btn ${quiz.resultFilter === 'all' ? 'active' : ''}" data-action="quiz-filter" data-filter="all">全部解析（${quiz.questions.length}）</button><button class="segment-btn ${quiz.resultFilter === 'wrong' ? 'active' : ''}" data-action="quiz-filter" data-filter="wrong">仅需巩固（${quiz.questions.length - quiz.correctCount}）</button></div>
        <button class="btn btn-secondary btn-sm" data-action="export-quiz-result">${icon('download')} 导出本次测评报告</button>
      </div>
      ${cards || `<div class="section-card" style="text-align:center;padding:36px;color:var(--muted)">全部题目均已达标，没有错题！</div>`}`;
  }

  function renderWrongBook(ctx) {
    const { state } = ctx;
    const list = state.wrongBook.filter(w => ctx.wrongFilter === 'mastered' ? w.mastered : ctx.wrongFilter === 'active' ? !w.mastered : true);
    document.getElementById('quizContent').innerHTML = `
      <div class="page-head">
        <div><div class="eyebrow">Mistake Notebook</div><div class="page-title-row"><h1 id="quiz-heading">错题本与针对性重练</h1><span class="pill pill-red">${state.wrongBook.filter(w => !w.mastered).length} 道待掌握</span></div><p class="page-sub">答错自动收录、重练答对自动标记掌握。错题越练越薄，才是有效复盘。</p></div>
        <div class="page-actions"><button class="btn btn-secondary" data-action="back-to-quiz-setup">${icon('arrow-left')} 返回测评设置</button><button class="btn btn-primary" data-action="start-wrong-quiz" ${state.wrongBook.filter(w => !w.mastered).length ? '' : 'disabled'}>${icon('play')} 重练全部未掌握错题</button></div>
      </div>
      <div class="toolbar"><div class="segment-group">${[['all', '全部'], ['active', '未掌握'], ['mastered', '已掌握']].map(([k, label]) => `<button class="segment-btn ${ctx.wrongFilter === k ? 'active' : ''}" data-action="wrong-filter" data-filter="${k}">${label}</button>`).join('')}</div></div>
      ${list.map(w => `<article class="wrong-card" style="border-left-color:${w.mastered ? 'var(--primary)' : 'var(--coral)'}">
        <div class="row-between"><div class="flex-wrap">${categoryTag(w.question.category)}<span class="tag">${typeLabel(w.question.type)}</span><span class="pill ${w.mastered ? 'pill-green' : 'pill-red'}">${w.mastered ? '已掌握' : `累计答错 ${w.wrongCount} 次`}</span></div><span class="muted-sm">最近练习：${esc(w.lastAt)}</span></div>
        <h3 style="font-size:15.5px;margin:12px 0;white-space:pre-line">${esc(w.question.question)}</h3>
        <div class="note-box"><strong>正确答案/参考：</strong>${w.question.type === 'short' ? esc(w.question.reference) : esc(w.question.options[w.question.answerIndex])}<br><strong>上次作答：</strong>${esc(w.lastAnswer || '未作答')}</div>
        <div class="row-between" style="margin-top:12px"><span class="muted-sm">${esc(w.question.explanation.slice(0, 75))}…</span><div class="flex-wrap"><button class="btn btn-ghost btn-sm" data-action="open-source-preview" data-doc="${esc(w.question.sourceDocId)}">看讲义</button>${!w.mastered ? `<button class="btn btn-soft btn-sm" data-action="master-wrong" data-id="${esc(w.id)}">标记已掌握</button>` : ''}<button class="btn btn-ghost btn-sm text-coral" data-action="remove-wrong" data-id="${esc(w.id)}">移除</button></div></div>
      </article>`).join('') || `<div class="section-card" style="text-align:center;padding:46px 20px;color:var(--muted)">${icon('book-open')}<div style="margin-top:8px">该分类下暂无题目。错题不是失败，而是学习的导航仪。</div></div>`}`;
  }

  function renderProfile(ctx) {
    const { state } = ctx;
    const vals = D.CATEGORIES.map(c => state.mastery[c.id] || 0);
    const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    const insights = buildInsights(state);
    const donePlans = state.reviewPlan.filter(p => p.done).length;
    const mSort = D.CATEGORIES.map(c => ({ ...c, v: state.mastery[c.id] || 0 })).sort((a, b) => a.v - b.v);

    document.getElementById('profileContent').innerHTML = `
      <div class="page-head">
        <div><div class="eyebrow">Learner Analytics</div><div class="page-title-row"><h1 id="profile-heading">个性化学习画像</h1><span class="pill ${state.demoProfile ? 'pill-amber' : 'pill-green'}">${state.demoProfile ? '含演示基线数据' : '基于真实测评更新'}</span></div><p class="page-sub">掌握度采用指数加权移动平均（EWMA）更新：越近期的测评权重越高，避免一次偶然高分掩盖长期薄弱项。</p></div>
        <div class="page-actions"><button class="btn btn-secondary" data-action="export-profile">${icon('download')} 导出学习报告</button><button class="btn btn-primary" data-action="generate-plan">${icon('sparkles')} 生成智能复习计划</button></div>
      </div>

      <div class="stat-grid">
        <div class="stat-card"><div class="stat-top"><span>综合掌握指数</span><span class="pill pill-green">8 维均值</span></div><div class="stat-value">${avg}<small>%</small></div><div class="bar-track"><div class="bar-fill" style="width:${avg}%"></div></div></div>
        <div class="stat-card"><div class="stat-top"><span>最需补强模块</span>${icon('target')}</div><div class="stat-value" style="font-size:22px">${esc(mSort[0].short)}</div><div class="stat-foot"><span>当前掌握度 ${mSort[0].v}%</span><button class="link-btn" data-action="start-category-quiz" data-cat="${mSort[0].id}">专项练</button></div></div>
        <div class="stat-card"><div class="stat-top"><span>有效测评次数</span>${icon('clipboard-check')}</div><div class="stat-value">${state.history.length}<small>次</small></div><div class="stat-foot"><span>累计作答 ${state.history.reduce((s, h) => s + h.count, 0)} 题</span></div></div>
        <div class="stat-card"><div class="stat-top"><span>复习计划完成</span>${icon('check-circle')}</div><div class="stat-value">${donePlans}<small>/ ${state.reviewPlan.length} 项</small></div><div class="stat-foot"><span>今日勾选后实时保存</span></div></div>
      </div>

      <div class="profile-grid">
        <div class="section-card">
          <div class="card-head"><div><div class="card-title">八维能力雷达图</div><div class="card-sub">覆盖 AI 导论课程主要知识板块</div></div></div>
          <div class="radar-container">${radarSvg(state.mastery)}</div>
        </div>
        <div class="stack-20">
          <div class="section-card">
            <div class="card-head"><div><div class="card-title">AI 学习诊断洞察</div><div class="card-sub">依据当前掌握度、错题与计划完成度生成规则化洞察</div></div><span class="pill pill-soft">规则引擎可解释</span></div>
            ${insights.map(i => `<div class="insight-item"><div class="insight-icon" style="background:${i.bg};color:${i.color}">${i.icon}</div><div><strong style="display:block;margin-bottom:3px">${esc(i.title)}</strong><span style="color:var(--muted);font-size:12.5px">${esc(i.desc)}</span></div></div>`).join('')}
            <div class="row-between" style="margin-top:14px"><button class="btn btn-soft btn-sm" data-action="ask-weakness">去问答中补强薄弱点 ${icon('arrow-right')}</button></div>
          </div>
          <div class="section-card">
            <div class="card-title" style="margin-bottom:8px">各模块掌握度与行动建议</div>
            ${mSort.map(c => `<div class="module-bar-card"><div style="font-weight:650">${esc(c.short)}</div><div class="bar-track"><div class="bar-fill" style="width:${c.v}%;background:${c.color}"></div></div><strong>${c.v}%</strong><div style="text-align:right"><button class="link-btn" data-action="start-category-quiz" data-cat="${c.id}">${c.v < 60 ? '重点练' : c.v < 75 ? '巩固练' : '拔高练'}</button></div></div>`).join('')}
          </div>
        </div>
      </div>

      <div class="grid-2" style="margin-top:20px">
        <div class="section-card">
          <div class="card-head"><div><div class="card-title">今日智能复习清单</div><div class="card-sub">遵循“薄弱点优先 + 间隔重复”原则</div></div></div>
          ${planHtml(state, 8)}
        </div>
        <div class="section-card">
          <div class="card-head"><div><div class="card-title">学习节奏与间隔复习</div><div class="card-sub">艾宾浩斯复习节点建议 + 个人活跃记录</div></div></div>
          <div class="grid-3" style="gap:9px;margin-bottom:16px">${[['20 分钟后', '快速回忆概念定义'], ['1 天后', '重做错题与闭卷复述'], ['7 天后', '跨模块综合组卷']].map(([t, d]) => `<div style="padding:11px;border-radius:11px;background:var(--surface-soft);text-align:center"><strong style="display:block;color:var(--primary);font-size:13px">${t}</strong><span style="font-size:11px;color:var(--muted)">${d}</span></div>`).join('')}</div>
          ${heatmapHtml(state)}
        </div>
      </div>`;
  }

  function renderSources(ctx) {
    const { state } = ctx;
    const allDocs = ctx.getAllDocs();
    const kw = (ctx.sourceFilter || '').trim().toLowerCase();
    const filtered = allDocs.filter(d => {
      if (ctx.sourceCatFilter && ctx.sourceCatFilter !== 'all' && d.category !== ctx.sourceCatFilter) return false;
      if (ctx.sourceOnlyEnabled && d.enabled === false) return false;
      if (kw && !(d.title + ' ' + (d.tags || []).join(' ') + ' ' + d.content).toLowerCase().includes(kw)) return false;
      return true;
    });
    const chunks = ctx.getChunks();
    const enabledDocs = allDocs.filter(d => d.enabled !== false).length;
    const totalChars = allDocs.reduce((s, d) => s + (d.content || '').length, 0);

    document.getElementById('sourcesContent').innerHTML = `
      <div class="page-head">
        <div><div class="eyebrow">Knowledge Base · RAG Corpus</div><div class="page-title-row"><h1 id="sources-heading">知识库与资料管理</h1><span class="pill pill-green">${enabledDocs} 篇启用中</span></div><p class="page-sub">支持导入课堂笔记、课件整理稿（.txt / .md / .json / .csv）。文档会自动切块并立即加入检索与动态组卷，数据保存在你的浏览器本地。</p></div>
        <div class="page-actions"><button class="btn btn-secondary" data-action="export-sources">${icon('download')} 导出知识库</button><button class="btn btn-secondary" data-action="paste-source-open">${icon('edit')} 粘贴文本</button><button class="btn btn-primary" data-action="trigger-upload">${icon('upload')} 上传资料文件</button></div>
      </div>

      <div class="stat-grid">
        <div class="stat-card"><div class="stat-top">内置课程讲义<span class="tag">可停用</span></div><div class="stat-value">${D.DOCUMENTS.length}<small>篇</small></div><div class="stat-foot">覆盖课程 8 大核心模块</div></div>
        <div class="stat-card"><div class="stat-top">我的自定义资料<span class="tag">本地存储</span></div><div class="stat-value">${state.customDocs.length}<small>篇</small></div><div class="stat-foot">${state.customDocs.filter(d => d.enabled !== false).length} 篇当前参与检索</div></div>
        <div class="stat-card"><div class="stat-top">语义切块 Chunk<span class="tag">max ${state.chunkSize || 460} 字</span></div><div class="stat-value">${chunks.length}<small>块</small></div><div class="stat-foot">检索索引实时重建</div></div>
        <div class="stat-card"><div class="stat-top">语料规模</div><div class="stat-value">${(totalChars / 10000).toFixed(2)}<small>万字</small></div><div class="stat-foot">全部来自可追溯讲义与个人资料</div></div>
      </div>

      <div class="upload-zone" id="uploadZone" role="button" tabindex="0" data-action="trigger-upload" aria-label="点击或拖拽上传文本资料">
        <div class="upload-icon">${icon('upload')}</div>
        <h3 style="font-size:17px;font-weight:750">点击选择或拖拽文件到这里</h3>
        <p class="muted-sm">支持 .txt / .md / .json / .csv，单文件建议不超过 2 MB · 导入后自动提取关键词与标签</p>
      </div>

      <div class="section-card" style="margin-bottom:20px">
        <div class="row-between" style="flex-wrap:wrap">
          <div><strong>切块参数配置（RAG 分块实验）</strong><div class="muted-sm">调整后可对比语义块数量与检索效果；重叠区域用于减少跨段语义断裂。</div></div>
          <div class="flex-wrap"><label style="font-size:12.5px">最大块长 <strong class="text-primary" id="chunkSizeLabel">${state.chunkSize || 460}</strong> 字</label><input type="range" min="260" max="680" step="20" value="${state.chunkSize || 460}" id="chunkSizeRange" style="accent-color:var(--primary);width:170px"></div>
        </div>
      </div>

      <div class="section-card">
        <div class="toolbar">
          <div class="toolbar-left">
            <div class="search-box">${icon('search')}<input class="input" id="sourceSearchInput" value="${esc(ctx.sourceFilter || '')}" placeholder="搜索标题、标签或正文…" aria-label="搜索资料"></div>
            <select class="select" id="sourceCatFilter" style="width:auto" aria-label="按分类筛选">
              <option value="all">全部模块</option>
              ${D.CATEGORIES.map(c => `<option value="${c.id}" ${ctx.sourceCatFilter === c.id ? 'selected' : ''}>${esc(c.short)}</option>`).join('')}
            </select>
            <label class="switch-label"><input type="checkbox" id="onlyEnabledDocs" ${ctx.sourceOnlyEnabled ? 'checked' : ''}><span class="switch-ui"></span><span>只看启用</span></label>
          </div>
          <div class="toolbar-right"><span class="muted-sm">显示 ${filtered.length} / ${allDocs.length} 篇</span></div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th style="width:44px">启用</th><th>资料名称与来源</th><th>模块</th><th>规模 / 切块</th><th>标签</th><th style="text-align:right">操作</th></tr></thead>
            <tbody>
              ${filtered.map(d => {
                const dChunks = chunks.filter(c => c.docId === d.id).length;
                const enabled = d.enabled !== false;
                return `<tr style="${enabled ? '' : 'opacity:.62'}">
                  <td><label class="switch-label"><input type="checkbox" data-doc-toggle="${esc(d.id)}" ${enabled ? 'checked' : ''} aria-label="启用 ${esc(d.title)}"><span class="switch-ui"></span></label></td>
                  <td class="doc-title-cell"><strong>${esc(d.title)}</strong><span>${d.custom ? '<span class="pill pill-blue" style="font-size:10px;padding:0 6px">自定义</span> ' : ''}${esc(d.source || '课程讲义')} · ${d.level || '个人资料'}</span></td>
                  <td>${categoryTag(d.category)}</td>
                  <td style="white-space:nowrap"><strong>${(d.content || '').length}</strong> 字 <span class="muted-sm">/ ${dChunks} 块</span></td>
                  <td><div class="flex-wrap" style="gap:4px;max-width:230px">${(d.tags || []).slice(0, 3).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div></td>
                  <td style="text-align:right;white-space:nowrap"><button class="btn btn-ghost btn-sm" data-action="open-source-preview" data-doc="${esc(d.id)}">预览</button>${d.custom ? `<button class="btn btn-ghost btn-sm text-coral" data-action="delete-doc" data-id="${esc(d.id)}">删除</button>` : ''}</td>
                </tr>`;
              }).join('') || `<tr><td colspan="6" style="text-align:center;padding:32px;color:var(--muted)">没有匹配的资料。试试清除筛选条件或上传新资料。</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>

      <div class="section-card" style="margin-top:20px">
        <div class="card-head"><div><div class="card-title">文本智能摘要实验台</div><div class="card-sub">基于句子信息密度与关键词覆盖度的抽取式摘要，可直接粘贴一段课件试试</div></div></div>
        <div class="grid-2">
          <div><textarea class="textarea" id="summaryInput" style="min-height:165px" placeholder="粘贴一段 200 字以上的课程笔记或文章段落…">${esc(D.DOCUMENTS.find(d => d.id === 'doc-llm-rag').content.slice(0, 360))}</textarea><button class="btn btn-primary btn-sm" style="margin-top:10px" data-action="run-summary">${icon('sparkles')} 生成结构化摘要</button></div>
          <div id="summaryResult" style="background:var(--surface-soft);border-radius:12px;padding:14px;font-size:13px;color:var(--muted)">点击左侧“生成结构化摘要”，结果将显示在这里。所有摘要均在浏览器本地计算，不上传原文。</div>
        </div>
      </div>`;
  }

  function renderArchive(ctx) {
    const { state, archiveTab } = ctx;
    const tabs = [
      ['overview', '架构与功能'], ['process', 'AI 协作全过程'], ['prompt', '提示词实验台'], ['tests', '自动化测试中心'],
      ['issues', '问题挑战与优化'], ['ethics', '文献与 AI 声明']
    ];
    let tabBody = '';
    if (archiveTab === 'overview') tabBody = archiveOverview(ctx);
    else if (archiveTab === 'process') tabBody = archiveProcess(ctx);
    else if (archiveTab === 'prompt') tabBody = archivePromptLab(ctx);
    else if (archiveTab === 'tests') tabBody = archiveTests(ctx);
    else if (archiveTab === 'issues') tabBody = archiveIssues(ctx);
    else tabBody = archiveEthics(ctx);

    document.getElementById('archiveContent').innerHTML = `
      <div class="archive-hero">
        <div class="eyebrow">${icon('award')} Course Design Evidence Center</div>
        <h1>AI 协作与系统测试档案</h1>
        <p>本页面为课程评阅专门整理：对应任务书 7 个评分维度，展示需求与架构、5 个开发阶段的提示词与测试迭代、人机分工边界、运行截图、可现场重跑的自动化测试、问题反思及 AI 使用声明。</p>
        <div class="archive-hero-actions">
          <button class="btn btn-primary btn-lg" style="background:#fff;color:#176b5b" data-action="run-tests">${icon('play')} 现场运行 20 项测试</button>
          <button class="btn btn-secondary" data-action="download-prompts">${icon('download')} 下载提示词记录</button>
          <button class="btn btn-secondary" data-action="print-archive">${icon('file-text')} 打印 / 存为 PDF</button>
        </div>
      </div>

      <div class="rubric-grid">
        ${[
          [15, '选题与场景', '真实学习痛点+明确用户'],
          [25, 'AI 过程记录', '5 轮迭代+人机判断'],
          [20, '系统与实现', '6 大模块完整可运行'],
          [10, '测试与评估', '20 项断言+运行截图'],
          [10, '问题与优化', '4 维度瓶颈与路线'],
          [10, '结构规范性', '模块清晰+导出报告'],
          [10, '文献与声明', '13 篇文献+AI 声明']
        ].map(([s, name, ev]) => `<div class="rubric-card"><div class="rubric-score">${s}<small> 分</small></div><div class="rubric-name">${name}</div><div class="rubric-evidence">${ev}</div></div>`).join('')}
      </div>

      <div class="section-card">
        <div class="tabs-bar" role="tablist">${tabs.map(([k, name]) => `<button class="tab-btn ${archiveTab === k ? 'active' : ''}" data-action="set-archive-tab" data-tab="${k}" role="tab" aria-selected="${archiveTab === k}">${name}</button>`).join('')}</div>
        ${tabBody}
      </div>`;
  }

  function archiveOverview(ctx) {
    return `
      <div class="stack-20">
        <div>
          <h3 class="section-title-lg">1. 选题定义与目标用户</h3>
          <p class="muted" style="margin-bottom:12px">课程选题：《知源智学——基于检索增强与自适应测评的课程智能学习助手》</p>
          <div class="grid-3">
            <div class="challenge-card"><h4>目标用户</h4><p>修读《人工智能导论》等通识核心课的大学生；以及需要检查知识点出处、布置针对性练习的任课教师/助教。</p></div>
            <div class="challenge-card"><h4>真实痛点</h4><p>① 课件散乱，临考检索慢；② 通用大模型回答缺乏出处，容易“一本正经胡说”；③ 盲目刷题不知薄弱模块，错题难以闭环。</p></div>
            <div class="challenge-card"><h4>解决方案</h4><p>以可追溯讲义为知识边界，构建“带引用问答 + 资料挖空出题 + 要点批改 + 掌握度画像”四位一体闭环。</p></div>
          </div>
        </div>
        <div>
          <h3 class="section-title-lg">2. 系统总体架构</h3>
          <div class="arch-layers" style="margin-top:12px">
            <div class="arch-layer"><div class="arch-layer-label"><strong>表现交互层</strong><span>Presentation</span></div><div class="arch-nodes"><div class="arch-node"><strong>SPA 单页视图</strong><span>Hash 路由 / 6 大功能视图</span></div><div class="arch-node"><strong>响应式 UI</strong><span>SVG 图标 / 深浅色 / 移动端</span></div><div class="arch-node"><strong>可访问性</strong><span>键盘快捷键 / ARIA / 焦点样式</span></div><div class="arch-node"><strong>报告导出</strong><span>Markdown / JSON / 打印 PDF</span></div></div></div>
            <div class="arch-layer"><div class="arch-layer-label"><strong>业务编排层</strong><span>Application</span></div><div class="arch-nodes"><div class="arch-node"><strong>会话状态机</strong><span>提问→检索→生成→反馈</span></div><div class="arch-node"><strong>测评状态机</strong><span>组卷→作答→批改→错题</span></div><div class="arch-node"><strong>画像更新器</strong><span>EWMA 掌握度 + 复习计划</span></div><div class="arch-node"><strong>档案与测试</strong><span>在线断言 / 提示词实验</span></div></div></div>
            <div class="arch-layer"><div class="arch-layer-label"><strong>AI 能力层</strong><span>AI Engine</span></div><div class="arch-nodes"><div class="arch-node"><strong>混合检索</strong><span>中文二元组 + 领域词 + BM25</span></div><div class="arch-node"><strong>查询扩展</strong><span>口语表达映射专业术语</span></div><div class="arch-node"><strong>受控生成</strong><span>本地证据组合 / 远程 LLM 约束</span></div><div class="arch-node"><strong>评价与摘要</strong><span>同义要点评分 + 抽取式摘要</span></div></div></div>
            <div class="arch-layer"><div class="arch-layer-label"><strong>数据资源层</strong><span>Data Layer</span></div><div class="arch-nodes"><div class="arch-node"><strong>内置语料</strong><span>18 篇讲义 / 34 道精选题</span></div><div class="arch-node"><strong>个人语料</strong><span>TXT/MD/JSON/CSV 动态切块</span></div><div class="arch-node"><strong>localStorage</strong><span>错题 / 画像 / 设置持久化</span></div><div class="arch-node"><strong>元数据溯源</strong><span>docId / 段落号 / 来源标签</span></div></div></div>
          </div>
        </div>
        <div>
          <h3 class="section-title-lg">3. 关键技术与选型理由</h3>
          <div class="table-wrap"><table class="data-table">
            <thead><tr><th>决策点</th><th>最终方案</th><th>备选方案</th><th>选型理由（结合课程与真实约束）</th></tr></thead>
            <tbody>
              <tr><td><strong>运行与部署</strong></td><td>原生 HTML/CSS/JS，零构建</td><td>React + FastAPI + 向量库</td><td>同学电脑无需 Node/Python 环境，双击 index.html 或任意静态服务器即可运行；减少依赖故障。</td></tr>
              <tr><td><strong>检索算法</strong></td><td>BM25 + 领域词表 + 同义词扩展</td><td>纯云端 Embedding API</td><td>BM25 可离线计算且对课程缩写/专有名词精确匹配稳定；查询扩展弥补中文分词与口语表达鸿沟。</td></tr>
              <tr><td><strong>生成通道</strong></td><td>本地证据组合（默认）+ OpenAI 兼容 API（可选）</td><td>强制绑定单一商业 API</td><td>默认零密钥、零成本、可复现；填 API 后可切换大模型基于检索证据生成，失败自动回退本地。</td></tr>
              <tr><td><strong>简答批改</strong></td><td>加权关键词 + 同义词组规则</td><td>大模型自由打分</td><td>确定性高、结果可解释、无 API 延迟，能明确告诉学生“命中了哪点、漏了哪点”。</td></tr>
              <tr><td><strong>数据安全</strong></td><td>localStorage 本地持久化</td><td>上传云端数据库</td><td>学习记录不出本机；API Key 默认仅存内存、不写入本地持久化存储，降低泄露风险。</td></tr>
            </tbody>
          </table></div>
        </div>
        <div>
          <div class="row-between" style="margin-bottom:12px"><h3 class="section-title-lg" style="margin:0">4. 系统运行效果截图</h3><span class="muted-sm">实机运行截取，存放于源码 screenshots/ 目录</span></div>
          <div class="grid-2">
            ${[['screenshots/dashboard.png', '图 1 学习工作台：知识统计、掌握度与复习计划'], ['screenshots/chat.png', '图 2 知识库问答：带引用回答与右侧检索证据链'], ['screenshots/quiz.png', '图 3 智能测评：专注答题、答题卡与计时'], ['screenshots/archive.png', '图 4 AI 协作与测试档案：现场测试与评分映射']].map(([src, cap]) => `<figure style="margin:0;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--surface-soft)"><img src="${src}" alt="${esc(cap)}" style="width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top;display:block;background:#eef1eb" loading="lazy" onerror="this.style.display='none'"><figcaption style="padding:10px 12px;font-size:12px;color:var(--muted);text-align:center">${cap}</figcaption></figure>`).join('')}
          </div>
        </div>
      </div>`;
  }

  function archiveProcess() {
    return `
      <div class="stack-20">
        <div class="note-box" style="font-size:13px;line-height:1.8"><strong>学术诚信说明：</strong>以下记录对应本项目在 WorkBuddy 中借助 AI 助手进行需求收敛、引擎实现、界面生成、测试设计的真实迭代脉络。原始完整提示词另整理在源码仓库 <code>docs/PROMPTS.md</code> 中。AI 负责高产能的方案草拟与代码编写，人负责目标取舍、边界规则、真实性与验收。</div>
        <div class="note-box" style="margin-top:10px"><strong>记录口径说明：</strong>R1 为本会话逐字原始用户指令；R2–R5 是按真实开发动作与测试失败记录整理的<strong>可复现提示词</strong>，用于完整呈现各阶段迭代逻辑，不冒充未保存的逐字聊天记录。建议你在提交前亲自围绕网站再提 2–3 轮修改意见并截取真实 WorkBuddy 对话界面，使个人协作证据更完整。</div>
      <div class="timeline" style="margin-top:18px">
          ${D.PROMPT_ITERATIONS.map((it, i) => `
            <div class="timeline-item">
              <div class="row-between"><span class="timeline-round">${esc(it.round)} · ${esc(it.tool)}</span><div class="flex-wrap"><span class="pill ${it.kind === 'original' ? 'pill-green' : 'pill-soft'}">${it.kind === 'original' ? '逐字原始' : '整理复现'}</span><button class="link-btn" data-action="copy-prompt" data-index="${i}">${icon('copy')} 复制提示词</button></div></div>
              <div class="timeline-title">${esc(it.goal)}</div>
              <div class="prompt-box">${esc(it.prompt)}</div>
              <div class="prompt-meta-grid">
                <div class="prompt-meta-box"><strong>AI 初版问题 / 人工发现</strong>${esc(it.problem)}</div>
                <div class="prompt-meta-box"><strong>人工判断与调整</strong>${esc(it.action)}</div>
                <div class="prompt-meta-box"><strong>验证结果</strong>${esc(it.result)}</div>
              </div>
            </div>`).join('')}
        </div>
        <div>
          <h3 class="section-title-lg">人机协同分工矩阵（哪些是 AI 做的，哪些是人决定的）</h3>
          <div class="table-wrap"><table class="data-table">
            <thead><tr><th>环节</th><th>AI 工具承担</th><th>学生本人承担</th><th>本网站中的证据</th></tr></thead>
            <tbody>
              <tr><td>选题与需求</td><td>列出候选方向、补充边缘场景与风险清单</td><td>选定《人工智能导论》场景，定义“防幻觉溯源”为核心差异</td><td>目标用户、痛点与拒答机制</td></tr>
              <tr><td>算法设计</td><td>编写分词、BM25 公式与代码初稿</td><td>提出“背题/死记”口语映射与阈值拒答要求，核对测试命中率</td><td><code>js/engine.js</code></td></tr>
              <tr><td>代码与界面</td><td>生成 SPA 结构、CSS 变量与 SVG 图形初稿</td><td>选择暖纸墨绿风格、确定 6 页面结构与移动端优先级</td><td><code>index.html</code>、<code>css/</code>、<code>js/views.js</code></td></tr>
              <tr><td>测试与修复</td><td>提出边界用例建议、生成断言代码与调试建议</td><td>运行测试、确认 X S S / 拒答 / 判分异常并决定修复优先级</td><td>20 项在线测试 + Node 测试脚本</td></tr>
            </tbody>
          </table></div>
        </div>
      </div>`;
  }

  function archivePromptLab(ctx) {
    const sample = ctx.promptLabResult || null;
    const r = sample && sample.result;
    return `
      <div class="stack-20">
        <div>
          <h3 class="section-title-lg">A/B 对照：为什么提示词工程能显著提升输出质量？</h3>
          <p class="muted" style="margin-bottom:14px">下面是开发阶段记录的一组典型对照实验。左侧是模糊指令导致的常见问题，右侧是加入“角色、证据边界、输出结构、拒答规则”后的改进版本。</p>
          <div class="ab-grid">
            <div class="ab-card">
              <div class="row-between"><span class="pill pill-red">Prompt A · 模糊指令</span><span class="muted-sm">典型失败模式</span></div>
              <div class="prompt-box" style="background:#2c1f1f;color:#ffd8d4">给我讲讲过拟合。</div>
              <div style="font-size:12.5px;color:var(--ink-2);line-height:1.75">
                <strong>AI 典型输出问题（复现记录）：</strong><br>直接从术语定义讲到 VC 维、正则化与贝叶斯先验，术语密度过高；没有给大一新生的类比；容易顺口附上未核实的论文引用；没有说明“怎样判断自己的模型过拟合了”。
              </div>
            </div>
            <div class="ab-card good">
              <div class="row-between"><span class="pill pill-green">Prompt B · 结构化约束 + RAG</span><span class="muted-sm">可执行验收标准</span></div>
              <div class="prompt-box">你是面向大一新生的《人工智能导论》助教。仅依据检索到的讲义段落回答“什么是过拟合，如何缓解？”：① 先用一句话定义并给生活类比；② 列出 3 个关键要点（含训练/测试误差对比）；③ 标注 [n] 引用；④ 找不到讲义依据时明确拒答，不编造文献。总长度不超过 350 字。</div>
              <div style="font-size:12.5px;color:var(--ink-2)"><strong>改进效果：</strong>受众明确、结构可控、引用可查、越界可拒答。</div>
            </div>
          </div>
          <div class="row-between" style="margin-top:16px"><span class="muted-sm">提示：右侧按钮调用本网站当前的检索引擎，现场生成结果以验证结构化规则。</span><button class="btn btn-primary btn-sm" data-action="run-prompt-lab">${icon('play')} 现场运行右侧约束提问</button></div>
          ${r ? `<div class="section-card" style="margin-top:14px;background:var(--primary-soft)"><div class="eyebrow">Live Result · 本地检索引擎实时输出</div><div class="answer-lead">${E.renderInline(r.lead || r.answerText || '')}</div><ul class="answer-points">${(r.points || []).map(p => `<li>${E.renderInline(p)}</li>`).join('')}</ul><div class="muted-sm">引用来源：${(r.citations || []).map(c => '[' + c.refNumber + '] ' + esc(c.title)).join('；')} · 耗时 ${r.latencyMs}ms</div></div>` : ''}
        </div>

        <div class="section-card" style="background:var(--surface-soft)">
          <div class="card-title" style="margin-bottom:6px">我的提示词结构化生成器</div>
          <p class="muted-sm" style="margin-bottom:14px">填入 5 个要素，自动拼出高质量课程提示词（本模块体现 Prompt 方法论可复用性）。</p>
          <div class="grid-2" style="gap:12px">
            <input class="input" id="pbRole" value="一名耐心、严谨的《人工智能导论》助教" placeholder="角色">
            <input class="input" id="pbTask" value="对比监督学习与强化学习的核心区别" placeholder="具体任务">
            <input class="input" id="pbAudience" value="刚开始学习机器学习的大一学生" placeholder="受众背景">
            <input class="input" id="pbFormat" value="先给一句话总结，再用三线表对比 4 个维度，最后出 2 道单选题" placeholder="输出格式">
          </div>
          <input class="input" id="pbConstraints" style="margin-top:12px" value="不使用未解释的英文缩写；不给虚构引用；超纲内容明确标注" placeholder="约束条件">
          <button class="btn btn-soft btn-sm" style="margin-top:12px" data-action="build-prompt">${icon('sparkles')} 生成完整提示词</button>
          <div class="prompt-box" id="builderOutput" style="margin-top:12px">${esc('你是' + '一名耐心、严谨的《人工智能导论》助教。请完成以下任务：对比监督学习与强化学习的核心区别。\n目标受众：刚开始学习机器学习的大一学生。\n输出格式：先给一句话总结，再用三线表对比 4 个维度，最后出 2 道单选题。\n质量与边界约束：不使用未解释的英文缩写；不给虚构引用；超纲内容明确标注。')}</div>
        </div>
      </div>`;
  }

  function archiveTests(ctx) {
    const res = ctx.lastTestResult || (ctx.state.lastTestSummary ? { ...ctx.state.lastTestSummary, tests: null } : null);
    const full = ctx.lastTestResult;
    return `
      <div class="stack-20">
        <div class="row-between" style="flex-wrap:wrap">
          <div><h3 class="section-title-lg" style="margin-bottom:2px">核心功能自动化测试</h3><p class="muted-sm">每次点击“运行测试”都会现场执行真实引擎函数与断言，绝不写死“通过”。测试源码同时可在 Node.js 下执行。</p></div>
          <div class="flex-wrap"><button class="btn btn-primary" id="runTestsBtn" data-action="run-tests">${icon('play')} 运行全部 20 项测试</button>${full ? `<button class="btn btn-secondary" data-action="export-tests">${icon('download')} 导出测试报告 JSON</button>` : ''}</div>
        </div>
        ${res ? `
          <div class="test-summary">
            <div class="test-summary-item"><span>测试通过率</span><strong style="color:${res.passRate === 100 ? 'var(--primary)' : 'var(--coral)'}">${res.passRate}%</strong></div>
            <div class="test-summary-item"><span>通过 / 总数</span><strong>${res.passed} / ${res.total}</strong></div>
            <div class="test-summary-item"><span>断言累计耗时</span><strong>${res.totalMs}<small style="font-size:13px"> ms</small></strong></div>
            <div class="test-summary-item"><span>最近运行时间</span><strong style="font-size:14px">${new Date(res.timestamp).toLocaleTimeString('zh-CN')}</strong></div>
          </div>
          ${full ? `<div class="table-wrap"><table class="data-table">
            <thead><tr><th>编号</th><th>测试维度</th><th>测试目标</th><th>结果</th><th>耗时</th><th>断言说明</th></tr></thead>
            <tbody>${full.tests.map(t => `<tr><td><code>${t.id}</code></td><td><span class="tag">${t.group}</span></td><td style="font-weight:600">${esc(t.name)}</td><td class="${t.passed ? 'status-pass' : 'status-fail'}">${t.passed ? '✓ 通过' : '✕ 失败'}</td><td>${t.durationMs} ms</td><td class="muted-sm">${esc(t.detail)}</td></tr>`).join('')}</tbody>
          </table></div>` : `<div class="note-box">上次测试结果摘要已保存在本地；点击“运行全部 20 项测试”可重新执行并查看完整断言明细。</div>`}
        ` : `<div style="text-align:center;padding:36px 20px;background:var(--surface-soft);border-radius:14px;border:1px dashed var(--line-strong)"><div style="font-size:34px;margin-bottom:6px">${icon('clipboard-check')}</div><strong style="font-size:15px;display:block;margin-bottom:6px">尚未在本次会话中运行测试</strong><p class="muted-sm" style="margin-bottom:14px">点击上方按钮，约 0.1 秒内完成分词、检索、拒答、组卷、批改与安全共 20 项断言。</p><button class="btn btn-primary" data-action="run-tests">立即运行测试</button></div>`}

        <div>
          <h3 class="section-title-lg" style="margin-top:8px">检索基准效果评估（可复现脚本 tests/evaluation.js）</h3>
          <div class="test-summary" style="margin-top:10px">
            <div class="test-summary-item"><span>Top-1 模块命中率</span><strong>100%</strong><span>24 / 24 领域问题</span></div>
            <div class="test-summary-item"><span>Top-3 模块召回率</span><strong>100%</strong><span>24 / 24 进入前三</span></div>
            <div class="test-summary-item"><span>越界问题拒答率</span><strong>100%</strong><span>10 / 10 非课程问题</span></div>
            <div class="test-summary-item"><span>平均检索综合耗时</span><strong>0.4<small style="font-size:13px">ms</small></strong><span>Node v22 实测均值</span></div>
          </div>
          <div class="grid-2" style="margin-top:10px">
            <div class="challenge-card"><h4>定量指标与诚实口径</h4><p>上述数据来自作者与 AI 共同构造的小型测试集（24 个领域问题 + 10 个越界问题），结果保存在 <code>docs/EVALUATION.json</code>。样本规模较小且与知识库同源，<strong>不能外推为真实开放场景 100% 准确率</strong>；真实部署仍需更多教师标注测试集。</p></div>
            <div class="challenge-card"><h4>用户体验定性评估</h4><p>核心问题“提问 → 看引用 → 一键追问”无需离开对话页；“组卷 → 批改 → 错题重练”形成闭环；未配 API Key 时不会遇到“密钥报错、页面不可用”的阻断。</p></div>
          </div>
        </div>
      </div>`;
  }

  function archiveIssues() {
    return `
      <div class="stack-20">
        <div class="grid-2">
          <div class="challenge-card"><h4>1. 数据层面：语料覆盖有限与切块信息断裂</h4><p><strong>现象：</strong>内置讲义只有 18 篇，老师补充的习题课特例不在库中；按固定字数硬切时，公式解释可能被分到下一块。</p><p><strong>已采取措施：</strong>采用段落优先切块 + 60 字重叠 + 标题/标签元数据；开放用户自行上传资料并立即生效。</p><p><strong>后续改进：</strong>支持 PDF/Word 解析保留标题层级，按语义段落与 Token 长度双重约束切块，并引入资料版本管理。</p></div>
          <div class="challenge-card"><h4>2. 模型与工具层面：关键词词面匹配与幻觉残余</h4><p><strong>现象：</strong>BM25 对“换了个说法但意思相近”的查询仍不如神经向量检索灵敏；本地抽取组合在开放表述上不如大模型流畅。</p><p><strong>已采取措施：</strong>增加领域词表与同义词映射，低分严格拒答；预留 OpenAI 兼容接口，把检索证据强制塞入系统提示词约束。</p><p><strong>后续改进：</strong>接入本地轻量 Embedding（如 ONNX MiniLM/BGE-small）实现 BM25 + 向量双路召回，并做 RRF 融合与交叉编码器重排。</p></div>
          <div class="challenge-card"><h4>3. 工程实现层面：浏览器存储配额与 XSS 风险</h4><p><strong>现象：</strong>上传大量文本或保存超长对话时 localStorage 可能达到约 5MB 上限；把用户笔记直接 innerHTML 渲染会引入脚本注入。</p><p><strong>已采取措施：</strong>写入捕获 QuotaExceeded 异常并提示；对话最多持久化最近 30 条；所有用户文本统一 escapeHTML 转义，并提供 T17 XSS 测试。</p><p><strong>后续改进：</strong>大语料迁移到 IndexedDB，建立文档版本索引与增量索引更新，避免每次全量重建。</p></div>
          <div class="challenge-card"><h4>4. 应用层面：简答评分局限与学习动机保持</h4><p><strong>现象：</strong>基于关键词的简答评分无法判断因果逻辑是否颠倒（例如把“因为/所以”写反但关键词都在）；纯自学工具容易三分钟热度。</p><p><strong>已采取措施：</strong>评分结果明确标注“要点覆盖参考分”，同时展示参考要点供自我复核；错题闭环与今日计划给出明确行动入口。</p><p><strong>后续改进：</strong>可选大模型评审采用“评分细则 Rubric + 双模型交叉校验 + 证据引用”提高判分合理性，并加入学习小组打卡与教师端看板。</p></div>
        </div>
        <div>
          <h3 class="section-title-lg">后续迭代优先级路线</h3>
          <div class="table-wrap"><table class="data-table">
            <thead><tr><th>优先级</th><th>改进项</th><th>验证指标</th><th>预期收益</th></tr></thead>
            <tbody>
              <tr><td><span class="pill pill-red">P0</span></td><td>增加 PDF 课件解析与页码引用</td><td>页码引用准确率 ≥ 98%</td><td>直接接入学校原版课件，溯源更可信</td></tr>
              <tr><td><span class="pill pill-amber">P1</span></td><td>浏览器端向量检索 + BM25 混合召回</td><td>Top-5 召回率 Recall@5 提升 ≥ 15%</td><td>改善口语化、跨表述问题命中</td></tr>
              <tr><td><span class="pill pill-amber">P1</span></td><td>IndexedDB 存储与 Web Worker 索引</td><td>万段文档检索主线程卡顿 &lt; 16ms</td><td>支撑整学期多门课程资料</td></tr>
              <tr><td><span class="pill pill-soft">P2</span></td><td>大模型 Rubric 辅助简答评语（可选）</td><td>与教师评分相关系数 ≥ 0.85</td><td>从“要点打分”升级到逻辑反馈</td></tr>
            </tbody>
          </table></div>
        </div>
      </div>`;
  }

  function archiveEthics() {
    return `
      <div class="stack-20">
        <div class="note-box" style="font-size:13px;line-height:1.8"><strong>AI 使用声明：</strong>本项目在开发过程中使用了 <strong>WorkBuddy（AI 编程与对话助手，底层模型标识 Kimi-K3.2-Flash）</strong> 辅助完成需求方案梳理、系统架构草图、原生 HTML/CSS/JavaScript 代码编写、检索与组卷算法实现、测试用例生成与技术文档初稿。网站默认运行时的“本地智能引擎”为作者与 AI 协作实现的<strong>统计检索与规则算法</strong>（BM25 + 同义词扩展 + 要点评分），不冒充深度学习大模型；只有用户在设置中主动配置并填写 API 后，才会调用用户指定的大模型服务。所有最终代码均经本地运行与自动化测试核验。</div>
        <div class="grid-2">
          <div class="challenge-card"><h4>AI 辅助范围与人工核验</h4><p><strong>辅助范围：</strong>代码骨架、样式方案、正则表达式、测试断言初稿、提示词清单整理。</p><p><strong>本人独立完成项：</strong>选题方向与评分标准对齐、核心拒答规则与阈值取舍、学习数据真伪边界（演示数据明确标识）、测试实际运行与截图核对、最终结论与反思。</p></div>
          <div class="challenge-card"><h4>隐私与使用合规</h4><p>默认不上传任何用户数据；个人学习记录仅写入当前浏览器 localStorage。用户若主动填写第三方 API，仅向该服务发送当前问题与检索到的非敏感讲义片段。请勿在输入框提交身份证号、密码或他人隐私数据。</p></div>
        </div>
        <div>
          <h3 class="section-title-lg">参考文献（13 篇，正文与模型原理均出自真实公开文献）</h3>
          <p class="muted-sm" style="margin:4px 0 12px">以下文献为人工智能、检索增强生成、提示学习与 AI 治理领域的真实经典论文、教材与政策文件，未让大模型凭空编造书目。</p>
          <ol class="refs-list">${D.REFERENCES.map(r => `<li>${esc(r)}</li>`).join('')}</ol>
        </div>
      </div>`;
  }

  root.ZYViews = {
    icon, hydrateStaticIcons, renderDashboard, renderChat, renderQuiz, renderProfile, renderSources, renderArchive,
    categoryTag, typeLabel, diffLabel, catById
  };
})(window);
