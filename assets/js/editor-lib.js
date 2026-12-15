/* =========================================================
   editor-lib.js — 组件库侧栏 + 分类模块列表
   图2：默认只展开分类；点击分类后展开模块列表（图3）
   ========================================================= */
(function () {
  'use strict';

  var icon = window.icon;

  var lib = document.getElementById('componentLib');
  var libBtn = document.getElementById('libBtn');
  var libCats = document.getElementById('libCats');
  var libEmpty = document.getElementById('libEmpty');
  var libGroupBtn = document.getElementById('libGroupBtn');
  var searchBtn = document.getElementById('libSearchBtn');
  var searchInput = document.getElementById('libSearchInput');

  var mod = document.getElementById('moduleList');
  var modCards = document.getElementById('modCards');
  var modTitle = document.getElementById('modSecTitle');
  var modSecBtn = document.getElementById('modSecBtn');
  var fTag = document.getElementById('mfilterTag');
  var fTheme = document.getElementById('mfilterTheme');
  var fSort = document.getElementById('mfilterSort');

  var DEFAULT_CATS = [
    { id: 'system', name: '系统模块', icon: 'monitor', type: 'nav', pages: ['*'] },
    { id: 'nav', name: '导航模块', icon: 'compass', type: 'nav', pages: ['*'] },
    { id: 'crumbs', name: '面包屑', icon: 'breadcrumb', type: 'crumbs', pages: ['*'] },
    { id: 'catalog', name: '产品目录', icon: 'catalog', type: 'grid', pages: ['product', 'oem', 'resource'] },
    { id: 'manual', name: '技术手册', icon: 'manual', type: 'list', pages: ['product', 'oem', 'pdetail', 'ddetail', 'resource'] },
    { id: 'service', name: '售后服务', icon: 'service', type: 'list', pages: ['oem', 'case', 'faq', 'resource'] },
    { id: 'title', name: '标题与描述', icon: 'basket', type: 'hero', pages: ['*'] },
    { id: 'pain', name: '背景与痛点', icon: 'pen', type: 'hero', pages: ['solution'] },
    { id: 'need', name: '客户需求', icon: 'users', type: 'list', pages: ['solution', 'case', 'faq'] },
    { id: 'banner', name: 'banner轮播', icon: 'carousel', type: 'hero', pages: ['home', 'vdetail'] },
    { id: 'products', name: '推荐产品/产品列表', icon: 'list', type: 'grid', pages: ['home', 'product', 'case', 'pdetail', 'resource'] },
    { id: 'advantage', name: '核心优势', icon: 'help', type: 'grid', pages: ['home', 'about', 'product', 'case', 'franchise'] },
    { id: 'custom', name: '定制服务', icon: 'custom', type: 'list', pages: ['home', 'about', 'product', 'solution', 'oem', 'pdetail', 'case', 'resource'] },
    { id: 'solution', name: '解决方案', icon: 'solutions', type: 'list', pages: ['solution'] },
    { id: 'about', name: '公司简介', icon: 'archive', type: 'hero', pages: ['about', 'oem', 'case'] },
    { id: 'mission', name: '愿景与使命', icon: 'flag', type: 'hero', pages: ['about'] },
    { id: 'strength', name: '企业优势', icon: 'handshake', type: 'grid', pages: ['home', 'about', 'franchise'] },
    { id: 'history', name: '发展历程', icon: 'sliders', type: 'list', pages: ['home', 'about'] },
    { id: 'factory', name: '工厂车间', icon: 'factory', type: 'grid', pages: ['about', 'oem', 'case'] },
    { id: 'quality', name: '质量控制', icon: 'shield', type: 'list', pages: ['about', 'oem', 'product', 'pdetail'] },
    { id: 'office', name: '办公环境', icon: 'office', type: 'grid', pages: ['about', 'oem', 'case'] },
    { id: 'team', name: '团队介绍', icon: 'team', type: 'grid', pages: ['about', 'oem', 'case'] },
    { id: 'partners', name: '合作客户', icon: 'partners', type: 'grid', pages: ['about', 'oem', 'case'] },
    { id: 'award', name: '证书资质', icon: 'award', type: 'grid', pages: ['about', 'oem', 'case'] },
    { id: 'culture', name: '企业文化', icon: 'culture', type: 'hero', pages: ['about'] },
    { id: 'franchise', name: '加盟优势', icon: 'franchise', type: 'grid', pages: ['home', 'about', 'franchise'] },
    { id: 'fpolicy', name: '加盟政策', icon: 'policy', type: 'list', pages: ['home', 'about', 'franchise'] },
    { id: 'channel', name: '渠道支持', icon: 'channel', type: 'list', pages: ['home', 'about', 'franchise'] },
    { id: 'fflow', name: '加盟流程', icon: 'flow', type: 'list', pages: ['home', 'about', 'franchise'] },
    { id: 'contact', name: '联系方式', icon: 'phone', type: 'list', pages: ['home', 'about', 'product', 'solution', 'oem', 'case', 'news', 'faq', 'contact'] },
    { id: 'address', name: '联系地址', icon: 'pin', type: 'list', pages: ['home', 'about', 'product', 'solution', 'oem', 'case', 'news', 'faq', 'contact'] },
    { id: 'promise', name: '服务承诺', icon: 'checkCircle', type: 'list', pages: ['home', 'about', 'product', 'solution', 'oem', 'case', 'contact'] },
    { id: 'capability', name: '定制能力', icon: 'bulb', type: 'grid', pages: ['home', 'about', 'product', 'solution', 'oem', 'pdetail', 'case', 'resource'] },
    { id: 'cprocess', name: '定制流程', icon: 'refresh', type: 'list', pages: ['home', 'about', 'product', 'solution', 'oem', 'pdetail', 'case', 'resource'] },
    { id: 'ours', name: '我们的优势', icon: 'thumbsUp', type: 'list', pages: ['home', 'about', 'product', 'case', 'franchise'] },
    { id: 'nda', name: '保密协议(NDA)', icon: 'lock', type: 'hero', pages: ['home', 'about', 'product', 'solution', 'oem', 'pdetail', 'case', 'resource'] },
    { id: 'cshow', name: '定制案例展示', icon: 'caseShow', type: 'grid', pages: ['home', 'about', 'product', 'solution', 'oem', 'pdetail', 'case', 'resource'] },
    { id: 'overview', name: '产品概览', icon: 'eye', type: 'grid', pages: ['product', 'pdetail'] },
    { id: 'specs', name: '规格参数', icon: 'specs', type: 'list', pages: ['product', 'pdetail'] },
    { id: 'feature', name: '产品特性', icon: 'sparkle', type: 'list', pages: ['product', 'pdetail'] },
    { id: 'pbenefit', name: '产品优势', icon: 'benefit', type: 'list', pages: ['product', 'pdetail'] },
    { id: 'scene', name: '应用场景', icon: 'scene', type: 'grid', pages: ['product', 'pdetail', 'solution', 'case'] },
    { id: 'pdetailx', name: '详细介绍', icon: 'detail', type: 'hero', pages: ['product', 'pdetail', 'adetail', 'vdetail'] },
    { id: 'pdownload', name: '资料下载', icon: 'download', type: 'list', pages: ['product', 'pdetail', 'ddetail', 'resource'] },
    { id: 'faq', name: '常见问题', icon: 'faq', type: 'list', pages: ['product', 'oem', 'faq', 'resource'] },
    { id: 'recommend', name: '相关推荐', icon: 'recommend', type: 'grid', pages: ['pdetail', 'adetail', 'vdetail', 'ddetail', 'resource'] },
    { id: 'presult', name: '实施成果', icon: 'result', type: 'grid', pages: ['solution', 'case'] },
    { id: 'gallery', name: '图片展示', icon: 'image', type: 'grid', pages: ['home', 'about', 'product', 'oem', 'case', 'pdetail', 'resource'] },
    { id: 'rating', name: '客户评价', icon: 'rating', type: 'list', pages: ['product', 'case', 'pdetail'] },
    { id: 'proposal', name: '方案介绍', icon: 'proposal', type: 'hero', pages: ['solution'] },
    { id: 'success', name: '成功案例', icon: 'success', type: 'grid', pages: ['case', 'solution'] },
    { id: 'brand', name: '品牌招商', icon: 'brand', type: 'hero', pages: ['home', 'about', 'franchise'] },
    { id: 'news', name: '新闻动态', icon: 'news', type: 'list', pages: ['news', 'home', 'resource'] },
    { id: 'form', name: '询盘表单', icon: 'form', type: 'form', pages: ['home', 'product', 'solution', 'oem', 'pdetail', 'contact'] },
    { id: 'footer', name: '页脚模块', icon: 'footer', type: 'nav', pages: ['*'] },
    { id: 'copyright', name: '版权模块', icon: 'copyright', type: 'nav', pages: ['*'] },
    { id: 'intro', name: '引导语', icon: 'intro', type: 'hero', pages: ['*'] }
  ];

  /* 分类数据持久化：设计师可自行维护，写入 localStorage（原型里模拟后端数据库） */
  var CATS_KEY = 'module-editor-cats-v1';
  function normalizeCat(c) {
    return {
      id: String(c.id || ('cat' + Math.random().toString(36).slice(2, 8))),
      name: String(c.name || '未命名'),
      icon: typeof c.icon === 'string' && c.icon ? c.icon : 'grid',
      type: typeof c.type === 'string' && c.type ? c.type : 'grid',
      pages: Array.isArray(c.pages) && c.pages.length ? c.pages : ['*']
    };
  }
  function loadCats() {
    try {
      var raw = localStorage.getItem(CATS_KEY);
      if (!raw) return null;
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr) || !arr.length) return null;
      return arr.map(normalizeCat);
    } catch (e) { return null; }
  }
  function saveCats() {
    try { localStorage.setItem(CATS_KEY, JSON.stringify(CATS)); } catch (e) {}
  }
  var CATS = loadCats() || DEFAULT_CATS.map(normalizeCat);

  var PAGES = [
    { id: 'all', name: '全部' },
    { id: 'home', name: '首页' },
    { id: 'about', name: '关于我们' },
    { id: 'contact', name: '联系我们' },
    { id: 'franchise', name: '招商加盟' },
    { id: 'resource', name: '资源中心' },
    { id: 'oem', name: 'OEM/ODM' },
    { id: 'solution', name: '解决方案' },
    { id: 'case', name: '成功案例' },
    { id: 'product', name: '产品中心' },
    { id: 'news', name: '新闻动态' },
    { id: 'pdetail', name: '产品详情' },
    { id: 'adetail', name: '文章详情' },
    { id: 'vdetail', name: '视频详情' },
    { id: 'ddetail', name: '下载详情' },
    { id: 'faq', name: 'FAQ详情' }
  ];

  var THEMES = [
    { id: 'light', name: '浅色' },
    { id: 'cream', name: '米色' },
    { id: 'dark', name: '深色' }
  ];

  var TYPE_TAG = { nav: '导航', hero: '内容', grid: '展示', list: '内容', crumbs: '导航', form: '转化' };

  var active = null;
  var filter = { tag: '', theme: '', sort: 'default' };
  var page = 'all';

  function toast(msg) {
    if (window.ED && typeof ED.toast === 'function') ED.toast(msg);
  }

  function themeName(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i].name;
    return id;
  }

  /* ---------------- 侧栏 ---------------- */
  function buildCats() {
    libCats.innerHTML = CATS.map(function (c) {
      return '<button class="ed-lib__row ed-lib__cat" data-cat="' + c.id + '" data-tag="' + TYPE_TAG[c.type] + '" data-pages="' + c.pages.join(',') + '">' +
        '<span class="ed-lib__ic">' + icon(c.icon) + '</span>' +
        '<span>' + c.name + '</span>' +
      '</button>';
    }).join('');
    applyFilters();
  }

  function buildPages() {
    var row = document.getElementById('libPageRow');
    if (!row) return;
    row.innerHTML =
      PAGES.map(function (p) {
        return '<button class="ed-pagechip' + (p.id === page ? ' is-on' : '') + '" role="tab" ' +
          'aria-selected="' + (p.id === page ? 'true' : 'false') + '" data-page="' + p.id + '">' + p.name + '</button>';
      }).join('') +
      '<button class="ed-pagechip ed-pagechip--more" id="libExpandBtn" title="展开全部页面类型" aria-expanded="false">' +
        '<span>展开全部</span>' + icon('chevron') +
      '</button>';

    row.addEventListener('click', function (e) {
      var chip = e.target.closest('.ed-pagechip[data-page]');
      if (chip) { selectPage(chip.dataset.page); return; }
      if (e.target.closest('#libExpandBtn')) toggleExpand();
    });

    fitPageChips();
    window.addEventListener('resize', function () { fitPageChips(); });
    if (window.ResizeObserver) {
      new ResizeObserver(function () { fitPageChips(); }).observe(document.getElementById('libPageRow'));
    }
    /* 字体/布局稳定后再校正一次 */
    setTimeout(fitPageChips, 120);
  }

  /* 展开全部 / 收起 */
  function toggleExpand() {
    var pages = document.getElementById('libPages');
    var btn = document.getElementById('libExpandBtn');
    var open = !pages.classList.contains('is-open');
    pages.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.title = open ? '收起页面类型' : '展开全部页面类型';
    var label = btn.querySelector('span');
    if (label) label.textContent = open ? '收起' : '展开全部';
    fitPageChips();
  }

  function selectPage(id) {
    page = id;
    document.querySelectorAll('#libPageRow .ed-pagechip[data-page]').forEach(function (c) {
      c.classList.toggle('is-on', c.dataset.page === id);
      c.setAttribute('aria-selected', c.dataset.page === id ? 'true' : 'false');
    });
    applyFilters();
  }

  function isPageVisible(id) {
    var chip = document.querySelector('#libPageRow .ed-pagechip[data-page="' + id + '"]');
    return !!(chip && !chip.classList.contains('is-hidden'));
  }

  /* 一行尽量铺满页面类型，放不下才出现「展开全部」 */
  function fitPageChips() {
    var row = document.getElementById('libPageRow');
    if (!row) return;
    var pages = document.getElementById('libPages');
    var btn = document.getElementById('libExpandBtn');
    var chips = [].slice.call(row.querySelectorAll('.ed-pagechip[data-page]'));

    chips.forEach(function (c) { c.classList.remove('is-hidden'); });

    /* 展开态：全部直接换行显示，按钮常驻 */
    if (pages.classList.contains('is-open')) {
      if (btn) btn.hidden = false;
      return;
    }

    if (btn) btn.hidden = true;
    var avail = row.clientWidth - 24; /* 左右 padding 12 + 12 */
    var total = chips.reduce(function (sum, c) { return sum + c.offsetWidth + 2; }, 0);
    if (total <= avail) return;

    /* 放不下：出现「展开全部」，再按剩余宽度铺 */
    if (btn) btn.hidden = false;
    var avail2 = avail - ((btn ? btn.offsetWidth : 0) + 4);
    var used = 0;
    chips.forEach(function (c) {
      var w = c.offsetWidth + 2;
      if (used + w > avail2) c.classList.add('is-hidden');
      else used += w;
    });
    /* 至少保留第一个（全部） */
    if (chips[0] && chips[0].classList.contains('is-hidden')) chips[0].classList.remove('is-hidden');
  }

  /* 页面 + 标签 双重过滤分类 */
  function applyFilters() {
    var q = searchInput.value.trim().toLowerCase();
    var any = false;
    libCats.querySelectorAll('.ed-lib__cat').forEach(function (row) {
      var pages = (row.dataset.pages || '').split(',');
      var pageOk = page === 'all' || pages.indexOf('*') !== -1 || pages.indexOf(page) !== -1;
      var tagOk = !filter.tag || row.dataset.tag === filter.tag;
      var textOk = !q || row.textContent.toLowerCase().indexOf(q) !== -1;
      var hit = pageOk && tagOk && textOk;
      row.hidden = !hit;
      if (hit) any = true;
    });
    libEmpty.hidden = any;

    /* 当前选中的分类被过滤掉时：自动选中第一个可见分类，保持模块栏展开 */
    if (active && active.catId) {
      var cur = libCats.querySelector('.ed-lib__cat[data-cat="' + active.catId + '"]');
      if (cur && cur.hidden) {
        var first = libCats.querySelector('.ed-lib__cat:not([hidden])');
        if (first) {
          var cat = null;
          for (var i = 0; i < CATS.length; i++) if (CATS[i].id === first.dataset.cat) cat = CATS[i];
          if (cat) selectItem({ type: cat.type, name: cat.name, catId: cat.id, listTitle: '模块组件' }, first);
        } else {
          closeMod();
        }
      }
    }
  }

  function clearActive() {
    lib.querySelectorAll('.ed-lib__row.is-on').forEach(function (r) { r.classList.remove('is-on'); });
    active = null;
  }

  function closeMod() {
    mod.hidden = true;
    mod.setAttribute('aria-hidden', 'true');
    lib.classList.remove('is-expanded');
    requestAnimationFrame(function () { fitPageChips(); });
    setTimeout(fitPageChips, 220);
  }

  function resetFilters() {
    page = 'all';
    filter.tag = '';
    document.querySelectorAll('#libPageRow .ed-pagechip[data-page]').forEach(function (c) {
      c.classList.toggle('is-on', c.dataset.page === 'all');
      c.setAttribute('aria-selected', c.dataset.page === 'all' ? 'true' : 'false');
    });
    if (searchInput.value || lib.classList.contains('is-searching')) {
      searchInput.value = '';
      lib.classList.remove('is-searching');
    }
    /* 重置时收起「展开全部」 */
    var pages = document.getElementById('libPages');
    var btn = document.getElementById('libExpandBtn');
    if (pages) pages.classList.remove('is-open');
    if (btn) {
      btn.setAttribute('aria-expanded', 'false');
      btn.title = '展开全部页面类型';
      var label = btn.querySelector('span');
      if (label) label.textContent = '展开全部';
    }
    lib.classList.remove('is-collapsed');
  }

  /* 打开组件库：直接选中第一个分类（系统模块）并展开模块列表 */
  function setLibOpen(open) {
    lib.hidden = !open;
    libBtn.classList.toggle('is-on', open);
    libBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      resetFilters();
      applyFilters();
      var first = libCats.querySelector('.ed-lib__cat:not([hidden])');
      if (first) {
        var cat = null;
        for (var i = 0; i < CATS.length; i++) if (CATS[i].id === first.dataset.cat) cat = CATS[i];
        if (cat) selectItem({ type: cat.type, name: cat.name, catId: cat.id, listTitle: '模块组件' }, first);
        return;
      }
    }
    closeMod();
  }

  function selectItem(item, row) {
    lib.querySelectorAll('.ed-lib__row.is-on').forEach(function (r) { r.classList.remove('is-on'); });
    row.classList.add('is-on');
    active = item;
    modTitle.textContent = item.listTitle;
    mod.classList.remove('is-collapsed');
    renderCards();
    mod.hidden = false;
    mod.setAttribute('aria-hidden', 'false');
    lib.classList.add('is-expanded');
    /* 面板变宽后重新铺满页面 chips（等过渡结束） */
    requestAnimationFrame(function () { fitPageChips(); });
    setTimeout(fitPageChips, 220);
  }

  libCats.addEventListener('click', function (e) {
    var row = e.target.closest('[data-cat]');
    if (!row) return;
    var cat = null;
    for (var i = 0; i < CATS.length; i++) if (CATS[i].id === row.dataset.cat) cat = CATS[i];
    if (!cat) return;
    selectItem({ type: cat.type, name: cat.name, catId: cat.id, listTitle: '模块组件' }, row);
  });

  lib.querySelectorAll('[data-lib-view]').forEach(function (row) {
    row.addEventListener('click', function () {
      var label = row.dataset.label;
      selectItem({ view: row.dataset.libView, name: label, listTitle: label }, row);
    });
  });

  libBtn.addEventListener('click', function () {
    setLibOpen(lib.hidden);
  });

  libGroupBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    lib.classList.toggle('is-collapsed');
    libGroupBtn.title = lib.classList.contains('is-collapsed') ? '展开模块组件' : '收起模块组件';
  });

  searchBtn.addEventListener('click', function () {
    if (!lib.classList.contains('is-searching')) {
      lib.classList.add('is-searching');
      searchInput.focus();
    } else {
      lib.classList.remove('is-searching');
      searchInput.value = '';
      filterCats();
    }
  });

  searchInput.addEventListener('input', function () {
    filterCats(searchInput.value);
  });

  function filterCats() {
    applyFilters();
  }

  /* ---------------- 卡片 ---------------- */
  function cardSpecs() {
    if (!active) return [];
    if (active.view === 'fav') {
      return [
        { type: 'nav', theme: 'light' },
        { type: 'hero', theme: 'cream' },
        { type: 'grid', theme: 'dark' }
      ];
    }
    if (active.view === 'pub') {
      return [
        { type: 'nav', theme: 'cream' },
        { type: 'list', theme: 'light' },
        { type: 'hero', theme: 'dark' }
      ];
    }
    return THEMES.map(function (t) { return { type: active.type, theme: t.id }; });
  }

  function renderCards() {
    if (!active) { modCards.innerHTML = ''; return; }
    var specs = cardSpecs().filter(function (c) {
      if (filter.theme && c.theme !== filter.theme) return false;
      if (filter.tag && TYPE_TAG[c.type] !== filter.tag) return false;
      return true;
    });
    if (filter.sort === 'new') specs = specs.slice().reverse();
    else if (filter.sort === 'hot') specs = specs.slice(1).concat(specs.slice(0, 1));

    if (!specs.length) {
      modCards.innerHTML = '<p class="ed-modlist__empty">该筛选下暂无模板</p>';
      return;
    }

    modCards.innerHTML = specs.map(function (c) {
      var name = active.name + ' · ' + themeName(c.theme);
      return '<button type="button" class="ed-tpl is-' + c.theme + '" data-name="' + name + '">' +
        previewHTML(c.type) +
      '</button>';
    }).join('');
  }

  function previewHTML(type) {
    if (type === 'hero') {
      return '<span class="tpl-hero">' +
        '<span class="tpl-eyebrow">TRENDING</span>' +
        '<span class="tpl-title">Your Wardrobe Base</span>' +
        '<span class="tpl-textline"></span>' +
        '<span class="tpl-textline is-short"></span>' +
        '<span class="tpl-pill">Explore</span>' +
      '</span>';
    }
    if (type === 'grid') {
      return '<span class="tpl-grid">' +
        '<span class="tpl-cell"><i></i><b></b><span></span></span>' +
        '<span class="tpl-cell"><i></i><b></b><span></span></span>' +
        '<span class="tpl-cell"><i></i><b></b><span></span></span>' +
      '</span>';
    }
    if (type === 'list') {
      var row = '<span class="tpl-row"><i></i><span class="tpl-lines"><b></b><em></em></span></span>';
      return '<span class="tpl-list">' + row + row + row + '</span>';
    }
    if (type === 'crumbs') {
      return '<span class="tpl-crumbs"><b>Home</b><i>/</i><span>Shop</span><i>/</i><span>Accessories</span></span>';
    }
    if (type === 'form') {
      return '<span class="tpl-form">' +
        '<span class="tpl-field"></span><span class="tpl-field"></span>' +
        '<span class="tpl-pill">Submit</span>' +
      '</span>';
    }
    return '<span class="tpl-nav">' +
      '<span class="tpl-brand"><i class="tpl-logo"></i>NOLA</span>' +
      '<span class="tpl-navrow">' +
        '<span class="tpl-links"><b>Home</b><span>About</span><span>Video</span><span>More</span></span>' +
        '<span class="tpl-pill">Sign Up</span>' +
      '</span>' +
    '</span>';
  }

  modCards.addEventListener('click', function (e) {
    var card = e.target.closest('.ed-tpl');
    if (!card) return;
    modCards.querySelectorAll('.ed-tpl.is-sel').forEach(function (c) { c.classList.remove('is-sel'); });
    card.classList.add('is-sel');
    toast('已选择「' + card.dataset.name + '」模板（演示）');
  });

  [fTag, fTheme, fSort].forEach(function (sel) {
    sel.addEventListener('change', function () {
      filter.tag = fTag.value;
      filter.theme = fTheme.value;
      filter.sort = fSort.value;
      if (active) renderCards();
      cardSelHighlightReset();
    });
  });

  function cardSelHighlightReset() {
    modCards.querySelectorAll('.ed-tpl.is-sel').forEach(function (c) { c.classList.remove('is-sel'); });
  }

  modSecBtn.addEventListener('click', function () {
    mod.classList.toggle('is-collapsed');
  });

  /* ---------------- 添加模块弹窗 ---------------- */
  var addModal = document.getElementById('addModModal');
  var addPages = document.getElementById('addModPages');
  var addCats = document.getElementById('addModCats');
  var addMain = document.getElementById('addModMain');
  var addSearch = document.getElementById('addModSearch');
  var addCount = document.getElementById('addModCount');
  var addState = { page: 'all', cat: null, q: '', tab: 'lib', tag: '', theme: '', open: false };
  var addTagSel = document.getElementById('addModTag');
  var addThemeSel = document.getElementById('addModTheme');

  function addCatList() {
    var q = addState.q.trim().toLowerCase();
    return CATS.filter(function (c) {
      var pages = c.pages || [];
      var pageOk = addState.page === 'all' || pages.indexOf('*') !== -1 || pages.indexOf(addState.page) !== -1;
      var textOk = !q || c.name.toLowerCase().indexOf(q) !== -1;
      var tagOk = !addState.tag || TYPE_TAG[c.type] === addState.tag;
      return pageOk && textOk && tagOk;
    });
  }

  function renderAddCats() {
    var list = addCatList();
    addCats.innerHTML =
      '<div class="ed-lib__group"><span>模块组件</span></div>' +
      list.map(function (c) {
        return '<button class="ed-lib__row ed-lib__cat' + (addState.cat === c.id ? ' is-on' : '') + '" data-add-cat="' + c.id + '">' +
          '<span class="ed-lib__ic">' + icon(c.icon) + '</span>' +
          '<span>' + c.name + '</span>' +
        '</button>';
      }).join('') +
      (list.length ? '' : '<p class="ed-lib__empty">没有匹配的组件分类</p>');
    if (addCount) addCount.textContent = String(list.length || 12);
  }

  function renderAddPages() {
    addPages.innerHTML =
      PAGES.map(function (p) {
        return '<button class="ed-pagechip' + (p.id === addState.page ? ' is-on' : '') + '" data-add-page="' + p.id + '">' + p.name + '</button>';
      }).join('') +
      '<button class="ed-pagechip ed-pagechip--more" id="addModMoreBtn" hidden aria-expanded="false">' +
        '<span>展开全部</span>' + icon('chevron') +
      '</button>';
  }

  /* 一行尽量铺满页面类型，放不下才出现「展开全部」，点击后换行显示全部 */
  function fitAddPages() {
    var btn = document.getElementById('addModMoreBtn');
    var chips = [].slice.call(addPages.querySelectorAll('[data-add-page]'));
    chips.forEach(function (c) { c.classList.remove('is-hidden'); });
    addPages.classList.remove('is-open');
    if (btn) {
      btn.hidden = true;
      btn.querySelector('span').textContent = '展开全部';
      btn.setAttribute('aria-expanded', 'false');
    }
    var avail = addPages.clientWidth - 32;
    if (avail <= 0) return;
    var total = chips.reduce(function (sum, c) { return sum + c.offsetWidth + 4; }, 0);
    if (total <= avail) return;

    if (btn) btn.hidden = false;
    var avail2 = avail - ((btn ? btn.offsetWidth : 0) + 4);
    var used = 0;
    chips.forEach(function (c) {
      var w = c.offsetWidth + 4;
      if (used + w > avail2) c.classList.add('is-hidden');
      else used += w;
    });
    if (chips[0]) chips[0].classList.remove('is-hidden');
  }

  function toggleAddPages() {
    var btn = document.getElementById('addModMoreBtn');
    var open = !addPages.classList.contains('is-open');
    addPages.classList.toggle('is-open', open);
    addPages.querySelectorAll('[data-add-page]').forEach(function (c) {
      c.classList.toggle('is-hidden', !open && c.classList.contains('is-hidden'));
      if (open) c.classList.remove('is-hidden');
    });
    if (btn) {
      btn.querySelector('span').textContent = open ? '收起' : '展开全部';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.hidden = false;
    }
    if (!open) fitAddPages();
  }

  function renderAddMain() {
    if (!addState.cat) {
      addMain.innerHTML = '<p class="ed-addmod__empty">Analyze, optimize, and grow your<br>business with our LIFISHER analytics.</p>';
      return;
    }
    var cat = null;
    for (var i = 0; i < CATS.length; i++) if (CATS[i].id === addState.cat) cat = CATS[i];
    if (!cat) { addMain.innerHTML = ''; return; }
    var specs = THEMES.filter(function (t) {
      return !addState.theme || t.id === addState.theme;
    }).map(function (t) { return { type: cat.type, theme: t.id }; });
    if (!specs.length) {
      addMain.innerHTML = '<p class="ed-addmod__empty">该筛选下暂无模板</p>';
      return;
    }
    addMain.innerHTML =
      '<p class="ed-addmod__hint">' + cat.name + ' · 选择模板添加到当前页面</p>' +
      '<div class="ed-addmod__cards">' +
        specs.map(function (c) {
          return '<button type="button" class="ed-tpl is-' + c.theme + '" data-add-name="' + cat.name + ' · ' + themeName(c.theme) + '">' +
            previewHTML(c.type) +
          '</button>';
        }).join('') +
      '</div>';
  }

  function syncAddTabs() {
    document.querySelectorAll('[data-addmod-tab]').forEach(function (b) {
      b.classList.toggle('is-on', b.dataset.addmodTab === addState.tab);
    });
  }

  function openAddModal() {
    addState.page = 'all';
    addState.cat = null;
    addState.q = '';
    addState.tab = 'lib';
    addState.tag = '';
    addState.theme = '';
    if (addSearch) addSearch.value = '';
    if (addTagSel) addTagSel.value = '';
    if (addThemeSel) addThemeSel.value = '';
    addPages.classList.remove('is-open');
    renderAddPages();
    renderAddCats();
    renderAddMain();
    syncAddTabs();
    addModal.classList.add('is-on');
    addModal.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(fitAddPages);
    setTimeout(fitAddPages, 120);
    setTimeout(function () { if (addSearch) addSearch.focus(); }, 80);
  }

  function closeAddModal() {
    addModal.classList.remove('is-on');
    addModal.setAttribute('aria-hidden', 'true');
  }

  if (addModal) {
    document.getElementById('addModuleBtn').addEventListener('click', openAddModal);
    addModal.querySelector('[data-addmod-close]').addEventListener('click', closeAddModal);

    addModal.addEventListener('click', function (e) {
      var page = e.target.closest('[data-add-page]');
      if (page) {
        addState.page = page.dataset.addPage;
        addPages.querySelectorAll('[data-add-page]').forEach(function (c) {
          c.classList.toggle('is-on', c === page);
        });
        addState.cat = null;
        renderAddCats();
        renderAddMain();
        return;
      }
      if (e.target.closest('#addModMoreBtn')) {
        toggleAddPages();
        return;
      }
      var cat = e.target.closest('[data-add-cat]');
      if (cat) {
        addState.cat = cat.dataset.addCat;
        renderAddCats();
        renderAddMain();
        return;
      }
      var card = e.target.closest('.ed-tpl');
      if (card) {
        addMain.querySelectorAll('.ed-tpl.is-sel').forEach(function (c) { c.classList.remove('is-sel'); });
        card.classList.add('is-sel');
        toast('已添加「' + card.dataset.addName + '」模块（演示）');
        setTimeout(closeAddModal, 420);
        return;
      }
      var tab = e.target.closest('[data-addmod-tab]');
      if (tab) {
        addState.tab = tab.dataset.addmodTab;
        syncAddTabs();
        if (addState.tab === 'fav') toast('我的收藏（演示占位）');
        return;
      }
    });

    if (addSearch) {
      addSearch.addEventListener('input', function () {
        addState.q = addSearch.value;
        renderAddCats();
      });
    }
    if (addTagSel) {
      addTagSel.addEventListener('change', function () {
        addState.tag = addTagSel.value;
        addState.cat = null;
        renderAddCats();
        renderAddMain();
      });
    }
    if (addThemeSel) {
      addThemeSel.addEventListener('change', function () {
        addState.theme = addThemeSel.value;
        renderAddMain();
      });
    }
    var addSecBtn = document.getElementById('addModSecBtn');
    if (addSecBtn) {
      addSecBtn.addEventListener('click', function () {
        addMain.parentNode.classList.toggle('is-collapsed');
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && addModal.classList.contains('is-on')) closeAddModal();
    });
  }

  /* 点击组件库外部关闭 */
  document.addEventListener('mousedown', function (e) {
    if (lib.hidden) return;
    if (e.target.closest('#componentLib') || e.target.closest('#libBtn')) return;
    if (e.target.closest('.ed-addmod') || e.target.closest('.ed-modal') || e.target.closest('.ed-sitepop')) return;
    setLibOpen(false);
  });

  document.querySelectorAll('[data-tool]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      toast('「' + btn.dataset.tool + '」为演示占位功能');
    });
  });

  /* ---------------- 管理模块内容分类 ---------------- */
  var catModal = document.getElementById('catManageModal');
  var catList = document.getElementById('catManageList');
  var catCount = document.getElementById('catManageCount');
  var catAddBtn = document.getElementById('catAddBtn');
  var catResetBtn = document.getElementById('catResetBtn');
  var catDrag = { idx: null };

  var TYPE_OPTIONS = [
    { v: 'nav', l: '导航' },
    { v: 'hero', l: '内容' },
    { v: 'grid', l: '展示' },
    { v: 'list', l: '列表' },
    { v: 'crumbs', l: '面包屑' },
    { v: 'form', l: '表单' }
  ];

  function esc(v) {
    return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function pageChipsMarkup(cat) {
    var pages = cat.pages || [];
    var isAll = pages.indexOf('*') !== -1;
    var chips = PAGES.map(function (p) {
      if (p.id === 'all') return '';
      var on = !isAll && pages.indexOf(p.id) !== -1;
      return '<button type="button" class="ed-pagechip' + (on ? ' is-on' : '') + '" data-cat-page="' + p.id + '">' + p.name + '</button>';
    }).join('');
    return '<button type="button" class="ed-pagechip' + (isAll ? ' is-on' : '') + '" data-cat-page="*">全部</button>' + chips;
  }

  function catRowMarkup(cat, index) {
    var typeOptions = TYPE_OPTIONS.map(function (o) {
      return '<option value="' + o.v + '"' + (cat.type === o.v ? ' selected' : '') + '>' + o.l + '</option>';
    }).join('');
    return '<div class="cm-row" draggable="true" data-cat-idx="' + index + '">' +
      '<span class="cm-grip" title="拖动排序">' + icon('menu') + '</span>' +
      '<span class="cm-ic">' + icon(cat.icon) + '</span>' +
      '<div class="cm-main">' +
        '<div class="cm-line">' +
          '<input class="finput cm-name" type="text" value="' + esc(cat.name) + '" data-cat-field="name" placeholder="分类名称">' +
          '<select class="cm-type" data-cat-field="type" title="分类类型">' + typeOptions + '</select>' +
          '<span class="cm-move">' +
            '<button type="button" class="cm-btn" data-cat-act="up" title="上移" ' + (index === 0 ? 'disabled' : '') + '>' + icon('chevron') + '</button>' +
            '<button type="button" class="cm-btn" data-cat-act="down" title="下移" ' + (index === CATS.length - 1 ? 'disabled' : '') + '>' + icon('chevron') + '</button>' +
          '</span>' +
          '<button type="button" class="cm-btn cm-btn--danger" data-cat-act="del" title="删除">' + icon('trash') + '</button>' +
        '</div>' +
        '<div class="cm-pages"><span class="cm-pages__label">应用页面</span>' + pageChipsMarkup(cat) + '</div>' +
      '</div>' +
    '</div>';
  }

  function renderCatList() {
    catList.innerHTML = CATS.map(catRowMarkup).join('');
    if (catCount) catCount.textContent = '共 ' + CATS.length + ' 个分类';
  }

  function toggleCatPage(cat, pageId) {
    var pages = cat.pages || (cat.pages = []);
    if (pageId === '*') {
      cat.pages = ['*'];
      return;
    }
    var star = pages.indexOf('*');
    if (star !== -1) pages.splice(star, 1);
    var pos = pages.indexOf(pageId);
    if (pos !== -1) pages.splice(pos, 1);
    else pages.push(pageId);
    if (!pages.length) cat.pages = ['*'];
  }

  function refreshLibrary() {
    buildCats();
    if (addModal && addModal.classList.contains('is-on')) {
      renderAddCats();
      renderAddMain();
    }
    if (active && active.catId) {
      var cat = null;
      for (var i = 0; i < CATS.length; i++) if (CATS[i].id === active.catId) cat = CATS[i];
      if (!cat) {
        var first = libCats.querySelector('.ed-lib__cat:not([hidden])');
        if (first) {
          var c2 = null;
          for (var j = 0; j < CATS.length; j++) if (CATS[j].id === first.dataset.cat) c2 = CATS[j];
          if (c2) selectItem({ type: c2.type, name: c2.name, catId: c2.id, listTitle: '模块组件' }, first);
          else closeMod();
        } else {
          closeMod();
        }
      } else {
        active.name = cat.name;
        active.type = cat.type;
        modTitle.textContent = '模块组件';
        renderCards();
      }
    }
  }

  function openCatModal() {
    renderCatList();
    catModal.classList.add('is-on');
    catModal.setAttribute('aria-hidden', 'false');
  }

  function closeCatModal() {
    catModal.classList.remove('is-on');
    catModal.setAttribute('aria-hidden', 'true');
    refreshLibrary();
  }

  document.getElementById('manageCatsBtn').addEventListener('click', openCatModal);
  document.querySelectorAll('[data-catmanage-close]').forEach(function (btn) {
    btn.addEventListener('click', closeCatModal);
  });

  catAddBtn.addEventListener('click', function () {
    var id = 'cat' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
    CATS.push({ id: id, name: '新分类', icon: 'grid', type: 'grid', pages: ['*'] });
    saveCats();
    renderCatList();
    var rows = catList.querySelectorAll('.cm-row');
    var last = rows[rows.length - 1];
    if (last) {
      var input = last.querySelector('.cm-name');
      if (input) { input.focus(); input.select(); }
      last.scrollIntoView({ block: 'nearest' });
    }
  });

  catResetBtn.addEventListener('click', function () {
    CATS = DEFAULT_CATS.map(normalizeCat);
    saveCats();
    renderCatList();
    toast('已恢复默认分类');
  });

  catList.addEventListener('click', function (e) {
    var row = e.target.closest('.cm-row');
    if (!row) return;
    var idx = Number(row.dataset.catIdx);
    var cat = CATS[idx];
    if (!cat) return;

    var act = e.target.closest('[data-cat-act]');
    if (act) {
      var a = act.dataset.catAct;
      if (a === 'up' && idx > 0) {
        CATS.splice(idx - 1, 0, CATS.splice(idx, 1)[0]);
        saveCats(); renderCatList();
      } else if (a === 'down' && idx < CATS.length - 1) {
        CATS.splice(idx + 1, 0, CATS.splice(idx, 1)[0]);
        saveCats(); renderCatList();
      } else if (a === 'del') {
        if (CATS.length <= 1) { toast('至少保留一个分类'); return; }
        CATS.splice(idx, 1);
        saveCats(); renderCatList();
      }
      return;
    }

    var chip = e.target.closest('[data-cat-page]');
    if (chip) {
      toggleCatPage(cat, chip.dataset.catPage);
      saveCats();
      var pagesBox = row.querySelector('.cm-pages');
      if (pagesBox) pagesBox.innerHTML = '<span class="cm-pages__label">应用页面</span>' + pageChipsMarkup(cat);
    }
  });

  catList.addEventListener('input', function (e) {
    var field = e.target.dataset && e.target.dataset.catField;
    if (field !== 'name') return;
    var row = e.target.closest('.cm-row');
    if (!row) return;
    var cat = CATS[Number(row.dataset.catIdx)];
    if (!cat) return;
    cat.name = e.target.value;
    saveCats();
  });

  catList.addEventListener('change', function (e) {
    var field = e.target.dataset && e.target.dataset.catField;
    var row = e.target.closest('.cm-row');
    if (!row || !field) return;
    var cat = CATS[Number(row.dataset.catIdx)];
    if (!cat) return;
    if (field === 'name') {
      var v = e.target.value.trim();
      if (!v) { v = '未命名'; e.target.value = v; }
      cat.name = v;
      saveCats();
    } else if (field === 'type') {
      cat.type = e.target.value;
      saveCats();
    }
  });

  /* 拖拽排序 */
  catList.addEventListener('dragstart', function (e) {
    var row = e.target.closest('.cm-row');
    if (!row) return;
    if (e.target.closest('input,select,button,.cm-pages')) { e.preventDefault(); return; }
    catDrag.idx = Number(row.dataset.catIdx);
    row.classList.add('is-dragging');
    try {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(catDrag.idx));
      e.dataTransfer.setDragImage(row, 24, 18);
    } catch (err) {}
  });

  catList.addEventListener('dragover', function (e) {
    var row = e.target.closest('.cm-row');
    if (!row || catDrag.idx == null) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    var over = Number(row.dataset.catIdx);
    catList.querySelectorAll('.cm-row.is-over').forEach(function (r) { r.classList.remove('is-over'); });
    if (over !== catDrag.idx) row.classList.add('is-over');
  });

  catList.addEventListener('drop', function (e) {
    var row = e.target.closest('.cm-row');
    if (!row || catDrag.idx == null) return;
    e.preventDefault();
    var from = catDrag.idx;
    var to = Number(row.dataset.catIdx);
    catDrag.idx = null;
    catList.querySelectorAll('.cm-row').forEach(function (r) { r.classList.remove('is-dragging', 'is-over'); });
    if (from !== to) {
      var moved = CATS.splice(from, 1)[0];
      CATS.splice(to, 0, moved);
      saveCats();
      renderCatList();
    }
  });

  catList.addEventListener('dragend', function () {
    catDrag.idx = null;
    catList.querySelectorAll('.cm-row').forEach(function (r) { r.classList.remove('is-dragging', 'is-over'); });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && catModal.classList.contains('is-on')) closeCatModal();
  });

  /* ---------------- 初始化 ---------------- */
  buildPages();
  buildCats();

  /* 默认收起组件库，点击顶栏「组件库」图标才展开 */
  var desktop = window.matchMedia('(min-width: 1200px)');
  setLibOpen(false);
  if (desktop.addEventListener) {
    desktop.addEventListener('change', function (e) {
      if (!e.matches) setLibOpen(false);
    });
  }
})();

  /* ============ 图层面板（顶栏 layers 图标） ============ */
  var layerBtn = document.getElementById('layerBtn');
  var layerPanel = document.getElementById('layerPanel');
  var layerFold = {};   /* 折叠状态：true = 收起 */

  function layerNameOf(k) {
    return { nav: '顶部导航', func: '功能', msg: '消息' }[k] || k;
  }

  /* 构建 m6 头部导航的图层树（模块 → 组件 → 子元素） */
  function m6LayerTree(st) {
    var h = st.header || {};
    var nav = h.nav || {}, func = h.func || {}, msg = h.msg || {};
    var contact = (func.email || '') + (func.phone ? '+' + func.phone : '');
    var order = (h.order && h.order.length) ? h.order : ['nav', 'func', 'msg'];
    var deleted = h.deleted || {};
    function keep(n) { return !deleted[n.key]; }

    var comps = {
      nav: {
        label: '顶部导航', type: 'comp', key: 'nav',
        children: [{ label: '主菜单', type: 'item', key: 'nav-menu' }]
      },
      func: {
        label: '功能', type: 'comp', key: 'func',
        children: [
          { label: '文本', summary: contact, type: 'text', key: 'func-text' },
          { label: '社媒', type: 'item', key: 'func-social' },
          { label: '购物车', type: 'item', key: 'func-cart' },
          { label: '搜索', type: 'item', key: 'func-search' },
          { label: '组件', type: 'item', key: 'func-widget' },
          { label: '用户', type: 'item', key: 'func-user' }
        ]
      },
      msg: {
        label: '消息-2', type: 'comp', key: 'msg',
        children: [
          { label: '文本', summary: msg.text || '', type: 'text', key: 'msg-text' },
          { label: '文本', summary: (msg.email || '') + (msg.phone ? '+' + msg.phone : ''), type: 'text', key: 'msg-contact' }
        ]
      }
    };

    /* 头部导航：组件与其下所有子元素都只能隐藏，不可删除 */
    var children = order.map(function (k) { return comps[k]; }).filter(Boolean).map(function (c) {
      c.canDelete = false;
      c.children = (c.children || []).filter(keep).map(function (n) {
        n.canDelete = false;
        return n;
      });
      return c;
    }).filter(keep);

    return {
      label: '页头', type: 'group', key: 'header', children: [{
        label: '头部导航', type: 'module', key: 'module',
        children: children
      }]
    };
  }

  /* 构建 m7 底部页脚的图层树（模块 → 单元格 → 文本） */
  function m7LayerTree(st) {
    var h = st.header || {};
    var order = (h.order && h.order.length) ? h.order : ['col1', 'col2', 'col3', 'col4', 'copyright'];
    var deleted = h.deleted || {};
    var names = { col1: '单元格1', col2: '单元格2', col3: '单元格3', col4: '单元格4', copyright: '版权' };
    return {
      label: '页脚', type: 'group', key: 'footer', children: [{
        label: '底部页脚', type: 'module', key: 'module',
        children: order.filter(function (k) { return !deleted[k]; }).map(function (k) {
          return {
            label: names[k] || (/^cell\\d+$/.test(k) ? '单元格' + k.slice(4) : k),
            type: 'comp',
            key: k,
            /* 只有单元格1~4 可删除；版权只能隐藏 */
            canDelete: k !== 'copyright',
            hideOnly: k === 'copyright'
          };
        })
      }]
    };
  }

  var LAYER_ICONS = {
    group: 'layers',
    module: 'navLayout',
    comp: 'cell',
    item: 'plus',
    text: 'text'
  };

  /* 图层行的悬停操作：隐藏（眼睛）/ 删除（垃圾桶，仅可删节点） */
  function actsHTML(node) {
    var h = (ED.state.header) || {};
    var hidden = !!(h.hidden || {})[node.key];
    var acts = '<span class="ed-layer__acts">' +
      '<button type="button" class="ed-layer__act" data-layer-hide="' + node.key + '"' +
        ' title="' + (hidden ? '显示' : '隐藏') + '" aria-label="隐藏">' +
        icon(hidden ? 'eyeOff' : 'eye') +
      '</button>';
    if (node.canDelete) {
      acts += '<button type="button" class="ed-layer__act ed-layer__act--del" data-layer-del="' + node.key + '"' +
        ' title="删除" aria-label="删除">' + icon('trash') + '</button>';
    }
    return acts + '</span>';
  }

  /* 递归渲染图层行 */
  function layerRows(node, depth, selKey, owner) {
    var fold = !!layerFold[node.key];
    var hasKids = node.children && node.children.length;
    /* 只高亮当前选中的那一个节点，避免整组泛蓝 */
    var isOn = node.key === selKey;
    var cls = 'ed-layer__row' + (isOn ? ' is-on' : '') + (depth > 0 ? ' is-child' : '');
    var attrKey = node.type === 'comp' || node.type === 'module' ? node.key : (owner || node.key);
    var hiddenNow = !!(((ED.state.header || {}).hidden) || {})[node.key];
    if (hiddenNow) cls += ' is-hidden';
    var html = '<div class="' + cls + '" data-layer="' + attrKey + '" data-node="' + node.key + '" style="--d:' + depth + '">' +
      '<button type="button" class="ed-layer__fold' + (hasKids ? '' : ' is-empty') + (fold ? ' is-folded' : '') + '"' +
        (hasKids ? ' data-fold="' + node.key + '"' : '') + ' aria-label="展开/收起">' +
        (hasKids ? icon('chevronDown') : '') +
      '</button>' +
      '<span class="ed-layer__ic">' + icon(LAYER_ICONS[node.type] || 'cell') + '</span>' +
      '<span class="ed-layer__label">' + node.label + '</span>' +
      (node.summary ? '<span class="ed-layer__summary">- ' + esc(node.summary) + '</span>' : '') +
      actsHTML(node) +
    '</div>';
    if (hasKids && !fold) {
      html += node.children.map(function (c) {
        return layerRows(c, depth + 1, selKey, node.type === 'comp' || node.type === 'module' ? node.key : owner);
      }).join('');
    }
    return html;
  }

  function esc(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderLayers() {
    var list = document.getElementById('layerList');
    if (!list) return;
    var st = ED.state;
    var active = (st.header && st.header.active) || 'module';
    var selKey = ED.ui.layerSel || active;
    if (st.structure === 'm6' || st.structure === 'm7') {
      var tree = st.structure === 'm7' ? m7LayerTree(st) : m6LayerTree(st);
      list.innerHTML = '<div class="ed-layer__group">' + tree.label + '</div>' +
        tree.children.map(function (n) { return layerRows(n, 0, selKey); }).join('');
    } else {
      var name = (window.EdCanvas && EdCanvas.LABELS[st.structure]) || st.structure || '模块';
      list.innerHTML = '<div class="ed-layer__group">页头</div>' +
        '<div class="ed-layer__row is-on" data-layer="module" style="--d:0">' +
          '<span class="ed-layer__fold is-empty"></span>' +
          '<span class="ed-layer__ic">' + icon('layers') + '</span>' +
          '<span class="ed-layer__label">' + name + '</span>' +
        '</div>';
    }
  }

  /* 供画布点击后同步图层高亮（面板打开时） */
  window.syncLayerPanel = function () {
    if (layerPanel && !layerPanel.hidden) renderLayers();
  };
  /* 供结构切换时控制图层展开（头部导航默认展开） */
  window.setLayerPanelOpen = function (open) {
    setLayerOpen(!!open);
  };

  function setLayerOpen(open) {
    layerPanel.hidden = !open;
    layerBtn.classList.toggle('is-on', open);
    layerBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) renderLayers();
  }

  layerBtn.addEventListener('click', function () {
    setLayerOpen(layerPanel.hidden);
  });
  /* 图层已嵌入画布，不再「点击外部自动关闭」：只通过顶栏图层图标或标题栏按钮收起 */
  layerPanel.addEventListener('click', function (e) {
    /* 阻止冒泡到 document，避免重绘后 target 脱离 DOM 触发「点击外部关闭」 */
    e.stopPropagation();
    /* 折叠箭头 */
    var foldBtn = e.target.closest('[data-fold]');
    if (foldBtn) {
      var k = foldBtn.dataset.fold;
      layerFold[k] = !layerFold[k];
      renderLayers();
      return;
    }
    /* 隐藏 / 删除按钮 */
    var hideBtn = e.target.closest('[data-layer-hide]');
    if (hideBtn) {
      var hk = hideBtn.dataset.layerHide;
      var hd = ED.state.header || (ED.state.header = {});
      if (!hd.hidden) hd.hidden = {};
      hd.hidden[hk] = !hd.hidden[hk];
      ED.renderAll();
      renderLayers();
      return;
    }
    var delBtn = e.target.closest('[data-layer-del]');
    if (delBtn) {
      var dk = delBtn.dataset.layerDel;
      var st2 = ED.state;
      var hd2 = st2.header || (st2.header = {});
      if (!hd2.deleted) hd2.deleted = {};
      if (dk === 'copyright') return;
      if (st2.structure === 'm7') {
        /* 页脚单元格：从 cells / order 中移除 */
        var o = (hd2.order || []).slice();
        var idx = o.indexOf(dk);
        if (idx >= 0) {
          o.splice(idx, 1);
          var cs = (hd2.cells || []).slice();
          cs.splice(idx, 1);
          hd2.order = o;
          hd2.cells = cs;
        }
      } else {
        hd2.deleted[dk] = true;
      }
      ED.ui.layerSel = null;
      ED.renderAll();
      renderLayers();
      return;
    }
    var row = e.target.closest('[data-layer]');
    if (!row) return;
    var key = row.dataset.layer;       /* 所属模块/组件 */
    var nodeKey = row.dataset.node || key;
    ED.ui.layerSel = nodeKey;
    if (ED.state.structure === 'm7') {
      var fh = ED.state.header || (ED.state.header = {});
      if (key === 'module') {
        fh.active = 'module';
        fh.leaf = '';
      } else {
        fh.active = key;
        fh.leaf = '';
      }
      ED.ui.hdrSub = null;
      ED.ui.hdrPop = null;
      ED.renderAll();
      renderLayers();
      return;
    }
    if (ED.state.structure === 'm6') {
      var h = ED.state.header || (ED.state.header = {});
      if (key === 'module') {
        h.active = 'module';
        h.leaf = '';
        ED.ui.hdrSub = null;
      } else if (key === 'nav') {
        h.active = 'nav';
        h.leaf = '';
        ED.ui.hdrSub = (nodeKey === 'nav-menu') ? 'menu' : null;
      } else {
        h.active = key;
        /* 子项：把具体节点作为 leaf，右侧面板切到对应子项设置 */
        h.leaf = (nodeKey.indexOf(key + '-') === 0) ? nodeKey : '';
        ED.ui.hdrSub = null;
      }
      ED.ui.hdrPop = null;
      ED.renderAll();
    }
    renderLayers();
  });

  /* 初始化：若当前为头部导航，进入时自动展开图层（editor-lib 在 core 之后加载） */
  if (window.ED && ED.state && (ED.state.structure === 'm6' || ED.state.structure === 'm7')) {
    setLayerOpen(true);
  }

  /* 折叠面板（标题栏 K 按钮） */
  var layerCloseBtn = document.getElementById('layerCloseBtn');
  if (layerCloseBtn) {
    layerCloseBtn.addEventListener('click', function () {
      layerPanel.classList.toggle('is-narrow');
    });
  }
