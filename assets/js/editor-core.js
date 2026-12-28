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
  var seg = function () { return ED.seg.apply(null, arguments); };
  var sw = function () { return ED.sw.apply(null, arguments); };
  var label = function () { return ED.label.apply(null, arguments); };
  var row = function () { return ED.row.apply(null, arguments); };
  var select = function () { return ED.select.apply(null, arguments); };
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
      if (!s || !s.structure) return null;
      /* 头部导航没有列表项，不强制要求 items */
      if (s.structure !== 'm6' && s.structure !== 'm7' && (!s.items || !s.items.length)) return null;
      /* 旧存档迁移：扁平 showOrder → 分组 blockOrder + textOrder */
      if (s && Array.isArray(s.showOrder) && !s.blockOrder) {
        var so = s.showOrder.slice();
        var texts = ['subtitle', 'title', 'intro'];
        s.textOrder = so.filter(function (k) { return texts.indexOf(k) >= 0; });
        var blocks = [];
        so.forEach(function (k) {
          if (texts.indexOf(k) >= 0) { if (blocks.indexOf('text') < 0) blocks.push('text'); }
          else if (k === 'list' || k === 'button') { if (blocks.indexOf(k) < 0) blocks.push(k); }
        });
        s.blockOrder = blocks.length ? blocks : ['text', 'list', 'button'];
      }
      /* 旧存档迁移：双按钮默认配色改为黑白（red-white → 按钮1黑底白字 / 按钮2白底黑字描边） */
      if (s && s.text && !s._bwMigrated) {
        if (s.text.button && s.text.button.scheme === 'red-white') s.text.button.scheme = 'dark';
        if (s.text.button2 && s.text.button2.scheme === 'red-white') s.text.button2.scheme = 'white';
        s._bwMigrated = true;
      }
      /* 首次进入默认「轮播列表」；有存档则恢复上次的结构（刷新保持当前模块） */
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


  /* 移入状态：按文案类别生成 :hover 规则，注入画布 */
  function hoverCss() {
    var t = state.text || {};
    var dev = 'pc';
    var map = {
      m1: { title: '.ed-card__text h3', sub: '.ed-card__text .ed-sub', intro: '.ed-card__text .ed-p' },
      m2: { title: '.m2__title', sub: '.m2__eyebrow', intro: '.m2__lede' },
      m3: { title: '.m3__title', sub: '.m3__eyebrow', intro: '.m3__para' },
      m4: { title: '.ed-card__text h3', sub: '.ed-card__text .ed-sub', intro: '.ed-card__text .ed-p' },
      m5: { title: '.m5__title', sub: '.m5__eyebrow', intro: '.m5__lede' }
    }[state.structure];
    if (!map) return '';
    var out = '';
    function rule(sel, cfg) {
      var hv = cfg && cfg.hover && (cfg.hover[dev] || cfg.hover.pc);
      if (!hv || !hv.on) return '';
      var decl = '';
      if (hv.textOn && hv.color) decl += 'color:' + hv.color + ';';
      if (hv.bgOn && hv.bg) decl += 'background:' + hv.bg + ';';
      if (hv.borderOn) decl += 'border:' + (hv.borderWidth || 1) + 'px ' + (hv.borderStyle || 'solid') + ' ' + (hv.border || '#101010') + ';';
      if (hv.textShadow && hv.textShadow.on) {
        decl += 'text-shadow:' + (Number(hv.textShadow.x) || 0) + 'px ' + (Number(hv.textShadow.y) || 0) + 'px ' +
          (Number(hv.textShadow.blur) || 0) + 'px ' + (hv.textShadow.color || 'rgba(0,0,0,.32)') + ';';
      }
      if (hv.shadow && hv.shadow.on) {
        decl += 'box-shadow:' + (Number(hv.shadow.x) || 0) + 'px ' + (Number(hv.shadow.y) || 0) + 'px ' +
          (Number(hv.shadow.blur) || 0) + 'px ' + (Number(hv.shadow.spread) || 0) + 'px ' + (hv.shadow.color || 'rgba(0,0,0,.32)') + ';';
      }
      if (!decl) return '';
      return sel + ':hover{' + decl + '}';
    }
    out += rule(map.title, t.titleCfg);
    out += rule(map.sub, t.subtitleCfg);
    out += rule(map.intro, t.introCfg);
    return out ? '<style>' + out + '</style>' : '';
  }

  function renderCanvas(animate) {
    var motion = state.motion;
    canvasEl.innerHTML = Canvas.render(state) + hoverCss();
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


  function setPanelTitle() {
    var el = document.querySelector('.ed-panel__title');
    if (!el) return;
    if (state.structure === 'm6') {
      var h = state.header || {};
      var active = h.active || 'module';
      var leaf = h.leaf || '';
      if (leaf && HDR_LEAF_TITLES[leaf]) el.textContent = HDR_LEAF_TITLES[leaf];
      else if (active === 'nav') el.textContent = ui.hdrSub === 'btn' ? '按钮设置' : ui.hdrSub === 'menu' ? '菜单设置' : '顶部导航';
      else if (active === 'func') el.textContent = '功能';
      else if (active === 'msg') el.textContent = '消息';
      else el.textContent = '头部导航';
    } else {
      el.textContent = '轮播图';
    }
  }

  function renderPanel() {
    var prev = panelEl.querySelector('.ed-scroll');
    var prevTop = prev ? prev.scrollTop : 0;
    var prevPop = panelEl.querySelector('.btnpop');
    var prevPopTop = prevPop ? prevPop.scrollTop : 0;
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

    /* 叶子组件 / 页脚版权：只保留「设计 / 预设」两个 tab */
    var hdrLeaf = isCompMod() && state.header && HDR_LEAF_TITLES[state.header.leaf || ''] ? state.header.leaf
      : (state.structure === 'm7' && (state.header || {}).active === 'copyright' ? 'copyright' : '');
    var hdrComp = isCompMod() && state.header &&
      (state.header.active === 'func' || state.header.active === 'msg');
    /* 头部导航整体没有动画：模块 / 顶部导航 / 功能 / 消息 都只保留两个 tab */
    var twoTabs = !!hdrLeaf || !!hdrComp || state.structure === 'm6';
    var tabs = twoTabs ? ['design', 'preset'] : ['design', 'motion', 'preset'];
    /* 若当前停留在已消失的动画 tab，回退到设计 */
    if (tabs.indexOf(ui.tab) < 0) ui.tab = 'design';
    var names = { design: '设计', motion: '动画', preset: '预设' };
    var subMode = isCompMod() && !!ui.hdrSub && ui.tab === 'design';
    setPanelTitle();
    var body;
    if (ui.tab === 'motion') {
      var isNavAnim = (state.structure === 'm6' || state.structure === 'm7') &&
        state.header && state.header.active === 'nav';
      body = '<div class="ed-pane">' + (isNavAnim ? navAnimPanel() : motionPanel()) + '</div>';
    }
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
      } else if (state.structure === 'm6' || state.structure === 'm7') {
        /* 头部导航 / 底部页脚：按选中对象展示 */
        body = hdrPanel();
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
        (subMode ? '' : '<div class="ed-tabs" style="grid-template-columns:repeat(' + tabs.length + ',1fr)">' + tabs.map(function (t) {
          return '<button class="ed-tab' + (ui.tab === t ? ' is-on' : '') + '" data-act="tab" data-id="' + t + '">' +
            names[t] + '</button>';
        }).join('') + '</div>') +
        body +
      '</div>' +
      (ui.btnPop ? ED.btnPopPanel() : '');

    /* 面板标题：显示当前选中对象 */
    var titleEl = document.querySelector('.ed-panel__title');
    if (titleEl) {
      var tName = '';
      if (state.structure === 'm6' || state.structure === 'm7') {
        var hh = state.header || {};
        var a = hh.active || 'module';
        var leafName = HDR_LEAF_TITLES[hh.leaf] || '';
        if (state.structure === 'm7') {
          if (a === 'module') tName = '底部页脚';
          else if (a === 'copyright') tName = leafName || '版权';
          else tName = '单元格';
        } else if (a === 'module') tName = '头部导航';
        else if (a === 'nav') tName = leafName || '顶部导航';
        else tName = leafName || (a === 'func' ? '功能' : '消息');
      } else {
        tName = (window.EdCanvas && EdCanvas.LABELS[state.structure]) || '设置';
      }
      titleEl.textContent = tName;
      /* 内容显示面板：标题显示「内容显示」，副标题「更多内容设置」 */
      var subEl = document.querySelector('.ed-panel__sub');
      var isShowPanel = (ui.more === 'show' && state.structure !== 'm6' && state.structure !== 'm7');
      if (subEl) {
        subEl.textContent = isShowPanel ? '更多内容设置' : '';
        subEl.style.display = isShowPanel ? '' : 'none';
      }
      titleEl.textContent = isShowPanel ? '内容显示' : tName;
    }

    var next = panelEl.querySelector('.ed-scroll');
    if (next && keepTop > 0) {
      next.scrollTop = keepTop;
      /* 图片/字体落位后再校正一次，避免高度未就绪时被浏览器夹到 0 */
      requestAnimationFrame(function () {
        var box = panelEl.querySelector('.ed-scroll');
        if (box) box.scrollTop = keepTop;
      });
    }
    /* 弹窗重绘后保持原来的滚动位置，避免操作时跳回顶部 */
    var nextPop = panelEl.querySelector('.btnpop');
    if (nextPop && prevPopTop > 0) {
      nextPop.scrollTop = prevPopTop;
      requestAnimationFrame(function () {
        var pop = panelEl.querySelector('.btnpop');
        if (pop) pop.scrollTop = prevPopTop;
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
  var FT_CELLS = [
    { key: 'col1', label: '单元格1' },
    { key: 'col2', label: '单元格2' },
    { key: 'col3', label: '单元格3' },
    { key: 'col4', label: '单元格4' },
    { key: 'copyright', label: '版权' }
  ];
  /* m6 头部导航 / m7 底部页脚共用「组件化模块」逻辑 */
  function isCompMod() {
    return state.structure === 'm6' || state.structure === 'm7';
  }
  function compDefs() {
    return state.structure === 'm7' ? FT_CELLS : HDR_COMPS;
  }
  function compOrder(h) {
    h = h || state.header || {};
    var defs = compDefs();
    return (h.order && h.order.length) ? h.order : defs.map(function (c) { return c.key; });
  }
  /* 配色方案 → 实际背景色（用于「模块背景」回显；渐变取中段色） */
  function schemeEchoHex() {
    var sc = (state.header || {}).scheme || 'light';
    if (sc === 'dark') return '#14161A';
    if (sc === 'gradient') return '#F6F2EA';
    return '#FFFFFF';
  }
  /* m6 的模块背景回显：模块自身总是生效；子模块仅在「子模块背景跟随」开启时生效，
     但视觉上都呈现配色色，所以统一回显配色颜色 */
  function hdrBgEcho() {
    return state.structure === 'm6' ? schemeEchoHex() : '';
  }

  function hdrModulePanel() {
    var h = state.header || {};
    var fold = ui.hdrFold || {};

    /* 配色方案：3 个主题色（白底黑字 / 黑底白字 / 浅渐变黑字） */
    var schemeOpts = [
      { v: 'light', l: '白底黑字' },
      { v: 'dark', l: '黑底白字' },
      { v: 'gradient', l: '浅渐变色背景黑字' }
    ];
    var curScheme = ['light', 'dark', 'gradient'].indexOf(h.scheme) >= 0 ? h.scheme : 'light';
    var schemeHtml =
      '<div class="hdr-sec__head">' +
        '<span class="hdr-sec__title" style="margin:0">配色方案</span>' +
        '<button type="button" class="hdr-icobtn" data-act="hdr-scheme" title="更多配色方案设置">' + icon('sliders') + '</button>' +
      '</div>' +
      '<div class="hdr-scheme">' +
        '<span class="hdr-scheme__swatch is-' + curScheme + '"></span>' +
        '<select class="hdr-scheme__sel hdr-scheme__sel--swatch" data-bind="header.scheme">' +
          schemeOpts.map(function (o) {
            return '<option value="' + o.v + '"' + (curScheme === o.v ? ' selected' : '') + '>' + o.l + '</option>';
          }).join('') +
        '</select>' +
        '<span class="hdr-scheme__chev" data-icon="chevronDown"></span>' +
      '</div>' +
      /* 子模块背景是否跟随配色 */
      '<div class="frow m6-sync-row">' +
        '<span class="flabel">子模块背景跟随' +
          '<span class="fprop-info-badge" data-tip="开启后，子模块背景色同时跟随配色">' + icon('info') + '</span>' +
        '</span>' +
        sw('header.syncChild', !!h.syncChild) +
      '</div>';

    /* 模块背景（可折叠收起，默认折叠；设置项与功能的「模块背景」一致） */
    var bgOpen = fold.moduleBg === true;
    var layoutField = alignDualField('容器布局',
      'header.containerAlignH', h.containerAlignH,
      [{ v: 'start', icon: 'alignBoxLeft' }, { v: 'center', icon: 'alignBoxCenter' }, { v: 'end', icon: 'alignBoxRight' }],
      'header.containerAlignV', h.containerAlignV,
      [{ v: 'start', icon: 'alignBoxTop' }, { v: 'center', icon: 'alignBoxMiddle' }, { v: 'end', icon: 'alignBoxBottom' }]
    );
    var bgHtml = '<div class="hdr-sec hdr-sec--last" data-fold-key="moduleBg">' +
      '<div class="hdr-sec__head">' +
        '<span class="hdr-sec__title" style="margin:0">模块背景</span>' +
        '<button type="button" class="hdr-sec__fold" data-act="hdr-fold" data-key="moduleBg" aria-expanded="' + bgOpen + '">' +
          icon('chevronDown') +
        '</button>' +
      '</div>' +
      (bgOpen
        ? '<div class="hdr-bg-body">' +
            fpropBgStrokeSection('', 'container', {
              marginTop: 0,
              hasCorner: true,
              hasPad: true,
              hasShadow: true,
              cornerLabel: '圆角',
              padLabel: '内边距',
              maxRadius: 64, maxPad: 200,
              bgEcho: hdrBgEcho(),
              beforePad: layoutField
            }) +
          '</div>'
        : '') +
    '</div>';

    return '<div class="hdr-sec">' + schemeHtml + '</div>' + bgHtml;
  }

  /* 头部导航 · 配色方案二级页面（滑杆图标进入「更多配色方案设置」） */
  var HDR_COLOR_OPTS = [
    { v: 'creamWhite', l: '米白衣韵-白底黑字' },
    { v: 'light', l: '浅色-白底黑字' },
    { v: 'dark', l: '深色-黑底白字' },
    { v: 'brand', l: '品牌色-主色强调' }
  ];
  function hdrColorSelect(bind, val) {
    return '<div class="hdr-scheme">' +
      '<span class="hdr-sw2 is-' + (val || 'creamWhite') + '"><b>Aa</b><i></i><i></i></span>' +
      '<select class="hdr-scheme__sel hdr-scheme__sel--swatch" data-bind="' + bind + '">' +
        HDR_COLOR_OPTS.map(function (o) {
          return '<option value="' + o.v + '"' + (String(val || 'creamWhite') === o.v ? ' selected' : '') + '>' + o.l + '</option>';
        }).join('') +
      '</select>' +
      '<span class="hdr-scheme__chev" data-icon="chevronDown"></span>' +
    '</div>';
  }
  function hdrSchemePanel() {
    var h = state.header || {};
    var sc = h.schemeColors || {
      home: { def: 'creamWhite', transparent: 'creamWhite' },
      inner: { def: 'creamWhite', transparent: 'creamWhite' }
    };
    var home = sc.home || {}, inner = sc.inner || {};
    return '<div class="hdr-sec hdr-sec--last">' +
      '<div class="hdr-sec__head">' +
        '<button type="button" class="hdr-iback" data-act="hdr-scheme-back" title="返回">' + icon('arrow', 'hdr-flip') + '</button>' +
        '<span class="hdr-sec__title" style="margin:0">更多配色方案设置</span>' +
        '<span style="flex:1"></span>' +
      '</div>' +
      '<div class="hdr-sc2" style="margin-top:6px">' +
        '<div class="hdr-sc2__h">首页配色</div>' +
        '<div class="hdr-sc2__label">默认配色</div>' +
        hdrColorSelect('header.schemeColors.home.def', home.def) +
        '<div class="hdr-sc2__label">透明配色</div>' +
        hdrColorSelect('header.schemeColors.home.transparent', home.transparent) +
      '</div>' +
      '<div class="hdr-sc2">' +
        '<div class="hdr-sc2__h">内页配色</div>' +
        '<div class="hdr-sc2__label">默认配色</div>' +
        hdrColorSelect('header.schemeColors.inner.def', inner.def) +
        '<div class="hdr-sc2__label">透明配色</div>' +
        hdrColorSelect('header.schemeColors.inner.transparent', inner.transparent) +
      '</div>' +
    '</div>';
  }

  /* 顶部导航 · 动画 Tab：页面滚动时导航行为（按设计稿） */
  var NAV_SCROLL_MODES = [
    { v: 'follow', l: '跟随滚动' },
    { v: 'fixed', l: '顶部固定' },
    { v: 'float', l: '上滑悬浮' }
  ];
  function navAnimPreview() {
    return '<span class="navanim__pv">' +
      '<span class="navanim__pv-bar"></span>' +
      '<span class="navanim__pv-body">' +
        '<i class="navanim__pv-pic"></i>' +
        '<span class="navanim__pv-row"><i></i><i></i><i></i></span>' +
      '</span>' +
    '</span>';
  }
  function navAnimSection(group, title, swLabel) {
    var nav = (state.header && state.header.nav) || {};
    var sa = nav.scrollAnim || { home: 'follow', inner: 'follow', homeFloat: false, innerFloat: false };
    var cur = sa[group] || 'follow';
    var foldKey = group + 'Fold';
    var fold = !(ui.navAnimFold && ui.navAnimFold[foldKey]);
    var cards = NAV_SCROLL_MODES.map(function (m) {
      return '<button type="button" class="navanim__card' + (cur === m.v ? ' is-on' : '') +
        '" data-act="navanim-mode" data-group="' + group + '" data-v="' + m.v + '">' +
        '<span class="navanim__check">' + icon('check') + '</span>' +
        navAnimPreview() +
        '<span class="navanim__label">' + m.l + '</span>' +
      '</button>';
    }).join('');
    return '<div class="navanim__sec">' +
      '<button type="button" class="navanim__head" data-act="navanim-fold" data-key="' + foldKey + '">' +
        '<span>' + title + '</span>' +
        icon('chevronDown', 'navanim__chev' + (fold ? ' is-open' : '')) +
      '</button>' +
      (fold
        ? '<div class="navanim__cards">' + cards + '</div>' +
          '<div class="navanim__row">' +
            '<span class="navanim__rowlabel">' + swLabel +
              '<span class="fprop-info-badge" data-tip="首屏显示时导航是否悬浮在内容之上">' + icon('info') + '</span>' +
            '</span>' +
            sw('header.nav.scrollAnim.' + group + 'Float', !!sa[group + 'Float']) +
          '</div>'
        : '') +
    '</div>';
  }
  function navAnimPanel() {
    return navAnimSection('home', '首页-页面滚动时', '首屏悬浮') +
           navAnimSection('inner', '内页-页面滚动时', '内页首屏悬浮');
  }

  /* ============ 头部导航 · 组件设置面板 ============ */
  function hdrPanel() {
    var h = state.header || {};
    var active = h.active || 'module';
    if (active === 'module' && ui.hdrSchemeOpen) return hdrSchemePanel();
    if (state.structure === 'm7') {
      if (active === 'module') return ftModulePanel();
      if (active === 'copyright') return ftCopyrightTextPanel();
      return ftCellPanel(active);
    }
    if (active === 'nav') {
      if (ui.hdrSub === 'btn') return hdrNavBtnPanel();
      if (ui.hdrSub === 'menu') return hdrNavMenuPanel();
      return hdrNavPanel();
    }
    var leaf = h.leaf || '';
    if (active === 'func' || active === 'msg') {
      if (leaf === 'msg-text') return hdrTextPanel('msg-text');
      if (leaf === 'msg-contact') return hdrTextPanel('msg-contact');
      if (leaf === 'func-text') return hdrTextPanel('func-text');
      if (leaf === 'func-social') return hdrSocialPanel();
      if (leaf === 'func-search') return hdrIconStylePanel('搜索', 'header.func.searchStyle');
      if (leaf === 'func-user') return hdrIconStylePanel('用户', 'header.func.userStyle');
      if (leaf === 'func-lang') return hdrLangPanel();
      return hdrCellPanel(active);
    }
    if (leaf === 'msg-text' || leaf === 'msg-contact') return hdrTextPanel(leaf);
    return hdrModulePanel();
  }

  var HDR_LEAF_TITLES = {
    'func-text': '文本', 'func-social': '社媒', 'func-search': '搜索',
    'func-lang': '组件', 'func-user': '用户',
    'msg-text': '文本', 'msg-contact': '文本'
  };

  /* ---------- 文本组件面板（图1 / 图2 / 图3） ---------- */
  function hdrTextPanel(leafKey) {
    var h = state.header || {};
    var prefix = leafKey.indexOf('func') === 0 ? 'header.func' : 'header.msg';
    var obj = h[leafKey.indexOf('func') === 0 ? 'func' : 'msg'] || {};
    var isContact = leafKey === 'msg-contact' || leafKey === 'func-text';
    var hidden = isContact ? (leafKey === 'func-text' ? obj.textHidden : obj.contactHidden) : obj.textHidden;
    var hiddenBind = isContact
      ? (leafKey === 'func-text' ? 'header.func.textHidden' : 'header.msg.contactHidden')
      : prefix + '.textHidden';
    var linkBind = isContact
      ? (leafKey === 'func-text' ? 'header.func.textLink' : 'header.msg.contactLink')
      : prefix + '.textLink';
    var input;
    if (isContact) {
      input = '<input class="finput" data-bind="' + prefix + '.email" data-hdr-contact="1"' +
        ' value="' + ED.esc((obj.email || '') + (obj.phone || '')) + '" placeholder="输入文本">';
    } else {
      input = '<input class="finput" data-bind="' + prefix + '.text" value="' + ED.esc(obj.text || '') + '" placeholder="输入文本">';
    }
    return '<div class="hdr-sec hdr-sec--last">' +
      '<div class="hdr-texthead">' +
        '<span>文本</span>' +
        '<button type="button" class="hdr-eye" data-act="toggle" data-bind="' + hiddenBind + '" title="显示/隐藏">' +
          icon(hidden ? 'eyeOff' : 'eye') +
        '</button>' +
      '</div>' +
      input +
      '<div class="hdr-linklabel">链接 <span class="hdr-label-ic">' + icon('info') + '</span></div>' +
      '<button type="button" class="hdr-pillbtn" data-act="hdr-noop">' +
        '<span>链接设置</span>' + icon('link') +
      '</button>' +
    '</div>';
  }

  /* ---------- 社媒组件面板（图4） ---------- */
  function hdrSocialPanel() {
    var h = state.header || {};
    var func = h.func || {};
    var cfg = func.socialCfg || {};
    var platforms = cfg.platforms || [];
    var onCount = platforms.filter(function (p) { return p.on; }).length;

    var rows = platforms.map(function (p) {
      return '<div class="hdr-socrow" draggable="true" data-hdr-social="' + p.key + '">' +
        '<span class="hdr-socrow__drag">' + icon('drag') + '</span>' +
        '<span class="hdr-socrow__ic">' + icon(p.key) + '</span>' +
        '<span class="hdr-socrow__name">' + ED.esc(p.name || p.key) + '</span>' +
        sw('header.func.socialCfg.platforms.' + platforms.indexOf(p) + '.on', p.on) +
      '</div>';
    }).join('');

    var count = Math.max(1, Number(cfg.count) || 3);
    return '<div class="hdr-sec">' +
        '<button type="button" class="hdr-rowlink" data-act="hdr-noop">' +
          '<span>图标风格</span>' + icon('chevronRight') +
        '</button>' +
        '<div class="frow"><span class="flabel">分享方式</span></div>' +
        select('header.func.socialCfg.shareMode', cfg.shareMode || 'mode', [
          { v: 'mode', l: '分享模式' }
        ]) +
        '<div class="frow">' +
          '<span class="flabel">图标展示数量<span class="hdr-label-ic">' + icon('info') + '</span></span>' +
        '</div>' +
        '<div class="hdr-range">' +
          '<input type="range" data-bind="header.func.socialCfg.count" data-kind="range" min="1" max="8" step="1" value="' + count + '">' +
          '<span class="hdr-range__num"><input type="number" data-bind="header.func.socialCfg.count" min="1" max="8" value="' + count + '"></span>' +
        '</div>' +
        '<div class="frow">' +
          '<span class="flabel">是否显示分享文本</span>' +
          sw('header.func.socialCfg.showText', cfg.showText !== false) +
        '</div>' +
      '</div>' +
      '<div class="hdr-sec hdr-sec--last">' +
        '<div class="hdr-sochead">社媒数量:' + onCount + '</div>' +
        '<div class="hdr-soclist">' + rows + '</div>' +
      '</div>';
  }

  /* ---------- 搜索 / 用户 图标样式面板（图5 / 图7） ---------- */
  function hdrIconStylePanel(title, prefix) {
    return '<div class="hdr-sec hdr-sec--last">' +
      fpropBgStrokeSection('', prefix, {
        marginTop: 0, hasCorner: true, hasPad: true, hasShadow: false,
        cornerLabel: '圆角', padLabel: '内边距', maxRadius: 64, maxPad: 200
      }) +
    '</div>';
  }

  /* ---------- 语言组件面板（图6） ---------- */
  function hdrLangPanel() {
    var h = state.header || {};
    var func = h.func || {};
    var cfg = func.langCfg || {};
    return '<div class="hdr-sec hdr-sec--last">' +
      '<div class="frow"><span class="flabel">默认显示</span></div>' +
      select('header.func.langCfg.defaultDisplay', cfg.defaultDisplay || 'icon', [
        { v: 'icon', l: '默认语言切换图标' }
      ]) +
      '<div class="frow"><span class="flabel">语言交互</span></div>' +
      select('header.func.langCfg.interaction', cfg.interaction || 'popup', [
        { v: 'popup', l: '弹窗' }
      ]) +
      '<div class="frow"><span class="flabel">内容<span class="hdr-label-ic">' + icon('info') + '</span></span></div>' +
      '<input class="finput" data-bind="header.func.langCfg.content" value="' + ED.esc(cfg.content || '') + '" placeholder="">' +
      '<div class="frow"><span class="flabel">字号<span class="hdr-label-ic">' + icon('monitor') + '</span></span></div>' +
      '<span class="hdr-size__input hdr-size__input--wide">' +
        '<input type="number" data-bind="header.func.langCfg.fontSize" min="0" max="99" value="' + (Number(cfg.fontSize) || 0) + '">' +
        '<em>px</em>' +
      '</span>' +
    '</div>';
  }

  function hdrSubHead(title) {
    return '<div class="hdr-subhead">' +
      '<button type="button" class="hdr-back" data-act="hdr-back">' + icon('chevronRight') +
      '<span>' + title + '</span></button>' +
    '</div>';
  }

  /* 顶部导航 */
  function hdrNavPanel() {
    var h = state.header || {};
    var nav = h.nav || {};
    var logo = nav.logo || {};
    var bgOpen = (ui.hdrFold && ui.hdrFold.navBg) === true;

    var preview = '<div class="hdr-logo-preview">' +
      (logo.img
        ? '<img class="hdr-logo-preview__img" src="' + ED.esc(logo.img) + '" alt="">'
        : '<span class="hdr-logo-preview__badge">' +
            '<span class="hdr-logo-preview__mark"><i></i></span>' +
            '<span class="hdr-logo-preview__text">' + ED.esc(nav.logoText || 'AURELIA') + '</span>' +
          '</span>') +
    '</div>';

    /* 统一使用「标签行 + 控件」结构，间距/文字与轮播设置项一致 */
    var logoHtml =
      '<div class="hdr-sec">' +
        '<div class="frow hdr-logo-head">' +
          '<span class="flabel">Logo（建议尺寸150*60）</span>' +
          '<button type="button" class="hdr-icobtn" data-act="hdr-noop" title="Logo样式">' + icon('sliders') + '</button>' +
        '</div>' +
        preview +
        '<div class="frow">' +
          '<button type="button" class="hdr-pillbtn" data-act="hdr-noop"><span>Logo风格设置</span>' + icon('wand') + '</button>' +
        '</div>' +
        '<div class="frow">' +
          '<span class="flabel">Logo效果<span class="hdr-label-ic">' + icon('monitor') + '</span></span>' +
        '</div>' +
        select('header.nav.logo.effect', logo.effect || 'custom', [
          { v: 'custom', l: '自定义高度' },
          { v: 'original', l: '原图' }
        ]) +
        '<div class="frow">' +
          '<span class="flabel">图片大小<span class="hdr-label-ic">' + icon('info') + '</span></span>' +
          '<span class="fnum"><input type="number" data-bind="header.nav.logo.height" min="8" max="200" value="' + (Number(logo.height) || 65) + '"><span>px</span></span>' +
        '</div>' +
        '<div class="frow"><span class="flabel">宽度模式</span></div>' +
        select('header.nav.logo.widthMode', logo.widthMode || 'contain', [
          { v: 'contain', l: '版心宽度' },
          { v: 'full', l: '全屏宽度' }
        ]) +
        '<div class="frow"><span class="flabel">Logo位置<span class="hdr-label-ic">' + icon('monitor') + '</span></span></div>' +
        select('header.nav.logo.position', logo.position || 'midLeft', [
          { v: 'left', l: '左侧' },
          { v: 'midLeft', l: '中间居左' },
          { v: 'midCenter', l: '中间居中' },
          { v: 'right', l: '右侧' }
        ]) +
        '<div class="frow"><span class="flabel">主菜单对齐</span></div>' +
        seg('header.nav.logo.menuAlign', logo.menuAlign || 'left', [
          { v: 'left', icon: 'alignBoxLeft' },
          { v: 'center', icon: 'alignBoxCenter' },
          { v: 'right', icon: 'alignBoxRight' }
        ], 'fseg--wide') +
      '</div>';

    var linksHtml =
      '<div class="hdr-sec hdr-sec--rows">' +
        '<button type="button" class="hdr-linkrow" data-act="hdr-sub" data-sub="btn">' +
          '<span>按钮设置</span><span class="hdr-linkrow__go">设置' + icon('chevronRight') + '</span>' +
        '</button>' +
        '<button type="button" class="hdr-linkrow" data-act="hdr-sub" data-sub="menu">' +
          '<span>菜单设置</span><span class="hdr-linkrow__go">设置' + icon('chevronRight') + '</span>' +
        '</button>' +
      '</div>';

    var bgHtml =
      '<div class="hdr-sec hdr-sec--last" data-fold-key="navBg">' +
        '<div class="hdr-sec__head">' +
          '<span class="hdr-sec__title" style="margin:0">模块背景</span>' +
          '<button type="button" class="hdr-sec__fold" data-act="hdr-fold" data-key="navBg" aria-expanded="' + bgOpen + '">' +
            icon('chevronDown') +
          '</button>' +
        '</div>' +
        (bgOpen
          ? '<div class="hdr-bg-body">' +
              fpropBgStrokeSection('', 'header.nav.style', {
                marginTop: 0, hasCorner: true, hasPad: true, hasShadow: true,
                cornerLabel: '圆角', padLabel: '内边距', maxRadius: 64, maxPad: 200,
                bgEcho: hdrBgEcho()
              }) +
              fpropBgStrokeSection('主菜单背景', 'header.nav.menuStyle', {
                marginTop: 16, hasCorner: true, hasPad: true, hasShadow: true,
                cornerLabel: '圆角', padLabel: '内边距', maxRadius: 64, maxPad: 200
              }) +
            '</div>'
          : '') +
      '</div>';

    return logoHtml + linksHtml + bgHtml;
  }

  /* 顶部导航 · 按钮设置 */
  function hdrNavBtnPanel() {
    var h = state.header || {};
    var nav = h.nav || {};
    var btn = nav.btn || {};
    var social = btn.social || { on: false, icons: [] };
    var order = (btn.order && btn.order.length) ? btn.order : ['custom', 'search', 'lang', 'inquiry'];

    function box(ic) { return '<span class="hdr-box">' + icon(ic) + '</span>'; }
    function dragHead(label, bind, on) {
      return '<div class="hdr-btnhead">' +
        '<span class="hdr-btndrag">' + icon('drag') + '</span>' +
        '<span class="hdr-btnhead__name">' + label + '</span>' +
        sw(bind, !!on) +
      '</div>';
    }
    var perKey = {
      custom: function () {
        var c = btn.custom || {};
        return '<div class="hdr-btnsec" data-hdr-btn="custom" draggable="true">' +
          dragHead('自定义按钮', 'header.nav.btn.custom.on', c.on) +
          '<div class="hdr-inline">' +
            '<input class="finput" data-bind="header.nav.btn.custom.text" value="' + ED.esc(c.text || 'Custom Button') + '" placeholder="按钮文案">' +
            '<button type="button" class="hdr-icobtn" data-act="hdr-noop">' + icon('link') + '</button>' +
          '</div>' +
          '<button type="button" class="hdr-pillbtn" data-act="hdr-noop"><span>链接设置</span>' + icon('link') + '</button>' +
        '</div>';
      },
      search: function () {
        var c = btn.search || {};
        return '<div class="hdr-btnsec" data-hdr-btn="search" draggable="true">' +
          dragHead('搜索', 'header.nav.btn.search.on', c.on) +
          '<div class="hdr-inline">' + box('search') +
            '<span class="hdr-gap"></span>' +
            '<button type="button" class="hdr-icobtn" data-act="hdr-noop">' + icon('sliders') + '</button>' +
            '<button type="button" class="hdr-icobtn" data-act="hdr-noop">' + icon('boxSquare') + '</button>' +
          '</div>' +
        '</div>';
      },
      lang: function () {
        var c = btn.lang || {};
        return '<div class="hdr-btnsec" data-hdr-btn="lang" draggable="true">' +
          dragHead('多语言切换', 'header.nav.btn.lang.on', c.on) +
          '<div class="hdr-inline">' + box('globe') +
            '<span class="hdr-gap"></span>' +
            '<button type="button" class="hdr-icobtn" data-act="hdr-noop">' + icon('sliders') + '</button>' +
            '<button type="button" class="hdr-setbtn" data-act="hdr-noop">设置</button>' +
          '</div>' +
        '</div>';
      },
      inquiry: function () {
        var c = btn.inquiry || {};
        return '<div class="hdr-btnsec" data-hdr-btn="inquiry" draggable="true">' +
          dragHead('询盘入口', 'header.nav.btn.inquiry.on', c.on) +
          '<div class="hdr-inline">' + box('headset') +
            '<span class="hdr-gap"></span>' +
            '<button type="button" class="hdr-icobtn" data-act="hdr-noop">' + icon('sliders') + '</button>' +
          '</div>' +
          select('header.nav.btn.inquiry.type', c.type || 'icon', [
            { v: 'icon', l: '图标按钮' },
            { v: 'text', l: '文字按钮' },
            { v: 'both', l: '图标+文字' }
          ]) +
        '</div>';
      }
    };

    var spacing =
      '<div class="hdr-btnsec">' +
        '<div class="hdr-btnsec__title">间距设置</div>' +
        '<button type="button" class="hdr-pillbtn" data-act="hdr-noop"><span>设置</span>' + icon('sliders') + '</button>' +
      '</div>';

    var socialSec =
      '<div class="hdr-btnsec">' +
        '<div class="hdr-btnhead hdr-btnhead--flat">' +
          '<span class="hdr-btnhead__name">社媒设置</span>' +
          sw('header.nav.btn.social.on', social.on) +
        '</div>' +
        '<div class="hdr-inline">' +
          '<div class="hdr-socialbox">' + (social.icons || []).map(function (n) {
            return '<span class="hdr-socialbox__ic">' + icon(n) + '</span>';
          }).join('') + '</div>' +
          '<button type="button" class="hdr-setbtn" data-act="hdr-noop">设置</button>' +
        '</div>' +
      '</div>';

    var menuSec =
      '<div class="hdr-btnsec">' +
        '<div class="hdr-btnsec__title">菜单</div>' +
        '<div class="hdr-inline">' +
          '<button type="button" class="hdr-box hdr-box--btn" data-act="hdr-sub" data-sub="menu" title="菜单设置">' + icon('menu') + '</button>' +
          '<span class="hdr-gap"></span>' +
          '<button type="button" class="hdr-icobtn" data-act="hdr-noop">' + icon('sliders') + '</button>' +
        '</div>' +
      '</div>';

    var items = order.map(function (k) { return perKey[k] ? perKey[k]() : ''; }).join('');

    return hdrSubHead('按钮设置') + spacing + socialSec + menuSec + items;
  }

  /* 顶部导航 · 菜单设置 */
  function hdrNavMenuPanel() {
    var h = state.header || {};
    var nav = h.nav || {};
    var links = nav.links || [];
    var rows = links.map(function (t, i) {
      return '<div class="hdr-menurow" draggable="true" data-hdr-link="' + i + '">' +
        '<span class="hdr-menurow__drag">' + icon('drag') + '</span>' +
        '<span class="hdr-menurow__name">' + ED.esc(t) + '</span>' +
        (i === 0 ? '' : '<span class="hdr-menurow__act">' + icon('menuLevel') + '</span>') +
      '</div>';
    }).join('');
    return hdrSubHead('菜单设置') + '<div class="hdr-sec hdr-sec--menu">' + rows + '</div>';
  }

  /* 功能 / 消息：属性布局 + 布局样式 */
  function hdrCellPanel(key) {
    var h = state.header || {};
    var order = (h.order && h.order.length) ? h.order : ['nav', 'func', 'msg'];
    var idx = order.indexOf(key);
    if (idx < 0) idx = key === 'func' ? 1 : 2;
    var cells = h.cells || [];
    var c = cells[idx] || { colMode: 'cols', cols: 1, customCols: 12, widthMode: 'contain' };
    var comp = h[key] || {};
    var sub = comp.subCells || [{ w: 50 }, { w: 50 }];
    var fold = ui.hdrFold || {};

    /* 宽度模式 */
    var widthHtml =
      '<div class="hdr-sec__title">宽度模式</div>' +
      '<div class="hdr-scheme">' +
        '<select class="hdr-scheme__sel" data-bind="header.cells.' + idx + '.widthMode">' +
          '<option value="contain"' + ((c.widthMode || 'contain') === 'contain' ? ' selected' : '') + '>版心宽度</option>' +
          '<option value="full"' + (c.widthMode === 'full' ? ' selected' : '') + '>全屏宽度</option>' +
        '</select>' +
        '<span class="hdr-scheme__chev" data-icon="chevronDown"></span>' +
      '</div>';

    /* 布局（单元格）：默认 2 个 50%，可折叠、可添加 */
    var cellsOpen = fold.cells !== true;
    var cellsHtml = '<div class="hdr-sec" data-fold-key="cells">' +
      '<div class="hdr-sec__head">' +
        '<span class="hdr-sec__title" style="margin:0">布局（单元格）</span>' +
        '<button type="button" class="hdr-sec__fold" data-act="hdr-fold" data-key="cells" aria-expanded="' + cellsOpen + '">' +
          icon('chevronDown') +
        '</button>' +
      '</div>' +
      (cellsOpen
        ? '<div class="hdr-cells-sub">' +
            sub.map(function (sc, i) {
              return '<div class="hdr-cell hdr-cell--static">' +
                '<span class="hdr-cell__ic">' + icon('cell') + '</span>' +
                '<span class="hdr-cell__name">单元格' + (i + 1) + '</span>' +
                '<span class="hdr-cell__w">' +
                  '<select data-bind="header.' + key + '.subCells.' + i + '.w">' +
                    [100, 75, 66, 50, 33, 25].map(function (w) {
                      return '<option value="' + w + '"' + (Number(sc.w) === w ? ' selected' : '') + '>' + w + '%</option>';
                    }).join('') +
                  '</select>' +
                  '<span class="hdr-cell__chev">' + icon('chevronDown') + '</span>' +
                '</span>' +
              '</div>';
            }).join('') +
            '<button type="button" class="hdr-celladd" data-act="hdr-subcelladd" data-key="' + key + '">' +
              '<span class="hdr-celladd__ic" data-icon="plus"></span><span>添加单元格</span>' +
            '</button>' +
          '</div>'
        : '') +
    '</div>';

    /* 模块背景（可折叠） */
    var bgOpen = fold.bg === true;
    var bgHtml = '<div class="hdr-sec hdr-sec--last" data-fold-key="bg">' +
      '<div class="hdr-sec__head">' +
        '<span class="hdr-sec__title" style="margin:0">模块背景</span>' +
        '<button type="button" class="hdr-sec__fold" data-act="hdr-fold" data-key="bg" aria-expanded="' + bgOpen + '">' +
          icon('chevronDown') +
        '</button>' +
      '</div>' +
      (bgOpen
        ? '<div class="hdr-bg-body">' +
            fpropBgStrokeSection('', 'header.' + key + '.style', {
              marginTop: 0, hasCorner: true, hasPad: true, hasShadow: true,
              cornerLabel: '圆角', padLabel: '内边距', maxRadius: 64, maxPad: 200,
              bgEcho: hdrBgEcho()
            }) +
          '</div>'
        : '') +
    '</div>';

    return '<div class="hdr-sec">' + widthHtml + '</div>' + cellsHtml + bgHtml;
  }



  /* ============ 底部页脚 · 模块层设置 ============ */
  function ftModulePanel() {
    var h = state.header || {};
    var cells = h.cells || [];
    var order = compOrder(h);

    /* 宽度模式（模块级） */
    var widthHtml =
      '<div class="hdr-sec__title">宽度模式</div>' +
      select('header.widthMode', h.widthMode || 'contain', [
        { v: 'contain', l: '版心宽度' },
        { v: 'full', l: '全屏宽度' }
      ]);

    /* 配色方案 */
    var schemeOpts = [
      { v: '', l: '请选择配色方案' },
      { v: 'creamDark', l: '米白衣韵-黑底白字' },
      { v: 'light', l: '浅色-白底黑字' },
      { v: 'brand', l: '品牌色-主色强调' }
    ];
    var schemeHtml =
      '<div class="hdr-sec__title">配色方案</div>' +
      '<div class="hdr-scheme">' +
        '<span class="hdr-swatch is-' + (h.scheme || 'creamDark') + '"></span>' +
        '<select class="hdr-scheme__sel hdr-scheme__sel--swatch" data-bind="header.scheme">' +
          schemeOpts.map(function (o) {
            return '<option value="' + o.v + '"' + (String(h.scheme || '') === o.v ? ' selected' : '') + '>' + o.l + '</option>';
          }).join('') +
        '</select>' +
        '<span class="hdr-scheme__chev" data-icon="chevronDown"></span>' +
      '</div>';

    /* 布局（单元格）：与头部导航一致的行样式，下拉只有 2 个 tab */
    function labelOf(key) {
      var hit = compDefs().filter(function (c) { return c.key === key; })[0];
      if (hit) return hit.label;
      var m = /^cell(\d+)$/.exec(key);
      return m ? '单元格' + m[1] : key;
    }
    function cellOf(c) {
      c = c || {};
      var mode = c.colMode || 'custom';
      var cols = Number(c.cols) || 1;
      var custom = Number(c.customCols) || 12;
      var w = mode === 'custom' ? Math.round(custom / 12 * 100) : Math.round(100 / cols);
      return { mode: mode, cols: cols, customCols: custom, w: Math.max(8, Math.min(100, w)) };
    }
    var popKey = ui.hdrPop ? ui.hdrPop.key : null;
    var popTab = (ui.hdrPop && ui.hdrPop.tab) || 'cols';

    var itemsHtml = order.map(function (key, i) {
      var c = cellOf(cells[i]);
      var open = popKey === key ? ' is-open' : '';
      var pop = '';
      if (open) {
        var colsOpts = [1, 2, 3, 4].map(function (n) {
          return '<button type="button" class="hdr-colbtn' + (c.mode === 'cols' && c.cols === n ? ' is-on' : '') +
            '" data-act="hdr-col" data-key="' + key + '" data-n="' + n + '">' + n + ' 列</button>';
        }).join('');
        pop = '<div class="hdr-pop">' +
          '<div class="hdr-pop__tabs hdr-pop__tabs--2">' +
            '<button type="button" class="' + (popTab === 'cols' ? 'is-on' : '') + '" data-act="hdr-ptab" data-tab="cols">列数选择</button>' +
            '<button type="button" class="' + (popTab === 'custom' ? 'is-on' : '') + '" data-act="hdr-ptab" data-tab="custom">自定义列</button>' +
          '</div>' +
          '<div class="hdr-pop__body">' +
            (popTab === 'cols'
              ? '<div class="hdr-pop__grid">' + colsOpts + '</div>'
              : '<div class="hdr-pop__range">' +
                  '<input type="range" min="1" max="12" step="1" value="' + c.customCols + '" data-hdr-custom="' + key + '">' +
                  '<span class="hdr-pop__val">' + c.customCols + '</span>' +
                '</div>') +
          '</div>' +
        '</div>';
      }
      return '<div class="hdr-cell' + open + '" draggable="true" data-hdr-cell="' + key + '" data-idx="' + i + '">' +
        '<span class="hdr-cell__btn">' +
          '<span class="hdr-cell__ic">' + icon('cell') + '</span>' +
          '<span class="hdr-cell__drag" title="拖动排序">' + icon('drag') + '</span>' +
        '</span>' +
        '<span class="hdr-cell__name" data-act="hdr-open" data-key="' + key + '" title="点击设置列数">' + labelOf(key) + '</span>' +
        '<span class="hdr-cell__w">' + c.w + '%<span class="hdr-cell__chev" data-icon="chevronDown"></span></span>' +
        pop +
      '</div>';
    }).join('');

    var cellsHtml =
      '<div class="hdr-sec__title">布局（单元格）</div>' +
      '<div class="hdr-cells">' + itemsHtml +
        '<button type="button" class="hdr-celladd" data-act="hdr-celladd">' +
          '<span class="hdr-celladd__ic" data-icon="plus"></span><span>添加单元格</span>' +
        '</button>' +
      '</div>';

    /* 模块背景 */
    var layoutField = alignDualField('容器布局',
      'header.containerAlignH', h.containerAlignH,
      [{ v: 'start', icon: 'alignBoxLeft' }, { v: 'center', icon: 'alignBoxCenter' }, { v: 'end', icon: 'alignBoxRight' }],
      'header.containerAlignV', h.containerAlignV,
      [{ v: 'start', icon: 'alignBoxTop' }, { v: 'center', icon: 'alignBoxMiddle' }, { v: 'end', icon: 'alignBoxBottom' }]
    );
    var bgHtml = fpropBgStrokeSection('模块背景', 'container', {
      marginTop: 0,
      hasCorner: true,
      hasPad: true,
      hasShadow: true,
      cornerLabel: '圆角',
      padLabel: '内边距',
      maxRadius: 64, maxPad: 200,
      beforePad: layoutField
    });

    return '<div class="hdr-sec">' + widthHtml + '</div>' +
      '<div class="hdr-sec">' + schemeHtml + '</div>' +
      '<div class="hdr-sec">' + cellsHtml + '</div>' +
      '<div class="hdr-sec hdr-sec--last">' + bgHtml + '</div>';
  }

  /* ============ 底部页脚 · 单元格面板 ============ */
  function ftCellPanel(key) {
    var h = state.header || {};
    var order = compOrder(h);
    var idx = order.indexOf(key);
    if (idx < 0) idx = 0;
    var cells = h.cells || [];
    var c = cells[idx] || {};
    var mode = c.colMode || 'custom';
    var curCols = mode === 'custom' ? (Number(c.customCols) || 12) : Math.round(12 / (Number(c.cols) || 1));
    var widthOpts = [
      { v: 12, l: '100%' }, { v: 9, l: '75%' }, { v: 8, l: '66.66%' },
      { v: 6, l: '50%' }, { v: 4, l: '33.33%' }, { v: 3, l: '25%' }
    ];

    var layoutHtml =
      '<div class="hdr-sec">' +
        '<div class="hdr-sec__title">单元格属性</div>' +
        '<div class="hdr-cell hdr-cell--static">' +
          '<span class="hdr-cell__ic">' + icon('cell') + '</span>' +
          '<span class="hdr-cell__name">单元格</span>' +
          '<span class="hdr-cell__w">' +
            '<select data-bind="header.cells.' + idx + '.customCols" data-hdr-wmode="' + idx + '">' +
              widthOpts.map(function (o) {
                return '<option value="' + o.v + '"' + (curCols === o.v ? ' selected' : '') + '>' + o.l + '</option>';
              }).join('') +
            '</select>' +
            '<span class="hdr-cell__chev">' + icon('chevronDown') + '</span>' +
          '</span>' +
        '</div>' +
      '</div>';

    var styleHtml =
      fpropBgStrokeSection('单元格样式', 'header.cells.' + idx + '.style', {
        marginTop: 0,
        hasCorner: true,
        hasPad: true,
        hasShadow: true,
        cornerLabel: '圆角',
        padLabel: '内边距',
        maxRadius: 64, maxPad: 200,
        beforePad: alignDualField('对齐',
          'header.cells.' + idx + '.alignH', c.alignH,
          [{ v: 'start', icon: 'alignBoxLeft' }, { v: 'center', icon: 'alignBoxCenter' }, { v: 'end', icon: 'alignBoxRight' }],
          'header.cells.' + idx + '.alignV', c.alignV,
          [{ v: 'start', icon: 'alignBoxTop' }, { v: 'center', icon: 'alignBoxMiddle' }, { v: 'end', icon: 'alignBoxBottom' }]
        )
      });

    return layoutHtml + '<div class="hdr-sec hdr-sec--last">' + styleHtml + '</div>';
  }

  /* ============ 底部页脚 · 版权文本面板 ============ */
  function ftCopyrightTextPanel() {
    var h = state.header || {};
    var cp = h.copyright || {};
    var open = ui.open.ftCopyright !== false;
    return '<div class="hdr-sec">' +
        '<div class="hdr-texthead">' +
          '<span>文本</span>' +
          '<button type="button" class="hdr-eye" data-act="toggle" data-bind="header.copyright.textHidden" title="显示/隐藏">' +
            icon(cp.textHidden ? 'eyeOff' : 'eye') +
          '</button>' +
        '</div>' +
        '<input class="finput" data-bind="header.copyright.text" value="' + ED.esc(cp.text || '') + '" placeholder="输入文本">' +
        '<div class="hdr-linklabel">链接 <span class="hdr-label-ic">' + icon('info') + '</span></div>' +
        '<button type="button" class="hdr-pillbtn" data-act="hdr-noop"><span>链接设置</span>' + icon('link') + '</button>' +
      '</div>' +
      '<div class="hdr-sec hdr-sec--last">' +
        '<button type="button" class="hdr-foldrow" data-act="ft-copy-fold">' +
          '<span>版权设置</span>' + icon('chevronDown', 'hdr-foldrow__chev' + (open ? ' is-open' : '')) +
        '</button>' +
        (open
          ? '<div class="ft-copybody">' +
              '<div class="frow ft-version">' +
                '<span class="flabel">版本标识</span>' +
                sw('header.copyright.showLifisher', cp.showLifisher) +
              '</div>' +
              '<div class="frow"><span class="flabel">显示小渔夫标识</span></div>' +
              '<div class="ft-logo">' +
                '<span class="ft-logo__mark">' + icon('sparkle') + '</span>' +
                '<span class="ft-logo__text">Lifisher</span>' +
              '</div>' +
              '<div class="frow"><span class="flabel">文字（为空则隐藏）</span></div>' +
              '<input class="finput" data-bind="header.copyright.lifisherText" value="' + ED.esc(cp.lifisherText || '') + '" placeholder="">' +
            '</div>'
          : '') +
      '</div>';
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
    var dragType = null, dragKey = null;
    function targetOf(e) {
      return e.target.closest ? e.target.closest('[data-hdr-cell],[data-hdr-btn],[data-hdr-link],[data-hdr-social]') : null;
    }
    function typeOf(el) {
      if (!el) return null;
      if (el.dataset.hdrCell != null) return { type: 'cell', key: el.dataset.hdrCell };
      if (el.dataset.hdrBtn != null) return { type: 'btn', key: el.dataset.hdrBtn };
      if (el.dataset.hdrLink != null) return { type: 'link', key: el.dataset.hdrLink };
      if (el.dataset.hdrSocial != null) return { type: 'social', key: el.dataset.hdrSocial };
      return null;
    }
    panelEl.addEventListener('dragstart', function (e) {
      var el = targetOf(e);
      var info = typeOf(el);
      if (!info) return;
      dragType = info.type; dragKey = info.key;
      el.classList.add('is-dragging');
      try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragKey); } catch (err) {}
    });
    panelEl.addEventListener('dragover', function (e) {
      if (!dragType) return;
      var el = targetOf(e);
      var info = typeOf(el);
      if (!info || info.type !== dragType) return;
      e.preventDefault();
      el.classList.add('is-dragover');
    });
    panelEl.addEventListener('dragleave', function (e) {
      var el = targetOf(e);
      if (el) el.classList.remove('is-dragover');
    });
    panelEl.addEventListener('drop', function (e) {
      if (!dragType) return;
      var el = targetOf(e);
      var info = typeOf(el);
      if (!info || info.type !== dragType) return;
      e.preventDefault();
      el.classList.remove('is-dragover');
      var toKey = info.key;
      var h = state.header;
      if (dragType === 'cell') {
        if (!toKey || toKey === dragKey) { dragType = null; return; }
        var order = (h.order || HDR_COMPS.map(function (c) { return c.key; })).slice();
        var cells = (h.cells || []).slice();
        var from = order.indexOf(dragKey);
        var to = order.indexOf(toKey);
        if (from < 0 || to < 0) { dragType = null; return; }
        order.splice(from, 1); order.splice(to, 0, dragKey);
        var tmp = cells[from]; cells[from] = cells[to]; cells[to] = tmp;
        h.order = order; h.cells = cells;
      } else if (dragType === 'btn') {
        if (!toKey || toKey === dragKey) { dragType = null; return; }
        var bOrder = ((h.nav && h.nav.btn && h.nav.btn.order) || ['custom', 'search', 'lang', 'inquiry']).slice();
        var bf = bOrder.indexOf(dragKey), bt = bOrder.indexOf(toKey);
        if (bf < 0 || bt < 0) { dragType = null; return; }
        bOrder.splice(bf, 1); bOrder.splice(bt, 0, dragKey);
        if (!h.nav.btn) h.nav.btn = {};
        h.nav.btn.order = bOrder;
      } else if (dragType === 'link') {
        var list = ((h.nav && h.nav.links) || []).slice();
        var lf = Number(dragKey), lt = Number(toKey);
        if (isNaN(lf) || isNaN(lt) || lf === lt || lf < 0 || lt < 0 || lf >= list.length || lt >= list.length) { dragType = null; return; }
        var moved = list.splice(lf, 1)[0];
        list.splice(lt, 0, moved);
        h.nav.links = list;
      } else if (dragType === 'social') {
        if (!toKey || toKey === dragKey) { dragType = null; return; }
        var pl = ((h.func && h.func.socialCfg && h.func.socialCfg.platforms) || []).slice();
        var sf = -1, st = -1;
        pl.forEach(function (p, i) { if (p.key === dragKey) sf = i; if (p.key === toKey) st = i; });
        if (sf < 0 || st < 0) { dragType = null; return; }
        var movedP = pl.splice(sf, 1)[0];
        pl.splice(st, 0, movedP);
        h.func.socialCfg.platforms = pl;
      }
      dragType = null; dragKey = null;
      renderAll();
    });
    panelEl.addEventListener('dragend', function () {
      dragType = null; dragKey = null;
      panelEl.querySelectorAll('.is-dragging,.is-dragover').forEach(function (c) {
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
        ui.hdrSub = null;
        renderPanel();
        return;
      }
      if (act === 'sec') {
        var id = el.dataset.sec;
        ui.open[id] = !ui.open[id];
        renderPanel();
        return;
      }
      /* 组件设置子面板 / 折叠 / 占位按钮 */
      if (act === 'hdr-sub') {
        ui.hdrSub = el.dataset.sub || null;
        pendingScrollReset = true;
        renderPanel();
        return;
      }
      if (act === 'hdr-back') {
        ui.hdrSub = null;
        pendingScrollReset = true;
        renderPanel();
        return;
      }
      if (act === 'navanim-mode') {
        var g = el.dataset.group;
        setPath('header.nav.scrollAnim', state.header.nav.scrollAnim || { home: 'follow', inner: 'follow', homeFloat: false, innerFloat: false });
        setPath('header.nav.scrollAnim.' + g, el.dataset.v);
        renderAll();
        return;
      }
      if (act === 'navanim-fold') {
        ui.navAnimFold = ui.navAnimFold || {};
        ui.navAnimFold[el.dataset.key] = !ui.navAnimFold[el.dataset.key];
        renderPanel();
        return;
      }
      if (act === 'hdr-scheme') {
        ui.hdrSchemeOpen = true;
        renderPanel();
        return;
      }
      if (act === 'hdr-scheme-back') {
        ui.hdrSchemeOpen = false;
        renderPanel();
        return;
      }
      if (act === 'hdr-scheme-pick') {
        setPath('header.scheme', el.dataset.v);
        renderAll();
        return;
      }
      if (act === 'hdr-fold') {
        var foldKey = el.dataset.key || el.dataset.id;
        var nowOpen;
        if (el.dataset.id === 'navBg') {
          ui.open.hdrNavBg = !(ui.open.hdrNavBg !== false);
          nowOpen = ui.open.hdrNavBg;
        } else if (foldKey) {
          ui.hdrFold = ui.hdrFold || {};
          ui.hdrFold[foldKey] = !ui.hdrFold[foldKey];
          nowOpen = ui.hdrFold[foldKey];
        }
        renderPanel();
        /* 展开后把该区块滚入可视区，避免看起来「滚不下去」 */
        if (nowOpen && foldKey) {
          requestAnimationFrame(function () {
            var box = panelEl.querySelector('.ed-scroll');
            var sec = panelEl.querySelector('[data-fold-key="' + foldKey + '"]');
            if (!box || !sec) return;
            var boxRect = box.getBoundingClientRect();
            var secRect = sec.getBoundingClientRect();
            if (secRect.bottom > boxRect.bottom - 8) {
              box.scrollTop += (secRect.bottom - boxRect.bottom) + 16;
            }
          });
        }
        return;
      }
      if (act === 'hdr-noop') {
        toast('该设置稍后补充');
        return;
      }
      if (act === 'hdr-celladd') {
        var hAdd = state.header;
        if (!hAdd) return;
        if (!hAdd.cells) hAdd.cells = [];
        var defs = compDefs();
        var next = hAdd.cells.length + 1;
        hAdd.cells.push({
          colMode: 'custom', cols: 4, customCols: 3,
          style: {
            bgOn: false, bg: '#ffffff',
            borderOn: false, border: '#d0d5dd', borderStyle: 'solid', borderWidth: 1,
            radius: 0, radiusMode: 'uni', radiusTl: 0, radiusTr: 0, radiusBr: 0, radiusBl: 0,
            pad: 0, padMode: 'uni', padT: 0, padR: 0, padB: 0, padL: 0,
            shadow: { on: false, x: 0, y: 12, blur: 30, spread: -14 }
          },
          alignH: '', alignV: ''
        });
        /* 插入到「版权」之前，保证版权始终在最后 */
        if (!hAdd.order) hAdd.order = defs.map(function (c) { return c.key; });
        var newKey = 'cell' + next;
        var cpIdx = hAdd.order.indexOf('copyright');
        if (cpIdx >= 0) hAdd.order.splice(cpIdx, 0, newKey);
        else hAdd.order.push(newKey);
        /* cells 与 order 对齐：把新单元格配置插到同一位置 */
        var cellIdx = hAdd.order.indexOf(newKey);
        var newCell = hAdd.cells.pop();
        hAdd.cells.splice(cellIdx, 0, newCell);
        renderAll();
        return;
      }
      if (act === 'ft-copy-fold') {
        ui.open.ftCopyright = !(ui.open.ftCopyright !== false);
        renderPanel();
        return;
      }
      /* 功能/消息组件：折叠 + 添加单元格 */

      if (act === 'hdr-subcelladd') {
        var sk = el.dataset.key;
        if (!state.header) state.header = {};
        if (!state.header[sk]) state.header[sk] = {};
        if (!state.header[sk].subCells) state.header[sk].subCells = [{ w: 50 }, { w: 50 }];
        state.header[sk].subCells.push({ w: 50 });
        renderAll();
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
        /* 开启「背景」且该行处于配色回显态：沿用回显色，避免瞬间变白 */
        if (nextVal && /\.bgOn$/.test(p)) {
          var pill = el.closest('.fprop-align-row') && el.closest('.fprop-align-row').querySelector('[data-echo]');
          if (pill && pill.dataset.echo) {
            setPath(p.replace(/\.bgOn$/, '.bg'), '#' + pill.dataset.echo);
          }
        }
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
      if (act === 'btn-pop') {
        var pb = el.dataset.bind || 'text.button';
        var pk = el.dataset.kind || 'icon';
        if (ui.btnPop && ui.btnPop.bind === pb && ui.btnPop.kind === pk) ui.btnPop = null;
        else ui.btnPop = { bind: pb, kind: pk, title: el.dataset.title || '' };
        renderPanel();
        return;
      }
      if (act === 'btn-pop-state') {
        ui.btnPopState = el.dataset.v || 'default';
        renderPanel();
        return;
      }
      if (act === 'btn-pop-devopen') {
        ui.btnPopDevOpen = !ui.btnPopDevOpen;
        renderPanel();
        return;
      }
      if (act === 'btn-pop-dev') {
        ui.btnPopDev = el.dataset.v || 'pc';
        ui.btnPopDevOpen = false;
        renderPanel();
        return;
      }
      if (act === 'btn-pop-close') {
        ui.btnPop = null;
        renderPanel();
        return;
      }
      if (act === 'btn-tbmenu') {
        ui.tbMenu = ui.tbMenu && ui.tbMenu.key === el.dataset.key ? null : { key: el.dataset.key };
        renderPanel();
        return;
      }
      if (act === 'btn-tbset') {
        setPath(el.dataset.bind, /^\d+$/.test(el.dataset.v) ? Number(el.dataset.v) : el.dataset.v);
        ui.tbMenu = null;
        renderAll();
        return;
      }
      if (act === 'btn-txtalign') {
        setPath(el.dataset.bind, el.dataset.v);
        renderAll();
        return;
      }
      if (act === 'btn-txtstyle') {
        var tb = el.dataset.bind;
        setPath(tb, !getPath(tb));
        renderAll();
        return;
      }
      if (act === 'btn-case') {
        var cc = getPath(el.dataset.bind) || 'none';
        var next = cc === 'none' ? 'upper' : (cc === 'upper' ? 'capitalize' : 'none');
        setPath(el.dataset.bind, next);
        renderAll();
        return;
      }
      if (act === 'btn-glyph') {
        setPath(el.dataset.bind, el.dataset.v);
        renderAll();
        return;
      }
      if (act === 'btn-icon') {
        var ICONS = ['arrow', 'chevron', 'sparkle', 'check', 'none'];
        var iconBind = el.dataset.bind || 'text.button.iconStyle';
        var curIcon = getPath(iconBind) || 'arrow';
        var nextIcon = ICONS[(ICONS.indexOf(curIcon) + 1) % ICONS.length];
        setPath(iconBind, nextIcon);
        renderAll();
        return;
      }
      /* 按钮设置：魔法棒一键推荐文案 */
      if (act === 'btn-suggest') {
        var SUG = ['Read more', 'Learn more', 'Buy now', 'Shop the collection', 'Get started', 'Contact us'];
        var textBind = el.dataset.bind || 'text.button.text';
        var curText = getPath(textBind) || '';
        setPath(textBind, SUG[(SUG.indexOf(curText) + 1) % SUG.length]);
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
      /* 联系文本（邮箱+电话合并输入）：拆分回 email / phone */
      if (el.dataset.hdrContact) {
        var base = el.dataset.bind.replace(/\.email$/, '');
        var str = String(v);
        var cut = str.indexOf('+');
        if (cut < 0) cut = str.search(/\d/);
        var em = cut > 0 ? str.slice(0, cut).trim() : (cut === 0 ? '' : str.trim());
        var ph = cut >= 0 ? str.slice(cut).trim() : '';
        setPath(base + '.email', em);
        setPath(base + '.phone', ph);
        renderCanvas();
        save();
        return;
      }
      setPath(el.dataset.bind, v);
      /* 选投影颜色时自动开启该投影，并即时刷新颜色器显示 */
      if (/\.(textShadow|shadow)\.color$/.test(el.dataset.bind)) {
        setPath(el.dataset.bind.replace(/\.color$/, '.on'), true);
        var pill = el.closest('.fprop-color-pill');
        if (pill) {
          var hexTxt = String(v).replace('#', '').toUpperCase();
          var chip = pill.querySelector('.fcolor-chip');
          var txt = pill.querySelector('.fcolor-text');
          if (chip) { chip.style.backgroundColor = '#' + hexTxt; chip.classList.remove('fcolor-chip--checker'); }
          if (txt) { txt.textContent = hexTxt; txt.classList.remove('fcolor-text--empty'); }
          pill.classList.remove('is-empty');
        }
      }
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
      dragInfo = {
        list: rowEl.dataset.sortList,
        key: rowEl.dataset.sortKey,
        level: rowEl.dataset.sortLevel || 'block'
      };
      rowEl.classList.add('is-dragging');
      if (dragInfo.level === 'block' && dragInfo.key === 'text') {
        var g = rowEl.closest('.sortgroup');
        if (g) g.classList.add('is-drag-group');
      }
      try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragInfo.key); } catch (err) {}
    });
    panelEl.addEventListener('dragover', function (e) {
      if (!dragInfo) return;
      var rowEl = e.target.closest ? e.target.closest('[data-sort-key]') : null;
      /* 跨层级非法：文案项拖出组 / 顶层项拖进组内部 */
      var tier = rowEl ? (rowEl.dataset.sortLevel || 'block') : null;
      if (!rowEl || rowEl.dataset.sortList !== dragInfo.list || tier !== dragInfo.level) {
        panelEl.querySelectorAll('[data-sort-key].is-over').forEach(function (r) { r.classList.remove('is-over'); });
        var grp = e.target.closest ? e.target.closest('[data-sort-group]') : null;
        panelEl.querySelectorAll('[data-sort-group].is-bad').forEach(function (x) { x.classList.remove('is-bad'); });
        if (grp && dragInfo.level === 'block' && dragInfo.key !== 'text') grp.classList.add('is-bad');
        return;
      }
      e.preventDefault();
      panelEl.querySelectorAll('[data-sort-key].is-over').forEach(function (r) { r.classList.remove('is-over'); });
      panelEl.querySelectorAll('[data-sort-group].is-bad').forEach(function (x) { x.classList.remove('is-bad'); });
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
      var tier2 = rowEl.dataset.sortLevel || 'block';
      if (tier2 !== dragInfo.level) {
        /* 跨层级：不移动，给出提示 */
        toast(dragInfo.level === 'child'
          ? '文案项只能在「文案组」内部调整顺序'
          : '「文案组」是整体，请拖动整组排序');
        dragInfo = null;
        panelEl.querySelectorAll('.is-dragging,.is-over,.is-bad,.is-drag-group').forEach(function (r) {
          r.classList.remove('is-dragging', 'is-over', 'is-bad', 'is-drag-group');
        });
        return;
      }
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
      panelEl.querySelectorAll('.is-dragging,.is-over,.is-bad,.is-drag-group').forEach(function (r) {
        r.classList.remove('is-dragging', 'is-over', 'is-bad', 'is-drag-group');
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
      if (el.dataset.hdrWmode != null) {
        var hc = state.header && state.header.cells;
        var hi = Number(el.dataset.hdrWmode);
        if (hc && hc[hi]) { hc[hi].colMode = 'custom'; hc[hi].customCols = Number(val) || 12; }
      }
      if (el.dataset.bind === 'layout.columns' && state.structure === 'm1') {
        state.layout.dir = val >= 4 ? 'h' : 'v';
      }
      /* 按钮风格：选择标题预设时同步字号与字重 */
      if (/\.btnCfg\.fontPreset$/.test(el.dataset.bind)) {
        var presetMap = {
          h1: { fontSize: 32, fontWeight: 700 },
          h2: { fontSize: 24, fontWeight: 500 },
          h3: { fontSize: 20, fontWeight: 500 },
          body: { fontSize: 14, fontWeight: 400 }
        };
        var pm = presetMap[val];
        if (pm) {
          var base = el.dataset.bind.replace(/\.fontPreset$/, '');
          setPath(base + '.fontSize', pm.fontSize);
          setPath(base + '.fontWeight', pm.fontWeight);
        }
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


  /* 悬停高亮：只标记最内层组件（叶子 > 组件 > 模块），避免父子名称同时出现 */
  function bindCanvasHover() {
    var hovered = null;
    var raf = 0;
    function pick(target) {
      if (!target || !target.closest) return null;
      return target.closest('.m6-leaf') || target.closest('.m6__comp') || target.closest('.m6__module');
    }
    function apply(el) {
      if (el === hovered) return;
      if (hovered) hovered.classList.remove('is-hover');
      hovered = el;
      if (hovered) hovered.classList.add('is-hover');
      var mod = canvasEl.querySelector('.m6__module');
      if (mod) mod.classList.toggle('m6--hovering', !!hovered);
    }
    canvasEl.addEventListener('mousemove', function (e) {
      if (!isCompMod()) return;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        apply(pick(e.target));
      });
    });
    canvasEl.addEventListener('mouseleave', function () {
      if (!isCompMod()) return;
      apply(null);
    });
  }

  function bindCanvas() {
    canvasEl.addEventListener('click', function (e) {
      /* 头部导航：点击组件选中（左上角显示名称 + 蓝框）；点空白/内边距选中外层模块 */
      var lf = e.target.closest('.m6-leaf');
      if (lf && lf.dataset.leaf) {
        var lk = lf.dataset.leaf;
        setPath('header.active', lk.indexOf('func') === 0 ? 'func' : 'msg');
        setPath('header.leaf', lk);
        ui.hdrSub = null;
        ui.hdrPop = null;
        ui.layerSel = lk;
        pendingScrollReset = true;
        renderAll();
        if (typeof window.syncLayerPanel === 'function') window.syncLayerPanel();
        return;
      }
      var comp = e.target.closest('.m6__comp');
      if (comp && comp.dataset.comp) {
        setPath('header.active', comp.dataset.comp);
        setPath('header.leaf', '');
        ui.hdrSub = null;
        ui.hdrPop = null;
        ui.layerSel = comp.dataset.comp;
        pendingScrollReset = true;
        renderAll();
        if (typeof window.syncLayerPanel === 'function') window.syncLayerPanel();
        return;
      }
      var m6mod = e.target.closest('.m6__module');
      if (m6mod) {
        setPath('header.active', 'module');
        setPath('header.leaf', '');
        ui.hdrSub = null;
        ui.hdrPop = null;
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
      ui.hdrSub = null;
      ui.hdrPop = null;
      ui.layerSel = null;
      ui.btnPop = null;
      ui.tbMenu = null;
      ui.hdrSchemeOpen = false;
      if (state.header) state.header.leaf = '';
      pendingScrollReset = true;
      renderAll();
      /* 头部导航 / 底部页脚：自动展开图层；其他结构收起 */
      if (typeof window.setLayerPanelOpen === 'function') {
        window.setLayerPanelOpen(id === 'm6' || id === 'm7');
      }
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
    bindCanvasHover();
    renderAll();
    /* 进入即恢复上次结构；若为头部导航，自动展开图层 */
    if (typeof window.setLayerPanelOpen === 'function') {
      window.setLayerPanelOpen(state.structure === 'm6' || state.structure === 'm7');
    }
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

  /* 全局提示：fixed 定位，避免被弹窗/滚动容器裁切 */
  (function () {
    var tip = document.createElement('div');
    tip.className = 'ed-tip';
    document.body.appendChild(tip);
    function show(el) {
      var text = el.getAttribute('data-tip');
      if (!text) return;
      tip.textContent = text;
      tip.style.display = 'block';
      var r = el.getBoundingClientRect();
      var tw = tip.offsetWidth, th = tip.offsetHeight;
      var left = r.left;
      if (left + tw > window.innerWidth - 8) left = window.innerWidth - tw - 8;
      if (left < 8) left = 8;
      var top = r.bottom + 8;
      if (top + th > window.innerHeight - 8) top = r.top - th - 8;
      if (top < 8) top = 8;
      tip.style.left = left + 'px';
      tip.style.top = top + 'px';
    }
    function hide() { tip.style.display = 'none'; }
    document.addEventListener('mouseover', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('[data-tip]') : null;
      if (el) show(el);
    });
    document.addEventListener('mouseout', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('[data-tip]') : null;
      if (el) hide();
    });
    window.addEventListener('scroll', hide, true);
  })();

  boot();
})();
