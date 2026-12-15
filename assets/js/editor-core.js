/* =========================================================
   editor-core.js — 核心驱动：状态持久化、事件绑定、渲染调度与启动入口
   ========================================================= */
(function () {
  'use strict';

  var ED = window.ED = window.ED || {};
  var icon = window.icon;
  var D = window.DATA;
  var Canvas = window.EdCanvas;

  var STORAGE_KEY = 'module-editor-v3'; /* 升级存档键：丢弃旧存档中已移除的 简介 与 rgba 描边，恢复默认（简介空、描边白） */

  var itemsSection = function () { return ED.itemsSection(); };
  var videoSection = function () { return ED.videoSection(); };
  var textSection = function () { return ED.textSection(); };
  var buttonSection = function () { return ED.buttonSection(); };
  var linkSection = function () { return ED.linkSection(); };
  var moreSection = function () { return ED.moreSection(); };
  var motionPanel = function () { return ED.motionPanel(); };
  var presetPanel = function () { return ED.presetPanel(); };
  var heroSection = function () { return ED.heroSection(); };
  var renderHeroModal = function () { return ED.renderHeroModal(); };
  var sec = function () { return ED.sec.apply(null, arguments); };
  var m1TabHTML = function () { return ED.m1TabHTML.apply(null, arguments); };
  var m2TabHTML = function () { return ED.m2TabHTML.apply(null, arguments); };
  var m3TabHTML = function () { return ED.m3TabHTML.apply(null, arguments); };
  var colTabHTML = function () { return ED.colTabHTML.apply(null, arguments); };
  var colRange = function (s) { return ED.colRange(s); };
  var m5ItemsSection = function () { return ED.m5ItemsSection.apply(null, arguments); };
  var m5TabHTML = function () { return ED.m5TabHTML.apply(null, arguments); };
  var m5ItemsBody = function () { return ED.m5ItemsBody.apply(null, arguments); };
  var m5Slide = function () { return ED.m5Slide.apply(null, arguments); };
  var heroImgTarget = function (sub) { return ED.heroImgTarget(sub); };
  var fromDisplay = function () { return ED.fromDisplay.apply(null, arguments); };

  var defaults = function (st) { return ED.defaults(st); };
  var seedItems = function (st, keep) { return ED.seedItems(st, keep); };

  var STRUCTURES = ED.STRUCTURES;
  /* 复用 panels 的通用片段 */
  var fpropBgStrokeSection = function () { return ED.fpropBgStrokeSection.apply(null, arguments); };
  var alignDualField = function () { return ED.alignDualField.apply(null, arguments); };
  var MODES = ED.MODES;
  var PRESETS = ED.PRESETS;
  var VALUES = ED.VALUES;

  var state = ED.state = load() || init('m5');
  if (state && state.img && (state.img.border === '#111418' || state.img.border === '#2a2f38' || state.img.border === '#000000')) {
    state.img.border = '#d0d5dd';
  }
  var ui = ED.ui = { tab: 'design', open: { hero: true, items: true, video: false, text: false, button: false, link: false, more: true }, more: 'layout', sel: 0, col: 1, m1tab: 'hero', sub: 0, m5tab: 'slides', device: 'pc' };

  var canvasEl, stageEl, panelEl, toastEl;


  var pendingScrollReset = false;
  var tabScroll = {};
  var lastTab = null;


  var timer = null;

  function init(structure) {
    var s = defaults(structure);
    s.items = seedItems(structure);
    return s;
  }


  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || !s.structure || !s.items || !s.items.length) return null;
      /* 进入项目时默认选中「轮播列表」：非 m5 的旧存档不还原 */
      if (s.structure !== 'm5') return null;
      var base = defaults(s.structure);
      var merged = deepMerge(base, s);
      if (merged && merged.img && (merged.img.border === '#111418' || merged.img.border === '#2a2f38' || merged.img.border === '#000000')) {
        merged.img.border = '#d0d5dd';
      }
      if (merged && merged.structure === 'm4') {
        if (merged.layout && merged.layout.columns === 2) merged.layout.columns = 3;
        if (merged.container && merged.container.pad === 40) {
          merged.container.pad = 0;
          merged.container.padT = 0;
          merged.container.padR = 0;
          merged.container.padB = 0;
          merged.container.padL = 0;
        }
      }
      /* 兼容旧存档：旧 rgba 描边改为白色（不再清空简介，简介由用户填写） */
      if (merged && merged.layout && merged.layout.listTextBg && merged.layout.listTextBg.border === 'rgba(0,0,0,0.08)') {
        merged.layout.listTextBg.border = '#ffffff';
      }
      return merged;
    } catch (e) { return null; }
  }


  function deepMerge(a, b) {
    Object.keys(b || {}).forEach(function (k) {
      if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') {
        deepMerge(a[k], b[k]);
      } else if (b[k] !== undefined) {
        a[k] = b[k];
      }
    });
    return a;
  }


  function save() {
    try {
      var copy = JSON.parse(JSON.stringify(state));
      delete copy._page;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(copy));
    } catch (e) {}
  }


  function getPath(p) {
    return p.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, state);
  }


  function setPath(p, v) {
    var keys = p.split('.');
    var last = keys.pop();
    var obj = keys.reduce(function (o, k) {
      if (!o[k] || typeof o[k] !== 'object') o[k] = {};
      return o[k];
    }, state);
    obj[last] = v;
  }


  function renderCanvas(animate) {
    var motion = state.motion;
    canvasEl.innerHTML = Canvas.render(state);
    stageEl.className = 'ed-stage is-' + state.layout.align;
    var sel = canvasEl.querySelector('.ed-select');
    if (sel && motion.type !== 'none') {
      var key = { fade: 'edFade', up: 'edUp', zoom: 'edZoom' }[motion.type];
      sel.style.animation = 'none';
      void sel.offsetWidth;
      sel.style.animation = key + ' ' + motion.duration + 'ms cubic-bezier(.22,.61,.36,1) ' + motion.delay + 'ms both';
    }
    if (sel) sel.style.transformOrigin = 'center top';
    syncCarouselTimer();
  }


  function renderPanel() {
    var prev = panelEl.querySelector('.ed-scroll');
    var prevTop = prev ? prev.scrollTop : 0;
    if (prev && lastTab) tabScroll[lastTab] = prevTop;

    var keepTop;
    if (pendingScrollReset) {
      tabScroll = {};
      keepTop = 0;
    } else if (lastTab && lastTab !== ui.tab) {
      keepTop = tabScroll[ui.tab] || 0;
    } else {
      keepTop = prevTop;
    }
    pendingScrollReset = false;
    lastTab = ui.tab;

    var tabs = ['design', 'motion', 'preset'];
    var names = { design: '设计', motion: '动画', preset: '预设' };
    var body;
    if (ui.tab === 'motion') body = '<div class="ed-pane">' + motionPanel() + '</div>';
    else if (ui.tab === 'preset') body = '<div class="ed-pane">' + presetPanel() + '</div>';
    else {
      if (state.structure === 'm1') {
        /* 主内容 tab 只保留「更多内容设置」；列表 tab 才有 视频/文本/按钮/链接 */
        var m1Common = ui.m1tab === 'hero'
          ? sec('more', '更多内容设置', moreSection())
          : sec('video', '视频', videoSection()) +
            sec('text', '文本设置', textSection()) +
            sec('button', '按钮设置', buttonSection()) +
            sec('link', '链接', linkSection()) +
            sec('more', '更多内容设置', moreSection());
        body =
          m1TabHTML() +
          (ui.m1tab === 'hero'
            ? sec('hero', '主图', heroSection())
            : sec('items', '内部列表', itemsSection())) +
          m1Common;
      } else if (state.structure === 'm2') {
        /* 单排列表：主内容（主图+文本设置+按钮设置+链接+更多内容设置）与 内部列表（小勾勾6项） */
        var m2Tab = ui.m2tab || 'hero';
        var m2Content = m2Tab === 'hero'
          ? sec('hero', '主图', heroSection()) +
            sec('text', '文本设置', textSection()) +
            sec('button', '按钮设置', buttonSection()) +
            sec('link', '链接', linkSection()) +
            sec('more', '更多内容设置', moreSection())
          : sec('items', '内部列表', itemsSection()) +
            sec('video', '视频', videoSection()) +
            sec('text', '文本设置', textSection()) +
            sec('button', '按钮设置', buttonSection()) +
            sec('link', '链接', linkSection()) +
            sec('more', '更多内容设置', moreSection());
        body = m2TabHTML() + m2Content;
      } else if (state.structure === 'm3') {
        /* 多排列表：主内容（文本+按钮+链接+更多设置） / 内部列表1（图标组） / 内部列表2（图片组） */
        var m3Tab = ui.m3tab || 'main';
        var m3Content;
        if (m3Tab === 'main') {
          m3Content =
            sec('text', '文本设置', textSection()) +
            sec('button', '按钮设置', buttonSection()) +
            sec('link', '链接', linkSection()) +
            sec('more', '更多内容设置', moreSection());
        } else if (m3Tab === 'list1') {
          m3Content =
            sec('items', '内部列表1', itemsSection()) +
            sec('video', '视频', videoSection()) +
            sec('text', '文本设置', textSection()) +
            sec('button', '按钮设置', buttonSection()) +
            sec('link', '链接', linkSection()) +
            sec('more', '更多内容设置', moreSection());
        } else {
          m3Content =
            sec('items', '内部列表2', itemsSection()) +
            sec('video', '视频', videoSection()) +
            sec('text', '文本设置', textSection()) +
            sec('button', '按钮设置', buttonSection()) +
            sec('link', '链接', linkSection()) +
            sec('more', '更多内容设置', moreSection());
        }
        body = m3TabHTML() + m3Content;
      } else if (state.structure === 'm6') {
        /* 头部导航：配色方案 / 布局（组件排序+宽度）/ 模块背景 */
        body = hdrModulePanel();
      } else {
        var itemsTitle = state.structure === 'm4' ? '图文列表'
          : state.structure === 'm5' ? '轮播列表' : '列表项';
        /* 轮播列表·内部列表：不展示 视频 / 按钮 区块 */
        var isM5Inner = state.structure === 'm5' && ui.m5tab === 'list';
        body =
          (state.structure === 'm5'
            ? m5TabHTML() + '<div class="m5-tabsec__body">' + m5ItemsBody() + '</div>'
            : sec('items', itemsTitle, itemsSection())) +
          (isM5Inner ? '' : sec('video', '视频', videoSection())) +
          sec('text', '文本设置', textSection()) +
          (isM5Inner ? '' : sec('button', '按钮设置', buttonSection())) +
          sec('link', '链接', linkSection()) +
          sec('more', '更多内容设置', moreSection());
      }
    }
    panelEl.innerHTML =
      '<div class="ed-scroll">' +
        '<div class="ed-tabs">' + tabs.map(function (t) {
          return '<button class="ed-tab' + (ui.tab === t ? ' is-on' : '') + '" data-act="tab" data-id="' + t + '">' +
            names[t] + '</button>';
        }).join('') + '</div>' +
        body +
      '</div>';

    var next = panelEl.querySelector('.ed-scroll');
    if (next && keepTop > 0) {
      next.scrollTop = keepTop;
      /* 图片/字体落位后再校正一次，避免高度未就绪时被浏览器夹到 0 */
      requestAnimationFrame(function () {
        var box = panelEl.querySelector('.ed-scroll');
        if (box) box.scrollTop = keepTop;
      });
    }
  }


  function renderAll() {
    renderCanvas();
    renderPanel();
    save();
  }


  /* 头部导航 · 模块层设置：配色方案 / 布局（组件排序 + 宽度）/ 模块背景 */
  var HDR_COMPS = [
    { key: 'nav', label: '顶部导航' },
    { key: 'func', label: '功能' },
    { key: 'msg', label: '消息' }
  ];

  function hdrModulePanel() {
    var h = state.header || {};
    var cells = h.cells || [];
    var order = (h.order && h.order.length ? h.order : HDR_COMPS.map(function (c) { return c.key; }));

    /* 配色方案 */
    var schemeOpts = [
      { v: '', l: '请选择配色方案' },
      { v: 'light', l: '浅色 · 白底深字' },
      { v: 'cream', l: '米色 · 暖调' },
      { v: 'dark', l: '深色 · 黑底白字' },
      { v: 'brand', l: '品牌色 · 主色强调' }
    ];
    var schemeHtml =
      '<div class="hdr-sec__title">配色方案</div>' +
      '<div class="hdr-scheme">' +
        '<select class="hdr-scheme__sel" data-bind="header.scheme">' +
          schemeOpts.map(function (o) {
            return '<option value="' + o.v + '"' + (String(h.scheme || '') === o.v ? ' selected' : '') + '>' + o.l + '</option>';
          }).join('') +
        '</select>' +
        '<span class="hdr-scheme__chev" data-icon="chevronDown"></span>' +
      '</div>';

    /* 组件布局：每行一个黑色按钮，hover 变拖拽手柄；点击打开设置弹窗 */
    function labelOf(key) {
      var hit = HDR_COMPS.filter(function (c) { return c.key === key; })[0];
      return hit ? hit.label : key;
    }
    function cellOf(c) {
      c = c || {};
      var mode = c.colMode || 'cols';
      var cols = Number(c.cols) || 1;
      var custom = Number(c.customCols) || 12;
      var w = mode === 'custom' ? Math.round(custom / 12 * 100) : Math.round(100 / cols);
      return { mode: mode, cols: cols, customCols: custom, widthMode: c.widthMode || 'contain', w: Math.max(8, Math.min(100, w)) };
    }
    var popKey = ui.hdrPop ? ui.hdrPop.key : null;
    var popTab = (ui.hdrPop && ui.hdrPop.tab) || 'cols';

    var itemsHtml = order.map(function (key, i) {
      var c = cellOf(cells[i]);
      var open = popKey === key ? ' is-open' : '';
      var pop = '';
      if (open) {
        var colsOpts = [1, 2, 3].map(function (n) {
          return '<button type="button" class="hdr-colbtn' + (c.mode === 'cols' && c.cols === n ? ' is-on' : '') +
            '" data-act="hdr-col" data-key="' + key + '" data-n="' + n + '">' + n + ' 列</button>';
        }).join('');
        var wmOpts = [['contain', '版心宽度'], ['full', '全屏宽度']].map(function (o) {
          return '<button type="button" class="hdr-wmbtn' + (c.widthMode === o[0] ? ' is-on' : '') +
            '" data-act="hdr-wm" data-key="' + key + '" data-v="' + o[0] + '">' +
            '<b>' + o[1] + '</b></button>';
        }).join('');
        pop = '<div class="hdr-pop">' +
          '<div class="hdr-pop__tabs">' +
            '<button type="button" class="' + (popTab === 'cols' ? 'is-on' : '') + '" data-act="hdr-ptab" data-tab="cols">列数选择</button>' +
            '<button type="button" class="' + (popTab === 'custom' ? 'is-on' : '') + '" data-act="hdr-ptab" data-tab="custom">自定义列</button>' +
            '<button type="button" class="' + (popTab === 'width' ? 'is-on' : '') + '" data-act="hdr-ptab" data-tab="width">宽度模式</button>' +
          '</div>' +
          '<div class="hdr-pop__body">' +
            (popTab === 'cols'
              ? '<div class="hdr-pop__grid">' + colsOpts + '</div>'
              : popTab === 'custom'
                ? '<div class="hdr-pop__range">' +
                    '<input type="range" min="1" max="12" step="1" value="' + c.customCols + '" data-hdr-custom="' + key + '">' +
                    '<span class="hdr-pop__val">' + c.customCols + '</span>' +
                  '</div>'
                : '<div class="hdr-pop__wm">' + wmOpts + '</div>') +
          '</div>' +
        '</div>';
      }
      return '<div class="hdr-cell' + open + '" draggable="true" data-hdr-cell="' + key + '" data-idx="' + i + '">' +
        '<span class="hdr-cell__btn">' +
          '<span class="hdr-cell__ic">' + icon('cell') + '</span>' +
          '<span class="hdr-cell__drag" title="拖动排序">' + icon('drag') + '</span>' +
        '</span>' +
        '<span class="hdr-cell__name" data-act="hdr-open" data-key="' + key + '" title="点击设置列数与宽度模式">' + labelOf(key) + '</span>' +
        '<span class="hdr-cell__w">' + c.w + '%<span class="hdr-cell__chev" data-icon="chevronDown"></span></span>' +
        pop +
      '</div>';
    }).join('');

    var cellsHtml =
      '<div class="hdr-sec__title">组件布局</div>' +
      '<div class="hdr-cells">' + itemsHtml + '</div>';

    /* 模块背景（无外层折叠标题，仅保留内部设置）；容器布局放在内边距上方 */
    var layoutField = alignDualField('容器布局',
      'header.containerAlignH', h.containerAlignH,
      [{ v: 'start', icon: 'alignBoxLeft' }, { v: 'center', icon: 'alignBoxCenter' }, { v: 'end', icon: 'alignBoxRight' }],
      'header.containerAlignV', h.containerAlignV,
      [{ v: 'start', icon: 'alignBoxTop' }, { v: 'center', icon: 'alignBoxMiddle' }, { v: 'end', icon: 'alignBoxBottom' }]
    );
    var bgHtml =
      fpropBgStrokeSection('模块背景', 'container', {
        marginTop: 0,
        hasCorner: true,
        hasPad: true,
        hasShadow: true,
        cornerLabel: '圆角',
        padLabel: '内边距',
        maxRadius: 64, maxPad: 200,
        beforePad: layoutField
      });

    return '<div class="hdr-sec">' + schemeHtml + '</div>' +
      '<div class="hdr-sec">' + cellsHtml + '</div>' +
      '<div class="hdr-sec hdr-sec--last">' + bgHtml + '</div>';
  }

  /* 头部导航：拖动排序（HTML5 drag） */
  /* 组件布局下拉：点击别处关闭 */
  function bindHdrPopClose() {
    document.addEventListener('mousedown', function (e) {
      if (!ui.hdrPop) return;
      /* 点在卡片内或弹窗内 → 不关闭（交给各自 handler） */
      if (e.target.closest('[data-hdr-cell]') || e.target.closest('.hdr-pop')) return;
      ui.hdrPop = null;
      renderPanel();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && ui.hdrPop) {
        ui.hdrPop = null;
        renderPanel();
      }
    });
  }

  function bindHdrDrag() {
    var dragKey = null;
    panelEl.addEventListener('dragstart', function (e) {
      var cell = e.target.closest('[data-hdr-cell]');
      if (!cell) return;
      dragKey = cell.dataset.hdrCell;
      cell.classList.add('is-dragging');
      try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragKey); } catch (err) {}
    });
    panelEl.addEventListener('dragover', function (e) {
      if (!dragKey) return;
      var cell = e.target.closest('[data-hdr-cell]');
      if (!cell) return;
      e.preventDefault();
      cell.classList.add('is-dragover');
    });
    panelEl.addEventListener('dragleave', function (e) {
      var cell = e.target.closest('[data-hdr-cell]');
      if (cell) cell.classList.remove('is-dragover');
    });
    panelEl.addEventListener('drop', function (e) {
      if (!dragKey) return;
      var cell = e.target.closest('[data-hdr-cell]');
      if (!cell) return;
      e.preventDefault();
      cell.classList.remove('is-dragover');
      var toKey = cell.dataset.hdrCell;
      if (!toKey || toKey === dragKey) { dragKey = null; return; }
      var h = state.header;
      var order = (h.order || HDR_COMPS.map(function (c) { return c.key; })).slice();
      var cells = (h.cells || []).slice();
      var from = order.indexOf(dragKey);
      var to = order.indexOf(toKey);
      if (from < 0 || to < 0) { dragKey = null; return; }
      /* 同步换位：组件顺序 + 宽度设置 */
      order.splice(from, 1); order.splice(to, 0, dragKey);
      var tmp = cells[from]; cells[from] = cells[to]; cells[to] = tmp;
      h.order = order; h.cells = cells;
      dragKey = null;
      renderAll();
    });
    panelEl.addEventListener('dragend', function () {
      dragKey = null;
      panelEl.querySelectorAll('[data-hdr-cell]').forEach(function (c) {
        c.classList.remove('is-dragging', 'is-dragover');
      });
    });
  }


  function bindPanel() {
    panelEl.addEventListener('click', function (e) {
      var el = e.target.closest('[data-act]');
      if (!el) return;
      var act = el.dataset.act;

      if (act === 'tab') {
        ui.tab = el.dataset.id;
        renderPanel();
        return;
      }
      if (act === 'sec') {
        var id = el.dataset.sec;
        ui.open[id] = !ui.open[id];
        renderPanel();
        return;
      }
      /* 组件布局弹窗 */
      if (act === 'hdr-open') {
        var k = el.dataset.key;
        if (ui.hdrPop && ui.hdrPop.key === k) ui.hdrPop = null;
        else ui.hdrPop = { key: k, tab: 'cols' };
        renderPanel();
        return;
      }
      if (act === 'hdr-ptab') {
        if (ui.hdrPop) ui.hdrPop.tab = el.dataset.tab;
        renderPanel();
        return;
      }
      if (act === 'hdr-col') {
        var h1 = state.header;
        var o1 = (h1.order || []).slice();
        var idx1 = o1.indexOf(el.dataset.key);
        if (idx1 >= 0) {
          if (!h1.cells) h1.cells = [];
          if (!h1.cells[idx1]) h1.cells[idx1] = { colMode: 'cols', cols: 1, customCols: 12, widthMode: 'contain' };
          h1.cells[idx1].colMode = 'cols';
          h1.cells[idx1].cols = Number(el.dataset.n) || 1;
        }
        renderAll();
        return;
      }
      if (act === 'hdr-wm') {
        var h2 = state.header;
        var o2 = (h2.order || []).slice();
        var idx2 = o2.indexOf(el.dataset.key);
        if (idx2 >= 0) {
          if (!h2.cells) h2.cells = [];
          if (!h2.cells[idx2]) h2.cells[idx2] = { colMode: 'cols', cols: 1, customCols: 12, widthMode: 'contain' };
          h2.cells[idx2].widthMode = el.dataset.v;
        }
        renderAll();
        return;
      }
      if (act === 'more') { ui.more = el.dataset.id; renderPanel(); return; }
      if (act === 'seg') {
        var raw = el.dataset.value;
        setPath(el.dataset.bind, /^-?\d+(\.\d+)?$/.test(raw) ? Number(raw) : raw);
        if (el.dataset.bind === 'layout.mode') { state._page = 0; }
        renderAll();
        return;
      }
      if (act === 'toggle') {
        var p = el.dataset.bind;
        if (!p) return;
        var nextVal = !getPath(p);
        setPath(p, nextVal);
        /* 轮播列表开启独立设置时：深拷贝全局 layout 作为初始值，避免突变 */
        if (p.indexOf('customLayout') !== -1 && nextVal) {
          var slideIdx = Math.max(0, Math.min(ui.sel || 0, state.items.length - 1));
          var sl = state.items[slideIdx];
          if (sl && (!sl.layout || typeof sl.layout !== 'object')) {
            sl.layout = JSON.parse(JSON.stringify(state.layout));
          }
        }
        renderAll();
        return;
      }
      /* 按钮设置：切换图标样式（箭头/折角/星标/对勾/无） */
      if (act === 'btn-icon') {
        var ICONS = ['arrow', 'chevron', 'sparkle', 'check', 'none'];
        var curIcon = state.text.button.iconStyle || 'arrow';
        var nextIcon = ICONS[(ICONS.indexOf(curIcon) + 1) % ICONS.length];
        setPath('text.button.iconStyle', nextIcon);
        renderAll();
        return;
      }
      /* 按钮设置：魔法棒一键推荐文案 */
      if (act === 'btn-suggest') {
        var SUG = ['Read more', 'Learn more', 'Buy now', 'Shop the collection', 'Get started', 'Contact us'];
        var curText = state.text.button.text || '';
        setPath('text.button.text', SUG[(SUG.indexOf(curText) + 1) % SUG.length]);
        renderAll();
        return;
      }
      if (act === 'sel') {
        ui.sel = Number(el.dataset.idx);
        ui.sub = 0;
        if (state.structure === 'm5') {
          state._page = ui.sel;
          renderAll();
          return;
        }
        renderPanel();
        return;
      }
      if (act === 'sub') { ui.sub = Number(el.dataset.idx); renderPanel(); return; }
      if (act === 'add') {
        if (state.structure === 'm5') {
          /* 新增一个轮播页（自带 列1 列表） */
          var imgs5 = D.m4.gallery.map(function (g) { return g.img; });
          var nn = state.items.length;
          var mk = [];
          var T5 = ['Free Delivery', 'Solid Oak', '5-Year Warranty', 'Modular Design', 'Swap Covers', 'Low-VOC Finish'];
          var I5 = ['truck', 'cube', 'shield', 'layers', 'refresh', 'leaf'];
          for (var j5 = 0; j5 < 6; j5++) {
            mk.push({ img: imgs5[j5 % imgs5.length], icon: I5[j5 % I5.length], title: T5[j5 % T5.length] });
          }
          state.items.push({
            img: imgs5[nn % imgs5.length],
            title: '新的轮播标题',
            subtitle: 'EYEBROW',
            intro: '这一页轮播的简介文案。',
            list1: mk
          });
          ui.sel = state.items.length - 1;
          ui.sub = 0;
          renderAll();
          return;
        }
        var imgs = D.m4.gallery.map(function (g) { return g.img; });
        var n = state.items.length;
        var item = {
          img: imgs[n % imgs.length],
          title: state.structure === 'm4' ? state.text.title : (D.m1.items[n % D.m1.items.length].title),
          desc: state.structure === 'm4' ? '' : D.m1.items[n % D.m1.items.length].desc,
          icon: D.m1.items[n % D.m1.items.length].icon,
          value: VALUES[n % VALUES.length]
        };
        if (state.structure === 'm3') {
          var split = state.layout.split || 8;
          if (ui.col === 1) {
            state.items.splice(Math.min(split, state.items.length), 0, item);
            ui.sel = Math.min(split, state.items.length);
          } else {
            state.items.push(item);
            ui.sel = state.items.length - 1;
          }
        } else {
          state.items.push(item);
          ui.sel = state.items.length - 1;
        }
        renderAll();
        return;
      }
      if (act === 'add-sub') {
        /* 结构5：给当前轮播页的 列1 新增列表项 */
        var sl = m5Slide();
        if (!sl) return;
        var list = sl.list1 || (sl.list1 = []);
        var imgs2 = D.m4.gallery.map(function (g) { return g.img; });
        var T5b = ['Free Delivery', 'Solid Oak', '5-Year Warranty', 'Modular Design', 'Swap Covers', 'Low-VOC Finish'];
        var I5b = ['truck', 'cube', 'shield', 'layers', 'refresh', 'leaf'];
        var n2 = list.length;
        list.push({ img: imgs2[n2 % imgs2.length], icon: I5b[n2 % I5b.length], title: T5b[n2 % T5b.length], subtitle: '' });
        ui.sub = list.length - 1;
        renderAll();
        return;
      }
      if (act === 'del-sub') {
        e.stopPropagation();
        var sl2 = m5Slide();
        if (!sl2) return;
        var list2 = sl2.list1 || [];
        if (list2.length <= 1) return toast('至少保留一项列表内容');
        list2.splice(Number(el.dataset.idx), 1);
        ui.sub = Math.max(0, Math.min(ui.sub, list2.length - 1));
        renderAll();
        return;
      }
      if (act === 'del') {
        e.stopPropagation();
        var i = Number(el.dataset.idx);
        if (state.structure === 'm5') {
          if (state.items.length <= 1) return toast('至少保留一张轮播图');
          state.items.splice(i, 1);
          ui.sel = Math.max(0, Math.min(ui.sel, state.items.length - 1));
          ui.sub = 0;
          renderAll();
          return;
        }
        if (state.items.length <= 1) return toast('至少保留一张图片');
        state.items.splice(i, 1);
        ui.sel = Math.max(0, Math.min(ui.sel, state.items.length - 1));
        renderAll();
        return;
      }
      if (act === 'dim-mode') {
        setPath(el.dataset.bind, el.dataset.value);
        renderAll();
        return;
      }
      if (act === 'hero-modal') {
        renderHeroModal();
        document.getElementById('heroModal').classList.add('is-on');
        return;
      }
      if (act === 'cmp-tab') {
        setPath('hero.compare.active', Number(el.dataset.value));
        renderAll();
        return;
      }
      if (act === 'm1-tab') {
        ui.m1tab = el.dataset.value;
        renderPanel();
        return;
      }
      if (act === 'm2-tab') {
        ui.m2tab = el.dataset.value;
        renderPanel();
        return;
      }
      if (act === 'm3-tab') {
        ui.m3tab = el.dataset.value;
        if (ui.m3tab === 'list2') ui.col = 2;
        else if (ui.m3tab === 'list1') ui.col = 1;
        var r = colRange(state);
        ui.sel = Math.max(r.start, Math.min(ui.sel, Math.max(r.start, r.end - 1)));
        ui.sub = 0;
        renderPanel();
        return;
      }
      if (act === 'device') {
        ui.device = el.dataset.value;
        renderPanel();
        return;
      }
      if (act === 'm5-tab') {
        ui.m5tab = el.dataset.value;
        /* 内部列表不提供 视频/轮播设置；轮播列表不提供 背景设置 → 回到布局排版 */
        if (ui.m5tab === 'list' && (ui.more === 'video' || ui.more === 'carousel')) {
          ui.more = 'layout';
        }
        if (ui.m5tab === 'slides' && ui.more === 'bg') {
          ui.more = 'layout';
        }
        renderPanel();
        return;
      }
      if (act === 'col') {
        ui.col = Number(el.dataset.value);
        if (ui.col === 2) ui.m3tab = 'list2';
        else ui.m3tab = 'list1';
        var r = colRange(state);
        ui.sel = Math.max(r.start, Math.min(ui.sel, Math.max(r.start, r.end - 1)));
        ui.sub = 0;
        renderPanel();
        return;
      }
      if (act === 'preset') {
        var all = (ED.BANNER_PRESETS || []).concat(PRESETS || []);
        var p2 = all.filter(function (x) { return x.id === el.dataset.id; })[0];
        if (p2) {
          deepMerge(state, JSON.parse(JSON.stringify(p2.apply)));
          state.preset = p2.id;
          renderAll();
        }
        return;
      }
      if (act === 'preview') {
        renderCanvas();
        return;
      }
    });

    /* 文本 / 数字 / 颜色 / 滑杆：只重绘画布，避免输入框失焦 */
    panelEl.addEventListener('input', function (e) {
      var el = e.target.closest('[data-bind]');
      if (!el || el.dataset.act || el.tagName === 'SELECT') return;
      var kind = el.dataset.kind || el.type;
      var v = el.value;
      if (kind === 'range' || el.type === 'number') v = Number(v);
      if (el.type === 'number' && el.dataset.px) v = fromDisplay(v);
      if (el.type === 'color') {
        var old = String(getPath(el.dataset.bind) || '');
        v = old.length === 9 ? v + old.slice(7) : v;
      }
      setPath(el.dataset.bind, v);
      renderCanvas();
      save();
      if (el.type === 'range' || el.type === 'number') syncNumberField(el);
      /* 主图外链：同步「图库 / 外链」标记与选中态，不重绘面板以免失焦 */

    });

    /* 显示设置：拖动排序（组件顺序 / 内部列表项顺序） */
    var dragInfo = null;
    panelEl.addEventListener('dragstart', function (e) {
      var rowEl = e.target.closest ? e.target.closest('[data-sort-key]') : null;
      if (!rowEl) return;
      dragInfo = { list: rowEl.dataset.sortList, key: rowEl.dataset.sortKey };
      rowEl.classList.add('is-dragging');
      try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragInfo.key); } catch (err) {}
    });
    panelEl.addEventListener('dragover', function (e) {
      if (!dragInfo) return;
      var rowEl = e.target.closest ? e.target.closest('[data-sort-key]') : null;
      if (!rowEl || rowEl.dataset.sortList !== dragInfo.list) return;
      e.preventDefault();
      panelEl.querySelectorAll('[data-sort-key].is-over').forEach(function (r) { r.classList.remove('is-over'); });
      rowEl.classList.add('is-over');
    });
    panelEl.addEventListener('dragleave', function (e) {
      var rowEl = e.target.closest ? e.target.closest('[data-sort-key]') : null;
      if (rowEl) rowEl.classList.remove('is-over');
    });
    panelEl.addEventListener('drop', function (e) {
      if (!dragInfo) return;
      var rowEl = e.target.closest ? e.target.closest('[data-sort-key]') : null;
      if (!rowEl || rowEl.dataset.sortList !== dragInfo.list) return;
      e.preventDefault();
      var arr = state[dragInfo.list];
      if (Array.isArray(arr)) {
        var from = arr.indexOf(dragInfo.key);
        var to = arr.indexOf(rowEl.dataset.sortKey);
        if (from >= 0 && to >= 0 && from !== to) {
          arr.splice(to, 0, arr.splice(from, 1)[0]);
          dragInfo = null;
          renderAll();
          return;
        }
      }
      dragInfo = null;
      renderPanel();
    });
    panelEl.addEventListener('dragend', function () {
      dragInfo = null;
      panelEl.querySelectorAll('[data-sort-key]').forEach(function (r) {
        r.classList.remove('is-dragging', 'is-over');
      });
    });

    /* 组件布局：自定义列滑块 */
    panelEl.addEventListener('input', function (e) {
      var r = e.target;
      if (!r || !r.dataset || !r.dataset.hdrCustom) return;
      var h = state.header;
      var order = (h.order || []).slice();
      var i = order.indexOf(r.dataset.hdrCustom);
      if (i < 0) return;
      if (!h.cells) h.cells = [];
      if (!h.cells[i]) h.cells[i] = { colMode: 'custom', cols: 1, customCols: 12, widthMode: 'contain' };
      h.cells[i].colMode = 'custom';
      h.cells[i].customCols = Math.max(1, Math.min(12, Number(r.value) || 12));
      renderCanvas();
      save();
      /* 同步弹窗内的数值与提示 */
      var val = panelEl.querySelector('.hdr-pop__val');
      if (val) val.textContent = h.cells[i].customCols;
    });

    panelEl.addEventListener('change', function (e) {
      if (e.target && e.target.type === 'color') {
        var b = e.target.dataset.bind;
        if (b && (b.endsWith('.bg') || b.endsWith('.border'))) {
          var onProp = b.endsWith('.bg') ? b.replace(/\.bg$/, '.bgOn') : b.replace(/\.border$/, '.borderOn');
          setPath(onProp, true);
        }
        renderAll();
        return;
      }
      var el = e.target.closest('select[data-bind]');
      if (!el) return;
      var val = /^-?\d+(\.\d+)?$/.test(el.value) ? Number(el.value) : el.value;
      setPath(el.dataset.bind, val);
      if (el.dataset.bind === 'layout.columns' && state.structure === 'm1') {
        state.layout.dir = val >= 4 ? 'h' : 'v';
      }
      renderAll();
    });
  }


  function syncNumberField(el) {
    var bind = el.dataset.bind;
    panelEl.querySelectorAll('[data-bind="' + bind + '"]').forEach(function (other) {
      if (other !== el) other.value = el.value;
    });
  }


  function bindCanvas() {
    canvasEl.addEventListener('click', function (e) {
      /* 头部导航：点击组件选中（左上角显示名称 + 蓝框）；点空白/内边距选中外层模块 */
      var comp = e.target.closest('.m6__comp');
      if (comp && comp.dataset.comp) {
        setPath('header.active', comp.dataset.comp);
        renderAll();
        return;
      }
      var m6mod = e.target.closest('.m6__module');
      if (m6mod) {
        setPath('header.active', 'module');
        renderAll();
        return;
      }
      /* 结构5：轮播箭头 / 分页点 / 轮播页 / 页内列表项 */
      var ctl = e.target.closest('[data-m5]');
      if (ctl && ctl.closest('.m5')) {
        var nn = Math.max(1, state.items.length);
        if (ctl.dataset.m5 === 'prev') state._page = (state._page - 1 + nn) % nn;
        else if (ctl.dataset.m5 === 'next') state._page = (state._page + 1) % nn;
        else state._page = Number(ctl.dataset.m5Goto || 0);
        ui.sel = state._page;
        renderAll();
        return;
      }
      var slide = e.target.closest('.m5__slide');
      if (slide && slide.dataset.idx != null) {
        ui.sel = Number(slide.dataset.idx);
        var item = e.target.closest('.m5__item');
        if (item && item.dataset.sub != null) ui.sub = Number(item.dataset.sub);
        else ui.sub = 0;
        ui.open.items = true;
        ui.tab = 'design';
        renderPanel();
        return;
      }
      var card = e.target.closest('.ed-card');
      if (!card || card.dataset.idx == null) return;
      ui.sel = Number(card.dataset.idx);
      ui.open.items = true;
      ui.tab = 'design';
      renderPanel();
    });

    /* 对比图 before/after 滑块拖动 */
    var dragCmp = null;
    function setCmpPos(cmp, ratio) {
      ratio = Math.max(0, Math.min(1, ratio));
      var pct = (ratio * 100).toFixed(2) + '%';
      var top = cmp.querySelector('.m1__compare-img--top');
      var line = cmp.querySelector('.m1__compare-line');
      var handle = cmp.querySelector('.m1__compare-handle');
      if (top) top.style.clipPath = 'inset(0 0 0 ' + pct + ')';
      if (line) line.style.left = pct;
      if (handle) handle.style.left = pct;
    }
    canvasEl.addEventListener('mousedown', function (e) {
      var handle = e.target.closest('.m1__compare-handle');
      if (!handle) return;
      var cmp = handle.closest('.m1__compare');
      e.preventDefault();
      dragCmp = cmp;
      var rect = cmp.getBoundingClientRect();
      var ratio = (e.clientX - rect.left) / rect.width;
      setCmpPos(cmp, ratio);
    });
    canvasEl.addEventListener('touchstart', function (e) {
      var handle = e.target.closest('.m1__compare-handle');
      if (!handle) return;
      var cmp = handle.closest('.m1__compare');
      dragCmp = cmp;
      var t = e.touches[0];
      var rect = cmp.getBoundingClientRect();
      var ratio = (t.clientX - rect.left) / rect.width;
      setCmpPos(cmp, ratio);
    }, { passive: true });
    document.addEventListener('mousemove', function (e) {
      if (!dragCmp) return;
      var rect = dragCmp.getBoundingClientRect();
      setCmpPos(dragCmp, (e.clientX - rect.left) / rect.width);
    });
    document.addEventListener('touchmove', function (e) {
      if (!dragCmp) return;
      var t = e.touches[0];
      var rect = dragCmp.getBoundingClientRect();
      setCmpPos(dragCmp, (t.clientX - rect.left) / rect.width);
    }, { passive: true });
    document.addEventListener('mouseup', function () { dragCmp = null; });
    document.addEventListener('touchend', function () { dragCmp = null; });
  }


  function syncCarouselTimer() {
    if (timer) { clearInterval(timer); timer = null; }
    var c = state.carousel;
    if (state.structure === 'm5') {
      /* 轮播列表：按轮播页数自动翻页 */
      var n = state.items.length;
      if (!c.auto || n <= 1) return;
      timer = setInterval(function () {
        state._page = (state._page + 1) % n;
        renderCanvas();
      }, Math.max(800, c.interval));
      return;
    }
    if (!c.on || state.structure !== 'm4' || state.layout.mode !== 'grid') return;
    var pages = Math.max(1, Math.ceil(state.items.length / state.layout.columns));
    if (pages <= 1) return;
    timer = setInterval(function () {
      state._page = (state._page + 1) % pages;
      renderCanvas();
    }, Math.max(800, c.interval));
  }


  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.remove('is-on'); }, 1600);
  }


  function boot() {
    canvasEl = document.getElementById('canvas');
    stageEl = document.getElementById('stage');
    panelEl = document.getElementById('panel');
    toastEl = document.getElementById('toast');

    /* 顶部图标 */
    document.querySelectorAll('[data-icon]').forEach(function (el) {
      el.innerHTML = icon(el.dataset.icon);
    });

    /* 模块选择 */
    var sel = document.getElementById('structureSel');
    sel.innerHTML = STRUCTURES.map(function (s) {
      return '<option value="' + s.id + '">' + s.name + '</option>';
    }).join('');
    sel.value = state.structure;
    sel.addEventListener('change', function () {
      var id = sel.value;
      ED.state = state = init(id);
      ui.sel = 0;
      ui.col = 1;
      ui.sub = 0;
      ui.m1tab = 'hero';
      ui.m2tab = 'hero';
      ui.m3tab = 'main';
      ui.m5tab = 'slides';
      ui.more = 'layout';
      pendingScrollReset = true;
      renderAll();
      toast('已切换到「' + Canvas.LABELS[id] + '」');
    });

    document.getElementById('saveBtn').addEventListener('click', function () {
      save();
      toast('已保存到本地（localStorage）');
    });
    document.getElementById('resetBtn').addEventListener('click', function () {
      ED.state = state = init(state.structure);
      ui.sel = 0;
      ui.sub = 0;
      pendingScrollReset = true;
      renderAll();
      toast('已重置当前模块');
    });
    document.getElementById('closeBtn').addEventListener('click', function () {
      document.body.classList.toggle('is-panel-hidden');
      var p = document.getElementById('panel');
      p.style.display = p.style.display === 'none' ? '' : 'none';
    });

    /* 窄屏：面板默认收起，用右下角按钮唤出 */
    var panelBox = document.querySelector('.ed-panel');
    var mq = window.matchMedia('(max-width: 860px)');
    function syncPanel() { panelBox.style.display = mq.matches ? 'none' : ''; }
    if (mq.addEventListener) mq.addEventListener('change', syncPanel);
    syncPanel();
    document.getElementById('fabBtn').addEventListener('click', function () {
      panelBox.style.display = panelBox.style.display === 'none' ? '' : 'none';
    });

    /* 主图弹层：选图 / 外链 / 关闭 */
    var heroModal = document.getElementById('heroModal');
    heroModal.addEventListener('click', function (e) {
      var el = e.target.closest('[data-act]');
      if (!el) return;
      var act = el.dataset.act;
      if (act === 'hero-close') {
        heroModal.classList.remove('is-on');
        return;
      }
      if (act === 'hero-pick') {
        var tgt = heroImgTarget();
        setPath(tgt.srcPath, el.dataset.src);
        setPath(tgt.urlPath, '');
        heroModal.classList.remove('is-on');
        renderAll();
        return;
      }
      if (act === 'hero-url') {
        var tgt2 = heroImgTarget();
        var v = document.getElementById('heroUrlInput').value.trim();
        setPath(tgt2.urlPath, v);
        heroModal.classList.remove('is-on');
        renderAll();
        return;
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') heroModal.classList.remove('is-on');
    });

    bindPanel();
    bindHdrDrag();
    bindHdrPopClose();
    bindCanvas();
    renderAll();
  }


  ED.STORAGE_KEY = STORAGE_KEY;
  ED.init = init;
  ED.load = load;
  ED.deepMerge = deepMerge;
  ED.save = save;
  ED.getPath = getPath;
  ED.setPath = setPath;
  ED.renderCanvas = renderCanvas;
  ED.renderPanel = renderPanel;
  ED.renderAll = renderAll;
  ED.bindPanel = bindPanel;
  ED.syncNumberField = syncNumberField;
  ED.bindCanvas = bindCanvas;
  ED.syncCarouselTimer = syncCarouselTimer;
  ED.toast = toast;
  ED.boot = boot;

  boot();
})();
