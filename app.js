/* 副业图鉴 · 交互逻辑
 * 纯原生实现，不依赖任何第三方库。所有动态内容都来自 data.js 与 data2.js。 */
(function (SA) {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  /* ---------- 索引 ---------- */
  var CAT = {};
  SA.CATS.forEach(function (c) { CAT[c.id] = c; });

  var LISTS = SA.LISTS;
  var LIST = {};
  LISTS.forEach(function (l) { LIST[l.id] = l; });

  var ITEMS = SA.ITEMS;
  var NAME = new Map();
  ITEMS.forEach(function (it, i) {
    it.id = i;
    it.cat = CAT[it.c];
    var seen = {};
    it.lists = it.ls.filter(function (x) { if (seen[x[0]]) return false; seen[x[0]] = true; return true; }).map(function (x) { return x[0]; });
    it.listCount = it.lists.length;
    NAME.set(it.n, it);
    (it.a || '').split(' / ').forEach(function (a) { if (a && !NAME.has(a)) NAME.set(a, it); });
  });

  var REPO_CAT = {};
  var REPO_COLORS = ['blue', 'purple', 'indigo', 'cyan', 'mint', 'green', 'orange', 'gray'];
  SA.REPO_CATS.forEach(function (c, i) { REPO_CAT[c.id] = c; c.color = REPO_COLORS[i % REPO_COLORS.length]; });

  var REGIONS = {};
  SA.REGIONS.forEach(function (r) { REGIONS[r.id] = r; });

  /* ---------- 小工具 ---------- */
  function catVars(color) { return '--bcat:var(--b-' + color + ');--tcat:var(--t-' + color + ')'; }
  function dot(color, extra) { return '<span class="dot' + (extra || '') + '" style="background:var(--c-' + color + ')" aria-hidden="true"></span>'; }
  function srcLink(key) {
    var s = SA.SRCS[key];
    if (!s) return '';
    return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.label) + '</a>';
  }
  function fmtDate(iso) {
    var p = iso.split('-');
    if (p.length === 3) return p[0] + ' 年 ' + parseInt(p[1], 10) + ' 月 ' + parseInt(p[2], 10) + ' 日';
    if (p.length === 2) return p[0] + ' 年 ' + parseInt(p[1], 10) + ' 月';
    return iso + ' 年';
  }
  function fmtStars(n) { return n >= 10000 ? (n / 10000).toFixed(1).replace(/\.0$/, '') + ' 万' : String(n); }

  /* 榜单内的排序：数字位次优先；带字母的是特殊标记 */
  function sortKey(pos) {
    if (typeof pos === 'number') return pos;
    var m = /^([a-z]+)(\d*)$/.exec(String(pos));
    if (!m) return 999;
    var base = m[1] === 'x' ? 100 : 0;
    return base + (m[2] ? parseInt(m[2], 10) : 60);
  }
  function listRows(listId) {
    return ITEMS.filter(function (it) { return it.ls.some(function (x) { return x[0] === listId; }); })
      .map(function (it) {
        var m = it.ls.filter(function (x) { return x[0] === listId; })[0];
        return { it: it, pos: m[1], label: m[2] || it.n };
      })
      .sort(function (a, b) { return sortKey(a.pos) - sortKey(b.pos); });
  }
  function isRanked(list) { return list.ranked === true || list.ranked === 'first'; }
  function isFirst(list, pos) { return pos === 1 && isRanked(list); }
  /* 一个条目在各榜单上的最靠前位置，用于排序 */
  function minPos(it) {
    return it.ls.length ? Math.min.apply(null, it.ls.map(function (m) { return sortKey(m[1]); })) : 999;
  }

  /* 位置在界面上的说法 */
  function posText(list, pos, it) {
    if (typeof pos === 'number') {
      if (list.ranked === true) return '第 ' + pos + ' 位';
      if (list.ranked === 'first') return pos === 1 ? '第 1 名' : '榜单第 ' + pos + ' 位';
      return '榜单第 ' + pos + ' 位';
    }
    var p = String(pos);
    if (list.id === 'netcredit') return p === 'x1' ? '全榜最高' : 'AI 类最高';
    if (list.id === 'cyd-region') return '「' + (it && it.rg ? it.rg : '') + '」的特色副业';
    if (list.id === 'qq6') {
      var s = list.strategies[parseInt(p.slice(1), 10) - 1];
      return s ? '策略：' + s.n : '';
    }
    if (list.id === 'tw1111') return parseInt(p.slice(1), 10) <= 4 ? '原文：常见于男生的选择' : '原文：常见于女生的选择';
    return '报告中点名';
  }
  function posBadge(list, pos) { return typeof pos === 'number' ? String(pos) : '·'; }

  /* ---------- 详情弹层 ---------- */
  var sheet = $('#sheet');
  var backdrop = $('#sheetBackdrop');
  var lastFocus = null;
  var navIds = [];
  var closeTimer = null;

  function sheetHTML(it) {
    var idx = navIds.indexOf(it.id);
    var prev = idx > 0 ? ITEMS[navIds[idx - 1]] : null;
    var next = idx > -1 && idx < navIds.length - 1 ? ITEMS[navIds[idx + 1]] : null;

    var related = ITEMS.filter(function (x) { return x !== it && x.c === it.c; })
      .sort(function (a, b) { return b.listCount - a.listCount || a.n.localeCompare(b.n, 'zh'); }).slice(0, 6);

    var html = '';
    html += '<button class="sheet-close" type="button" aria-label="关闭详情">' +
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    html += '<span class="sheet-cat" style="' + catVars(it.cat.color) + '">' + dot(it.cat.color) + esc(it.cat.name) + '</span>';
    html += '<h2 class="sheet-title" id="sheetTitle">' + esc(it.n) + '</h2>';
    if (it.a) html += '<p class="sheet-alias">也叫：' + esc(it.a.replace(/ \//g, '、')) + '</p>';

    html += '<div class="sheet-facts">' +
      '<div class="fact"><small>门槛</small><span>' + esc(SA.LEVELS[it.l].name) + '</span></div>' +
      '<div class="fact"><small>方式</small><span>' + esc(SA.MODES[it.m]) + '</span></div>' +
      '<div class="fact"><small>收录榜单</small><span>' + it.listCount + ' 份</span></div></div>';

    html += '<h4>是什么</h4><p class="sheet-body">' + esc(it.d) + '</p>';
    html += '<h4>怎么做</h4><p class="sheet-body">' + esc(it.h) + '</p>';

    if (it.rg) {
      html += '<div class="ref">在《2024 闲鱼副业产业带报告》的地域地图里，这是「' + esc(it.rg) + '」的特色副业。<small>来源：' + srcLink('cyd') + '</small></div>';
    }
    if (it.ref) {
      html += '<div class="ref">' + esc(it.ref) + '<small>来源：' + srcLink(it.src) + '</small></div>';
    }
    if (it.w) html += '<div class="callout callout-warn warn"><strong>注意</strong>　' + esc(it.w) + '</div>';

    if (it.ls.length) {
      html += '<h4>出现在这些榜单</h4><div class="listing">';
      it.ls.slice().sort(function (a, b) { return sortKey(a[1]) - sortKey(b[1]); }).forEach(function (m) {
        var l = LIST[m[0]];
        html += '<button type="button" data-goto-list="' + l.id + '">' +
          '<span><span class="l-title">' + esc(l.title) + '</span><span class="l-pub">' + esc(l.publisher) + (m[2] ? ' · 榜单上写作「' + esc(m[2]) + '」' : '') + '</span></span>' +
          '<span class="l-pos">' + esc(posText(l, m[1], it)) + '</span></button>';
      });
      html += '</div>';
    }

    if (related.length) {
      html += '<h4>同类副业</h4><div class="chips">' + related.map(function (x) {
        return '<button class="mini-chip is-link" type="button" data-id="' + x.id + '">' + dot(x.cat.color) + esc(x.n) + '</button>';
      }).join('') + '</div>';
    }

    html += '<div class="sheet-nav">' +
      (prev ? '<button class="link-btn" type="button" data-id="' + prev.id + '">← ' + esc(prev.n) + '</button>' : '<span></span>') +
      (next ? '<button class="link-btn" type="button" data-id="' + next.id + '" style="text-align:right">' + esc(next.n) + ' →</button>' : '<span></span>') +
      '</div>';
    return html;
  }

  function openSheet(id, ctxIds) {
    var it = ITEMS[id];
    if (!it) return;
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    navIds = ctxIds || [id];
    if (sheet.hidden) lastFocus = document.activeElement;
    sheet.innerHTML = sheetHTML(it);
    sheet.scrollTop = 0;
    if (sheet.hidden) {
      sheet.hidden = false;
      backdrop.hidden = false;
      sheet.style.opacity = '0';
      requestAnimationFrame(function () {
        sheet.style.opacity = '';
        backdrop.classList.add('is-open');
        sheet.classList.add('is-open');
      });
    }
    document.body.style.overflow = 'hidden';
    $('.sheet-close', sheet).focus();
  }

  function closeSheet() {
    if (sheet.hidden) return;
    backdrop.classList.remove('is-open');
    sheet.classList.remove('is-open');
    document.body.style.overflow = '';
    closeTimer = setTimeout(function () {
      sheet.hidden = true;
      backdrop.hidden = true;
      sheet.innerHTML = '';
      closeTimer = null;
    }, 340);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
    navIds = [];
  }

  function trapFocus(e) {
    if (sheet.hidden || e.key !== 'Tab') return;
    var focusable = $$('button, a[href]', sheet).filter(function (el) { return el.offsetParent !== null; });
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- 榜单 ---------- */
  var currentList = 'forbes100';

  function headHTML(l) {
    var html = '<div class="panel-head"><span class="panel-eyebrow">' + esc(l.publisher) + ' · ' + esc(fmtDate(l.date)) + '</span>' +
      '<span class="panel-badge' + (l.partial ? ' is-partial' : '') + '">' + esc(l.badge) + '</span></div>';
    html += '<h3 class="panel-title">' + esc(l.title) + '</h3>';
    html += '<p class="panel-summary">' + esc(l.summary) + '</p>';
    if (l.quote) html += '<div class="poster"><p class="poster-line">' + esc(l.quote) + '</p><div class="poster-tags"><span>闲鱼「闲鱼简历」地铁文案</span></div></div>';
    if (l.facts && l.facts.length) html += '<ul class="facts">' + l.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>';
    if (l.criteria) html += '<p class="panel-criteria"><strong>评选依据</strong>　' + esc(l.criteria) + '</p>';
    if (l.note) html += '<p class="panel-note">' + esc(l.note) + '</p>';
    if (l.caution) html += '<div class="callout callout-warn"><strong>请留意</strong>　' + esc(l.caution) + '</div>';
    return html;
  }

  function footHTML(l) {
    if (!l.sources || !l.sources.length) return '';
    return '<div class="source-links"><span>原文</span>' + l.sources.map(srcLink).join('') + '</div>';
  }

  function rowHTML(l, pos, label, it) {
    var first = isFirst(l, pos);
    var name = label && label !== it.n
      ? esc(label) + '<span class="as">　即「' + esc(it.n) + '」</span>'
      : esc(it.n) + (it.a && it.a.length <= 10 ? '<span class="as">　' + esc(it.a) + '</span>' : '');
    var more = it.listCount > 1 ? '<span class="tag tag-lists">另见 ' + (it.listCount - 1) + ' 份</span>' : '';
    return '<li><button class="row" type="button" data-id="' + it.id + '" data-ctx="' + l.id + '" aria-haspopup="dialog">' +
      '<span class="pos' + (first ? ' first' : '') + '">' + esc(posBadge(l, pos)) + '</span>' +
      '<span class="row-main"><span class="row-name">' + name + '</span><span class="row-desc">' + esc(it.d) + '</span></span>' +
      '<span class="row-side">' + more + '<span class="tag tag-cat" style="' + catVars(it.cat.color) + '">' + esc(it.cat.name) + '</span></span>' +
      '</button></li>';
  }

  function itemsHTML(l) {
    var rows = listRows(l.id);
    var main = rows.filter(function (r) { return String(r.pos).charAt(0) !== 'x'; });
    var html = '<div class="panel-section-title">' + main.length + ' 项 · ' + (isRanked(l) ? '按榜单名次' : '按原榜单顺序') + '</div><ul class="rows">';
    main.forEach(function (r) { html += rowHTML(l, r.pos, r.label, r.it); });
    html += '</ul>';

    if (l.id === 'xianyu2024') {
      var posters = Object.keys(l.posters).map(function (n) {
        var p = l.posters[n];
        var it = NAME.get(n);
        return '<li><button class="row" type="button" data-id="' + it.id + '" data-ctx="' + l.id + '" aria-haspopup="dialog">' +
          '<span class="pos word">海报</span>' +
          '<span class="row-main"><span class="row-name">' + esc(p.label || n) + '</span><span class="row-desc">' + esc(p.line) + '</span>' +
          '<span class="poster-tags"><span>' + esc(p.tag) + '</span></span></span>' +
          '<span class="row-side"><span class="tag tag-cat" style="' + catVars(it.cat.color) + '">' + esc(it.cat.name) + '</span></span></button></li>';
      }).join('');
      html += '<div class="panel-section-title">官方地铁海报上的六种副业</div><ul class="rows">' + posters + '</ul>';
    }

    if (l.id === 'forbes100') {
      html += '<div class="panel-section-title">官方通稿还提到</div><ul class="facts">' +
        SA.EXTRA_NOTES.map(function (x) { return '<li><strong>' + esc(x.n) + '</strong>　' + esc(x.d) + '</li>'; }).join('') + '</ul>';
    }

    if (l.extra) {
      html += '<div class="panel-section-title">不在前十，但报价最高</div><ul class="rows">' + l.extra.map(function (x) {
        var it = NAME.get(x.n);
        return '<li><button class="row" type="button" data-id="' + it.id + '" data-ctx="' + l.id + '" aria-haspopup="dialog">' +
          '<span class="pos first">' + (x.n === '营销策略' ? '1' : 'AI') + '</span>' +
          '<span class="row-main"><span class="row-name">' + esc(x.n) + '</span><span class="row-desc">' + esc(it.d) + '</span></span>' +
          '<span class="row-side"><span class="tag">' + esc(x.ref) + '</span></span></button></li>';
      }).join('') + '</ul>';
    }
    return html;
  }

  function chipButton(n) {
    var it = NAME.get(n);
    if (!it) return '';
    return '<button class="mini-chip is-link" type="button" data-id="' + it.id + '">' + dot(it.cat.color) + esc(n) + '</button>';
  }

  function regionHTML(l) {
    return '<div class="panel-section-title">各地特色副业</div><div class="region-grid-list">' + l.regions.map(function (r) {
      return '<div class="region-card"><h4>' + esc(r.name) + '</h4><p>' + esc(r.note) + '</p><div class="chips">' +
        r.names.map(chipButton).join('') + '</div></div>';
    }).join('') + '</div>';
  }

  function strategyHTML(l) {
    return '<div class="panel-section-title">六种增收策略</div><div class="strategy-list">' + l.strategies.map(function (s, i) {
      var chips = s.names.map(chipButton).join('');
      return '<div class="strategy"><span class="pos">' + (i + 1) + '</span><div><h4>' + esc(s.n) + '</h4><p>' + esc(s.d) + '</p>' +
        '<p class="ref">' + esc(s.ref) + '</p>' + (chips ? '<div class="chips">' + chips + '</div>' : '') + '</div></div>';
    }).join('') + '</div>';
  }

  function platformHTML(l) {
    return '<div class="panel-section-title">清单里出现的平台</div><div class="platform-table">' + l.platforms.map(function (p) {
      return '<div class="platform-row"><strong>' + esc(p.n) + '</strong><span>' + esc(p.d) + '</span>' +
        (p.ref ? '<em>' + esc(p.ref) + '</em>' : '') + '</div>';
    }).join('') + '</div>';
  }

  function typesHTML(l) {
    var html = '<div class="panel-section-title">六大类型</div><div class="type-grid">' + l.types.map(function (t) {
      return '<div class="type-card"><h4>' + esc(t.n) + '</h4><p class="sub">' + esc(t.sub) + '</p><p>' + esc(t.items) + '</p>' +
        '<p>适合：' + esc(t.fit) + '</p><p class="income">收入：' + esc(t.income) + '</p></div>';
    }).join('') + '</div>';
    html += '<div class="panel-section-title">原文按性别列出的“常见倾向”</div><div class="strategy-list">' + l.faq.map(function (f) {
      return '<div class="strategy"><div><h4>' + esc(f.q) + '</h4><div class="chips">' + f.names.map(chipButton).join('') + '</div></div></div>';
    }).join('') + '</div>';
    html += '<p class="panel-note">原文也说明：副业并没有太多性别限制，应该按照兴趣和个人技能来选择。</p>';
    return html;
  }

  function renderList(id) {
    var l = LIST[id];
    currentList = id;
    var panel = $('#listPanel');
    panel.setAttribute('aria-labelledby', 'tab-' + id);
    var html = headHTML(l);
    if (l.kind === 'items') html += itemsHTML(l);
    else if (l.kind === 'region') html += regionHTML(l);
    else if (l.kind === 'strategy') html += strategyHTML(l);
    else if (l.kind === 'platform') html += platformHTML(l);
    else if (l.kind === 'types') html += typesHTML(l);
    html += footHTML(l);
    panel.innerHTML = html;
    panel.scrollTop = 0;
    $$('.list-card', $('#listsNav')).forEach(function (b) {
      var on = b.dataset.list === id;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
  }

  function goToList(id, scroll) {
    renderList(id);
    if (scroll !== false) $('#lists').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderListsNav() {
    $('#listsNav').innerHTML = SA.GROUPS.map(function (g) {
      var cards = LISTS.filter(function (l) { return l.group === g.id; }).map(function (l) {
        return '<button class="list-card' + (l.partial ? ' is-partial' : '') + '" type="button" role="tab" id="tab-' + l.id + '" aria-selected="false" aria-controls="listPanel" data-list="' + l.id + '" tabindex="-1">' +
          '<span class="list-card-top"><span class="list-card-pub">' + esc(l.publisher) + '</span><span class="list-card-badge">' + esc(l.badge) + '</span></span>' +
          '<span class="list-card-title">' + esc(l.title) + '</span>' +
          '<span class="list-card-tag">' + esc(l.tagline) + '</span></button>';
      }).join('');
      return '<div class="nav-group" role="group" aria-label="' + esc(g.name) + '"><p class="nav-group-title">' + esc(g.name) + '<span>' + esc(g.hint) + '</span></p>' + cards + '</div>';
    }).join('');
  }

  /* ---------- 副业库 ---------- */
  var ex = { q: '', cat: 'all', level: 'all', mode: 'all', list: 'all', sort: 'lists', shown: 40 };
  var PAGE = 40;
  var currentIds = [];

  function hay(it) { return (it.n + ' ' + (it.a || '') + ' ' + it.d + ' ' + it.h + ' ' + it.cat.name).replace(/\s+/g, '').toLowerCase(); }

  function filtered() {
    var q = ex.q.replace(/\s+/g, '').toLowerCase();
    var rows = ITEMS.filter(function (it) {
      if (ex.cat !== 'all' && it.c !== ex.cat) return false;
      if (ex.level !== 'all' && it.l !== parseInt(ex.level, 10)) return false;
      if (ex.mode !== 'all' && it.m !== ex.mode && it.m !== 'both') return false;
      if (ex.list !== 'all' && it.lists.indexOf(ex.list) === -1) return false;
      if (q && hay(it).indexOf(q) === -1) return false;
      return true;
    });
    rows.sort(function (a, b) {
      if (ex.sort === 'name') return a.n.localeCompare(b.n, 'zh-Hans-CN');
      if (ex.sort === 'level') return a.l - b.l || b.listCount - a.listCount || a.n.localeCompare(b.n, 'zh');
      return b.listCount - a.listCount || minPos(a) - minPos(b) || a.n.localeCompare(b.n, 'zh');
    });
    return rows;
  }

  function renderExplorer() {
    var rows = filtered();
    currentIds = rows.map(function (r) { return r.id; });
    var shown = rows.slice(0, ex.shown);
    $('#resultRows').innerHTML = shown.map(function (it) {
      return '<li><button class="row" type="button" data-id="' + it.id + '" data-ctx="explorer" aria-haspopup="dialog">' +
        dot(it.cat.color) +
        '<span class="row-main"><span class="row-name">' + esc(it.n) + '</span><span class="row-desc">' + esc(it.d) + '</span></span>' +
        '<span class="row-side"><span class="tag">' + esc(SA.LEVELS[it.l].name) + '</span><span class="tag">' + esc(SA.MODES[it.m]) + '</span>' +
        '<span class="tag tag-cat" style="' + catVars(it.cat.color) + '">' + esc(it.cat.name) + '</span>' +
        (it.listCount > 1 ? '<span class="tag tag-lists">' + it.listCount + ' 份榜单</span>' : '') + '</span></button></li>';
    }).join('');

    var filteredOn = ex.q || ex.cat !== 'all' || ex.level !== 'all' || ex.mode !== 'all' || ex.list !== 'all';
    var active = $$('#catChips .chip').filter(function (c) { return c.getAttribute('aria-pressed') === 'true'; });
    var catName = active.length && ex.cat !== 'all' ? active[0].textContent.replace(/\d+$/, '').trim() : '';
    $('#resultCount').textContent = '共 ' + rows.length + ' 项副业' + (filteredOn ? '（已筛选' + (ex.q ? '：' + ex.q : '') + (catName ? '：' + catName : '') + '）' : '');

    $('#emptyState').hidden = rows.length !== 0;
    var more = $('#loadMore');
    more.hidden = rows.length <= ex.shown;
    more.textContent = '显示更多（还有 ' + (rows.length - ex.shown) + ' 项）';
  }

  function renderExplorerControls() {
    var counts = {};
    ITEMS.forEach(function (it) { counts[it.c] = (counts[it.c] || 0) + 1; });
    $('#catChips').innerHTML = '<button class="chip" type="button" data-cat="all" aria-pressed="true">全部<span class="count">' + ITEMS.length + '</span></button>' +
      SA.CATS.map(function (c) {
        return '<button class="chip" type="button" data-cat="' + c.id + '" aria-pressed="false" title="' + esc(c.hint) + '">' + dot(c.color) + esc(c.name) + '<span class="count">' + counts[c.id] + '</span></button>';
      }).join('');

    $('#levelSeg').innerHTML = '<button type="button" data-level="all" aria-pressed="true">全部门槛</button>' +
      SA.LEVELS.slice(1).map(function (l, i) {
        var n = ITEMS.filter(function (it) { return it.l === i + 1; }).length;
        return '<button type="button" data-level="' + (i + 1) + '" aria-pressed="false" title="' + esc(l.hint) + '">' + l.name + '</button>';
      }).join('');

    $('#modeSeg').innerHTML = [['all', '全部'], ['on', '线上'], ['off', '线下']].map(function (m) {
      return '<button type="button" data-mode="' + m[0] + '" aria-pressed="' + (m[0] === 'all') + '">' + m[1] + '</button>';
    }).join('');

    $('#listSelect').innerHTML = '<option value="all">所有榜单</option>' + SA.GROUPS.map(function (g) {
      return '<optgroup label="' + esc(g.name) + '">' + LISTS.filter(function (l) { return l.group === g.id; }).map(function (l) {
        var n = listRows(l.id).length;
        return '<option value="' + l.id + '">' + esc(l.title) + '（' + n + '）</option>';
      }).join('') + '</optgroup>';
    }).join('');
  }

  function resetExplorer() {
    ex.q = ''; ex.cat = 'all'; ex.level = 'all'; ex.mode = 'all'; ex.list = 'all'; ex.shown = PAGE;
    $('#searchInput').value = '';
    $('#listSelect').value = 'all';
    $$('#catChips .chip').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.cat === 'all' ? 'true' : 'false'); });
    $$('#levelSeg button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.level === 'all'); });
    $$('#modeSeg button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.mode === 'all'); });
    renderExplorer();
  }

  /* ---------- 首屏与总览 ---------- */
  function renderHero() {
    var countries = SA.REGIONS.filter(function (r) { return r.id !== 'xg'; }).length;
    var deck = [
      { name: 'P图修图', eyebrow: '福布斯中国副业 100 · 榜首', figure: '第 1' },
      { name: '就医陪诊', eyebrow: '出现在三份榜单里', figure: '3 份' },
      { name: '焦点团体', eyebrow: 'NetCredit 零经验高薪榜 · 时薪约 $28', figure: 'Top 1' }
    ];
    $('#heroDeck').innerHTML = deck.map(function (d) {
      var it = NAME.get(d.name);
      return '<li><button class="deck-card reveal" type="button" data-id="' + it.id + '" data-ctx="explorer" aria-haspopup="dialog" style="--d:.2s">' +
        '<span class="deck-eyebrow">' + esc(d.eyebrow) + '</span>' +
        '<span class="deck-figure" aria-hidden="true">' + esc(d.figure) + '</span>' +
        '<span class="deck-name">' + esc(it.n) + '</span>' +
        '<span class="deck-text">' + esc(it.d) + '</span>' +
        '<span class="deck-more">查看详情<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5.5l6.5 6.5L9 18.5"/></svg></span>' +
        '</button></li>';
    }).join('');

    var stats = [
      [LISTS.length, '份榜单与清单'],
      [ITEMS.length, '项副业，逐条拆解'],
      [SA.REPOS.length, '个 GitHub 开源项目'],
      [countries, '个国家与地区的数据']
    ];
    $('#heroStats').innerHTML = stats.map(function (s) {
      return '<li><p class="stat-value">' + s[0] + '</p><p class="stat-label">' + esc(s[1]) + '</p></li>';
    }).join('');

    $('#heroLede').textContent = '把散落在各家报告里的副业榜单收在一处。每一项都说明它是什么、怎么赚钱、出现在哪份榜单的什么位置，另有 ' +
      SA.REPOS.length + ' 个 GitHub 开源项目和 ' + countries + ' 个国家与地区的副业数据；再用 1950 条公开差评挖出 11 个可以验证的机会。';

    $('#listsLede').textContent = LISTS.length + ' 份榜单与清单，按发布方分成三组。先选一份，再按原榜单的顺序看每一项；点开任意一项可以看详情。';
    $('#githubLede').textContent = '收录了 ' + SA.REPOS.length + ' 个与副业有关的开源仓库，按主题分成 ' + SA.REPO_CATS.length + ' 类：从副业方法论、AI 变现，到一人公司的案例与工具。';
    $('#updatedAt').textContent = SA.updated.replace(/-(\d+)-(\d+)$/, ' 年 $1 月 $2 日').replace(/^(\d{4})/, '$1');
  }

  function renderBento() {
    var cn = REGIONS.cn, us = REGIONS.us, jp = REGIONS.jp, uk = REGIONS.uk;
    var split = function (s) { var m = /^([^\s]+)\s*(.*)$/.exec(s); return m ? { v: m[1], u: m[2] } : { v: s, u: '' }; };
    var a = split(cn.headline), c = split(jp.headline);
    var five = listRows('newjobs96').filter(function (r) { return typeof r.pos === 'number' && r.pos <= 5; });

    $('#bento').innerHTML =
      '<div class="tile reveal"><div><p class="tile-value">' + esc(a.v) + (a.u ? '<em>' + esc(a.u) + '</em>' : '') + '</p>' +
      '<p class="tile-label">' + esc(cn.sub) + '</p></div><p class="tile-note">2024 年：' + esc(cn.rows[5][1]) + '</p></div>' +

      '<div class="tile reveal" style="--d:.06s"><div><p class="tile-value">' + esc(us.headline) + '<em>对比</em>47%</p>' +
      '<p class="tile-label">两项美国调查给出的“有副业的美国人”比例，时间只差三个月。</p></div>' +
      '<p class="tile-note">月均副业收入分别为 $1,242 和 $2,038。</p></div>' +

      '<div class="tile reveal" style="--d:.12s"><div><p class="tile-value">' + esc(c.v) + (c.u ? '<em>' + esc(c.u) + '</em>' : '') + '</p>' +
      '<p class="tile-label">' + esc(jp.sub) + '</p></div><p class="tile-note">就业者总数约 6800 万人。</p></div>' +

      '<div class="tile reveal" style="--d:.06s"><div><p class="tile-value">£1,000<em>提高到</em>£3,000</p>' +
      '<p class="tile-label">英国副业免税额度（trading allowance），2027 年 4 月 6 日起。</p></div>' +
      '<p class="tile-note">' + esc(uk.rows[2][0] + '：' + uk.rows[2][1]) + '</p></div>' +

      '<div class="tile tile-wide reveal bar-tile" style="--d:.1s"><div class="tile-head"><strong>闲鱼上增长最快的两类副业服务</strong><span>订单量同比增长</span></div>' +
      '<div class="bars">' +
      '<div class="bar-track"><div class="bar-fill g1" style="--w:100%" role="img" aria-label="个人成长类订单同比增长 158.01%"></div></div>' +
      '<div class="bar-track"><div class="bar-fill g2" style="--w:67.8%" role="img" aria-label="情感陪伴类订单同比增长 107.41%"></div></div>' +
      '</div><div class="tile-head" style="margin:0"><strong>个人成长类 +158.01%</strong><strong>情感陪伴类 +107.41%</strong></div></div>' +

      '<div class="tile tile-wide reveal" style="--d:.14s"><p class="tile-label" style="max-width:none">最有潜力纳入《国家职业分类大典》的五个闲鱼新职业</p>' +
      '<div class="chips">' + five.map(function (r) {
        return '<button class="mini-chip is-link" type="button" data-goto-list="newjobs96">' + dot(r.it.cat.color) + esc(r.label) + '</button>';
      }).join('') + '</div><p class="tile-note">来源：中国新就业形态研究中心 2025 年 12 月报告。</p></div>';

    $('#insights').innerHTML = SA.INSIGHTS.map(function (x, i) {
      return '<li class="insight reveal" style="--d:' + (i % 2) * 0.06 + 's"><h4>' + esc(x.n) + '</h4><p>' + esc(x.d) + '</p></li>';
    }).join('');
  }

  /* ---------- GitHub ---------- */
  var rp = { cat: 'all', sort: 'stars' };

  function renderRepos() {
    var rows = SA.REPOS.filter(function (r) { return rp.cat === 'all' || r.c === rp.cat; });
    rows.sort(rp.sort === 'pushed'
      ? function (x, y) { return y.p.localeCompare(x.p) || y.s - x.s; }
      : function (x, y) { return y.s - x.s; });

    $('#repoGrid').innerHTML = rows.map(function (r, i) {
      var parts = r.r.split('/');
      var color = REPO_CAT[r.c].color;
      return '<a class="repo" href="https://github.com/' + r.r + '" target="_blank" rel="noopener noreferrer" style="--i:' + Math.min(i, 11) + ';' + catVars(color) + '" aria-label="在 GitHub 上打开 ' + esc(r.r) + '">' +
        '<span class="repo-top"><span class="repo-avatar" aria-hidden="true">' + esc(parts[0].slice(0, 2)) +
        '<img src="https://github.com/' + encodeURIComponent(parts[0]) + '.png?size=96" alt="" width="42" height="42" loading="lazy" decoding="async" onerror="this.remove()"></span>' +
        '<span><span class="repo-owner">' + esc(parts[0]) + '</span><span class="repo-name">' + esc(parts[1]) + '</span></span></span>' +
        '<span class="repo-desc">' + esc(r.d) + '</span>' +
        (r.w ? '<span class="repo-warn"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5l9 15.5H3z"/><path d="M12 10.5v4.2M12 17.4v.1"/></svg><span>' + esc(r.w) + '</span></span>' : '') +
        '<span class="repo-meta"><span><strong>★ ' + fmtStars(r.s) + '</strong></span><span>更新于 ' + esc(r.p) + '</span>' +
        (r.lic ? '<span>' + esc(r.lic) + '</span>' : '') + (r.lang ? '<span>' + esc(r.lang) + '</span>' : '') + '</span></a>';
    }).join('');

    var counts = {};
    SA.REPOS.forEach(function (r) { counts[r.c] = (counts[r.c] || 0) + 1; });
    $('#repoChips').innerHTML = '<button class="chip" type="button" data-rcat="all" aria-pressed="' + (rp.cat === 'all') + '">全部<span class="count">' + SA.REPOS.length + '</span></button>' +
      SA.REPO_CATS.map(function (c) {
        return '<button class="chip" type="button" data-rcat="' + c.id + '" aria-pressed="' + (rp.cat === c.id) + '">' + dot(c.color) + esc(c.name) + '<span class="count">' + counts[c.id] + '</span></button>';
      }).join('');

    $('#autoCaution').hidden = !(rp.cat === 'all' || rp.cat === 'auto');
    if (!$('#autoCaution').hidden) $('#autoCaution').innerHTML = '<strong>关于“被动收入”类仓库</strong>　' + esc(SA.AUTO_CAUTION);
  }

  /* ---------- 全球 ---------- */
  function renderGlobal() {
    $('#regionGrid').innerHTML = SA.REGIONS.map(function (r) {
      return '<article class="region reveal"><p class="region-id">' + esc(r.name) + '</p>' +
        '<p class="region-value">' + esc(r.headline) + '</p><p class="region-sub">' + esc(r.sub) + '</p>' +
        '<dl>' + r.rows.map(function (row) {
          return '<div class="kv"><dt>' + esc(row[0]) + '</dt><dd>' + esc(row[1]) + '</dd></div>';
        }).join('') + '</dl>' +
        '<p class="region-method">' + esc(r.method) + '<br>' + r.src.map(srcLink).join('') + '</p></article>';
    }).join('');

    $('#platformList').innerHTML = SA.PLATFORMS.map(function (p, i) {
      return '<details' + (i < 2 ? ' open' : '') + '><summary><strong>' + esc(p.name) + '</strong><span class="chev" aria-hidden="true">+</span>' +
        (p.hint ? '<span class="hint">' + esc(p.hint) + '</span>' : '') + '</summary><div class="body">' + esc(p.items) + '</div></details>';
    }).join('');

    $('#timeline').innerHTML = SA.TIMELINE.map(function (t) {
      return '<li' + (t.date.indexOf('2027') === 0 ? ' class="is-future"' : '') + '><time>' + esc(t.date) + '</time>' +
        '<h4>' + esc(t.title) + '</h4><p>' + esc(t.d) + '</p><p class="cite">' + srcLink(t.src) + '</p></li>';
    }).join('');
  }

  /* ---------- 指南 ---------- */
  function renderGuide() {
    var numbered = function (arr) {
      return arr.map(function (x) { return '<li><strong>' + esc(x.n) + '</strong><span>' + esc(x.d) + '</span></li>'; }).join('');
    };
    $('#assessList').innerHTML = numbered(SA.ASSESS);
    $('#stepList').innerHTML = numbered(SA.STEPS);
    $('#tipList').innerHTML = numbered(SA.TIPS);

    $('#faq').innerHTML = SA.PITFALLS.map(function (p) {
      return '<details><summary>' + esc(p.q) + '<span class="plus" aria-hidden="true"></span></summary><p class="answer">' + esc(p.a) + '</p></details>';
    }).join('');

    $('#methodList').innerHTML = SA.METHOD.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('');

    $('#sourceList').innerHTML = Object.keys(SA.SRCS).map(function (k) {
      var s = SA.SRCS[k];
      var host = s.url.replace(/^https?:\/\//, '').split('/')[0].replace(/^www\./, '');
      return '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer"><span>' + esc(s.label) + '</span><span class="host">' + esc(host) + '</span></a></li>';
    }).join('');
  }

  /* ---------- 官方海报与短片 ---------- */
  var POSTER_IMG = {
    '方言教学': 'img/poster-dialect.webp',
    '简历优化': 'img/poster-resume.webp',
    '上门代遛狗': 'img/poster-dogwalk.webp',
    '旅行规划': 'img/poster-travel.webp',
    '跑腿代办': 'img/poster-errand.webp',
    '兼职伴娘': 'img/poster-bridesmaid.webp'
  };
  var POSTERS = [];

  function buildPosters() {
    var xl = LISTS.filter(function (l) { return l.id === 'xianyu2024'; })[0];
    POSTERS = [{
      img: 'img/poster-billboards.webp',
      name: '地铁站里的灯箱',
      line: '2024 年 7 月投放的「闲鱼简历」海报，三块并排。',
      tag: '现场照片'
    }].concat(Object.keys(xl.posters).map(function (n) {
      var p = xl.posters[n];
      return { img: POSTER_IMG[n], name: p.label || n, line: p.line, tag: p.tag };
    }));
  }

  function renderPosters() {
    buildPosters();
    $('#posterGrid').innerHTML = POSTERS.slice(1).map(function (p, i) {
      return '<li class="poster-card reveal" style="--d:' + (i * 0.05).toFixed(2) + 's">' +
        '<button type="button" data-poster="' + (i + 1) + '" aria-label="放大查看「' + esc(p.name) + '」海报">' +
        '<img src="' + p.img + '" width="620" height="444" loading="lazy" decoding="async" alt="闲鱼「闲鱼简历」海报：' + esc(p.name) + '，' + esc(p.line) + '">' +
        '<span class="poster-body"><span class="poster-name">' + esc(p.name) + '</span>' +
        '<span class="poster-line">' + esc(p.line) + '</span>' +
        '<span class="poster-tag">' + esc(p.tag) + '</span></span></button></li>';
    }).join('');
  }

  var lbIndex = 0;
  var lbLastFocus = null;

  function lbShow(i) {
    var n = POSTERS.length;
    if (!n) return;
    lbIndex = ((i % n) + n) % n;
    var p = POSTERS[lbIndex];
    $('#lbImg').src = p.img;
    $('#lbImg').alt = p.name + '：' + p.line;
    $('#lbCap').textContent = p.name + '　' + p.line + '　（' + p.tag + '）';
    $('#lbPrev').hidden = n < 2;
    $('#lbNext').hidden = n < 2;
  }

  function openLightbox(i, trigger) {
    lbLastFocus = trigger || (document.activeElement !== document.body ? document.activeElement : null);
    $('#lightbox').hidden = false;
    lbShow(i);
    $('#lbClose').focus();
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if ($('#lightbox').hidden) return;
    $('#lightbox').hidden = true;
    document.body.style.overflow = '';
    var back = lbLastFocus && document.contains(lbLastFocus) ? lbLastFocus : $('[data-poster="' + lbIndex + '"]');
    if (back) back.focus();
  }

  function initFilm() {
    var v = $('#filmVideo');
    var btn = $('#filmToggle');
    if (!v || !btn) return;
    btn.hidden = false;
    var sync = function () {
      var paused = v.paused;
      btn.dataset.state = paused ? 'paused' : 'playing';
      btn.setAttribute('aria-label', paused ? '播放短片' : '暂停短片');
    };
    v.addEventListener('play', sync);
    v.addEventListener('pause', sync);
    btn.addEventListener('click', function () { if (v.paused) { v.play(); } else { v.pause(); } });
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) {
      var p = v.play();
      if (p && p.catch) p.catch(function () { sync(); });
    }
    // 离开视口就停下，别让它在后台空转
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { if (!reduce && v.dataset.userPaused !== '1') { var r = v.play(); if (r && r.catch) r.catch(function () {}); } }
          else if (!v.paused) { v.dataset.autoPaused = '1'; v.pause(); }
        });
      }, { threshold: 0.15 }).observe(v);
    }
    btn.addEventListener('click', function () { v.dataset.userPaused = v.paused ? '1' : '0'; });
    sync();
  }

  /* ---------- 机会地图 ---------- */
  function renderOpps() {
    var P = SA.PAIN;
    if (!P) return;
    var total = P.apps.reduce(function (s, a) { return s + a.total; }, 0);
    var low = P.apps.reduce(function (s, a) { return s + a.low; }, 0);

    $('#oppMethod').innerHTML = [
      { n: '抓差评', d: '8 个平台的 ' + total + ' 条公开评论里，挑出 ' + low + ' 条 1–2 星，只看卖家与接单方的视角。' },
      { n: '归主题', d: '按费用、封号、纠纷、客服、曝光等主题打标，再回读样本，去掉误伤和买家抱怨。' },
      { n: '三源交叉', d: '差评（需求没被满足）× 榜单与岗位（有人已经在付钱）× 供给（有可交付的方案）。三段都亮的才叫机会。' }
    ].map(function (s, i) {
      return '<li class="reveal" style="--d:' + (i * 0.05).toFixed(2) + 's"><span class="step-no">0' + (i + 1) + '</span>' +
        '<h4>' + esc(s.n) + '</h4><p>' + esc(s.d) + '</p></li>';
    }).join('');

    $('#painApps').innerHTML = P.apps.map(function (a) {
      var pct = Math.round(a.low / a.total * 100);
      return '<li class="pain-app"><span class="pain-app-name">' + esc(a.name) + '</span>' +
        '<span class="pain-app-num">' + a.low + '<small> / ' + a.total + ' 条</small></span>' +
        '<span class="pain-app-market">' + esc(a.market) + ' · ' + esc(a.from) + ' 起</span>' +
        '<span class="pain-app-bar"><i style="width:' + pct + '%"></i></span></li>';
    }).join('');
    $('#painWindow').textContent = '抓取时间：' + P.window + '。来自 Apple App Store 公开评论接口，站内不显示用户名。';

    var max = Math.max.apply(null, P.themes.map(function (t) { return t.n; }));
    $('#painBars').innerHTML = P.themes.slice().sort(function (a, b) { return b.n - a.n; }).map(function (t) {
      return '<li><div class="pain-bar-top"><span class="pain-bar-name">' + esc(t.name) + '</span>' +
        '<span class="pain-bar-n">' + t.n + ' 条</span></div>' +
        '<div class="pain-bar-track"><i style="width:' + Math.round(t.n / max * 100) + '%"></i></div>' +
        '<p class="pain-bar-d">' + esc(t.d) + '</p></li>';
    }).join('');

    $('#oppGrid').innerHTML = SA.OPPS.map(function (o, i) {
      var q = o.quotes[0];
      var dots = [1, 2, 3].map(function (k) { return '<i class="' + (k <= o.strength ? 'on' : '') + '"></i>'; }).join('');
      var label = o.strength >= 3 ? '三源' : o.strength === 2 ? '双源' : '待验证';
      return '<li class="opp-card reveal" style="--d:' + Math.min(i * 0.03, 0.24).toFixed(2) + 's">' +
        '<div class="opp-top"><span class="opp-idx">' + (i < 9 ? '0' : '') + (i + 1) + '</span>' +
        '<span class="opp-strength" title="证据强度：差评 / 需求 / 供给">' + dots + '<em>' + label + '</em></span></div>' +
        '<h4 class="opp-title">' + esc(o.n) + '</h4>' +
        '<p class="opp-one">' + esc(o.one) + '</p>' +
        '<blockquote class="opp-quote">「' + esc(q.q) + '」' +
        (o.qzh ? '<span class="opp-quote-zh">' + esc(o.qzh) + '</span>' : '') +
        '<cite>' + esc(q.app) + ' · 1–2 星公开评论</cite></blockquote>' +
        '<dl class="opp-facts">' +
        '<dt>谁在痛</dt><dd>' + esc(o.who) + '</dd>' +
        '<dt>缺口</dt><dd>' + esc(o.gap) + '</dd>' +
        '<dt>怎么收钱</dt><dd>' + esc(o.price) + '</dd>' +
        '<dt>7 天验证</dt><dd>' + esc(o.test) + '</dd>' +
        '</dl>' +
        '<ul class="opp-how">' + o.how.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul>' +
        '<p class="opp-why">' + esc(o.why.join('　·　')) + '</p>' +
        (o.links.length ? '<div class="opp-links"><span>关联条目</span>' + o.links.map(function (n) {
          return '<button class="opp-link" type="button" data-item-name="' + esc(n) + '">' + esc(n) + '</button>';
        }).join('') + '</div>' : '') +
        (o.care ? '<p class="opp-care">' + esc(o.care) + '</p>' : '') +
        '</li>';
    }).join('');

    $('#oppNot').innerHTML = SA.OPP_NOT.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    $('#oppLimits').innerHTML = P.limits.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
  }

  /* ---------- 外观与导航 ---------- */
  function setTheme(dark, save) {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    if (save) { try { localStorage.setItem('sa-theme', dark ? 'dark' : 'light'); } catch (e) { /* ignore */ } }
    $$('meta[name="theme-color"]').forEach(function (m) { m.content = dark ? '#000000' : '#ffffff'; });
  }

  function initNav() {
    $('#themeToggle').addEventListener('click', function () {
      setTheme(document.documentElement.dataset.theme !== 'dark', true);
    });

    var menuBtn = $('#menuBtn');
    var menu = $('#mobileMenu');
    function closeMenu() { menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', '打开菜单'); }
    menuBtn.addEventListener('click', function () {
      var open = menu.hidden;
      menu.hidden = !open;
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
    window.addEventListener('resize', function () { if (window.innerWidth > 900) closeMenu(); });

    $('#toTop').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

    var links = $$('.nav-links a');
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute('aria-current'); });
        if (map[en.target.id]) map[en.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['overview', 'lists', 'explorer', 'github', 'global', 'guide'].forEach(function (id) { spy.observe(document.getElementById(id)); });

    if ('IntersectionObserver' in window) {
      var reveal = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          en.target.classList.add('in');
          if (en.target.classList.contains('bar-tile')) {
            $$('.bar-fill', en.target).forEach(function (b) { b.style.width = b.style.getPropertyValue('--w'); });
          }
          reveal.unobserve(en.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      $$('.reveal').forEach(function (el) { reveal.observe(el); });
    } else {
      $$('.reveal').forEach(function (el) { el.classList.add('in'); });
      $$('.bar-fill').forEach(function (b) { b.style.width = b.style.getPropertyValue('--w'); });
    }
  }

  /* ---------- 事件 ---------- */
  function initEvents() {
    var nav = $('#listsNav');
    nav.addEventListener('click', function (e) {
      var card = e.target.closest('.list-card');
      if (!card) return;
      renderList(card.dataset.list);
      if (window.innerWidth <= 900) $('#listPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    nav.addEventListener('keydown', function (e) {
      var ids = $$('.list-card', nav).map(function (b) { return b.dataset.list; });
      var i = ids.indexOf(currentList);
      var next = -1;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % ids.length;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + ids.length) % ids.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = ids.length - 1;
      if (next < 0) return;
      e.preventDefault();
      renderList(ids[next]);
      $('#tab-' + ids[next]).focus();
    });

    // 榜单面板、副业库、首屏里的条目行：打开详情
    document.addEventListener('click', function (e) {
      var shot = e.target.closest('[data-poster]');
      if (shot) { openLightbox(parseInt(shot.dataset.poster, 10), shot); return; }

      var named = e.target.closest('[data-item-name]');
      if (named) {
        var linked = NAME.get(named.dataset.itemName);
        if (linked) openSheet(linked.id, [linked.id]);
        return;
      }

      var goto = e.target.closest('[data-goto-list]');
      if (goto) { closeSheet(); goToList(goto.dataset.gotoList); return; }

      var btn = e.target.closest('[data-id]');
      if (btn) {
        var id = parseInt(btn.dataset.id, 10);
        var ctx = btn.dataset.ctx;
        var ids;
        if (ctx === 'explorer') ids = currentIds;
        else if (ctx) ids = listRows(ctx).map(function (r) { return r.it.id; });
        else ids = navIds.length ? navIds : [id];
        openSheet(id, ids);
      }
    });

    backdrop.addEventListener('click', closeSheet);
    sheet.addEventListener('click', function (e) { if (e.target.closest('.sheet-close')) closeSheet(); });

    $('#lbClose').addEventListener('click', closeLightbox);
    $('#lbPrev').addEventListener('click', function () { lbShow(lbIndex - 1); });
    $('#lbNext').addEventListener('click', function () { lbShow(lbIndex + 1); });
    $('#lightbox').addEventListener('click', function (e) { if (e.target.id === 'lightbox') closeLightbox(); });

    document.addEventListener('keydown', function (e) {
      var lb = $('#lightbox');
      if (lb && !lb.hidden) {
        if (e.key === 'Escape') { closeLightbox(); return; }
        if (e.key === 'ArrowLeft') { lbShow(lbIndex - 1); return; }
        if (e.key === 'ArrowRight') { lbShow(lbIndex + 1); return; }
        return;
      }
      if (e.key === 'Escape') { closeSheet(); return; }
      trapFocus(e);
    });

    // 副业库筛选
    var timer = null;
    $('#searchInput').addEventListener('input', function (e) {
      clearTimeout(timer);
      timer = setTimeout(function () { ex.q = e.target.value; ex.shown = PAGE; renderExplorer(); }, 120);
    });
    $('#catChips').addEventListener('click', function (e) {
      var c = e.target.closest('.chip');
      if (!c) return;
      ex.cat = c.dataset.cat; ex.shown = PAGE;
      $$('#catChips .chip').forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
      renderExplorer();
    });
    $('#levelSeg').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      ex.level = b.dataset.level; ex.shown = PAGE;
      $$('#levelSeg button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      renderExplorer();
    });
    $('#modeSeg').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      ex.mode = b.dataset.mode; ex.shown = PAGE;
      $$('#modeSeg button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      renderExplorer();
    });
    $('#listSelect').addEventListener('change', function (e) { ex.list = e.target.value; ex.shown = PAGE; renderExplorer(); });
    $('#sortSelect').addEventListener('change', function (e) { ex.sort = e.target.value; ex.shown = PAGE; renderExplorer(); });
    $('#loadMore').addEventListener('click', function () { ex.shown += PAGE; renderExplorer(); });
    $('#resetFilters').addEventListener('click', resetExplorer);

    // GitHub 筛选
    $('#repoChips').addEventListener('click', function (e) {
      var c = e.target.closest('.chip');
      if (!c) return;
      rp.cat = c.dataset.rcat;
      renderRepos();
    });
    $('#repoSortSeg').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      rp.sort = b.dataset.sort;
      $$('#repoSortSeg button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      renderRepos();
    });
  }

  /* 横向滚动的标签行：内容放不下时加 is-overflow（右缘渐隐见样式） */
  function initChipRows() {
    $$('.chip-row').forEach(function (row) {
      var update = function () {
        var last = row.lastElementChild;
        if (!last) { row.classList.remove('is-overflow'); return; }
        var pad = parseFloat(getComputedStyle(row).paddingRight) || 0;
        var contentRight = last.getBoundingClientRect().right - row.getBoundingClientRect().left + pad - row.clientLeft;
        row.classList.toggle('is-overflow', contentRight > row.clientWidth + 1);
      };
      row.addEventListener('scroll', update, { passive: true });
      if (window.ResizeObserver) new ResizeObserver(update).observe(row);
      // 标签被重新生成（如切换筛选）后宽度会变
      new MutationObserver(update).observe(row, { childList: true });
      update();
    });
  }

  /* ---------- 启动 ---------- */
  renderHero();
  renderBento();
  renderListsNav();
  renderList(currentList);
  renderExplorerControls();
  renderExplorer();
  $('#repoSortSeg').innerHTML = '<button type="button" data-sort="stars" aria-pressed="true">按星标</button><button type="button" data-sort="pushed" aria-pressed="false">按更新时间</button>';
  renderRepos();
  $('#repoFootnote').textContent = '星标数会持续变化；“许可证”一栏是 GitHub 自动识别的结果。收录不代表本站认可其中全部内容，请留意各仓库卡片上的提醒。';
  renderGlobal();
  renderGuide();
  renderPosters();
  renderOpps();
  initFilm();
  initChipRows();
  initNav();
  initEvents();
})(window.SA);
