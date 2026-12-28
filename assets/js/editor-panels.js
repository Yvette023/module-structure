/* =========================================================
   editor-panels.js — 各设置面板（图文/文本/按钮/布局/背景/图片/更多设置）
   ========================================================= */
(function () {
  'use strict';

  var ED = window.ED = window.ED || {};
  var icon = window.icon;
  var D = window.DATA;

  var esc = function () { return ED.esc.apply(null, arguments); };
  var label = function () { return ED.label.apply(null, arguments); };
  var row = function () { return ED.row.apply(null, arguments); };
  var seg = function () { return ED.seg.apply(null, arguments); };
  var sw = function () { return ED.sw.apply(null, arguments); };
  var inp = function () { return ED.inp.apply(null, arguments); };
  var area = function () { return ED.area.apply(null, arguments); };
  var num = function () { return ED.num.apply(null, arguments); };
  var getPath = function (p) { return ED.getPath(p); };
  var color = function () { return ED.color.apply(null, arguments); };
  var select = function () { return ED.select.apply(null, arguments); };
  var range = function () { return ED.range.apply(null, arguments); };
  var dimCtl = function () { return ED.dimCtl.apply(null, arguments); };
  var toDisplay = function (v) { return ED.toDisplay ? ED.toDisplay(v) : v; };
  var shadowCtl = function () { return ED.shadowCtl.apply(null, arguments); };
  var sec = function () { return ED.sec.apply(null, arguments); };
  var isVert = function (s) { return ED.isVert(s); };
  var isHoriz = function (s) { return ED.isHoriz(s); };

  var m5ItemsSection = function () { return ED.m5ItemsSection(); };
  var m1TabHTML = function () { return ED.m1TabHTML(); };
  var m2TabHTML = function () { return ED.m2TabHTML(); };
  var m3TabHTML = function () { return ED.m3TabHTML(); };
  var colTabHTML = function () { return ED.colTabHTML(); };
  var colRange = function (s) { return ED.colRange(s); };
  var heroStyleSection = function () { return ED.heroStyleSection(); };
  var heroLinkSection = function () { return ED.heroLinkSection(); };
  var MODES = ED.MODES;
  var PRESETS = ED.PRESETS;

  var STRIP = [
    { id: 'layout', icon: 'alignLeft', title: '布局排版' },
    { id: 'bg', icon: 'brush', title: '背景设置' },
    { id: 'img', icon: 'image', title: '图片风格' },
    { id: 'video', icon: 'video', title: '视频设置' },
    { id: 'carousel', icon: 'carousel', title: '轮播设置' },
    { id: 'seo', icon: 'seo', title: 'SEO设置' },
    { id: 'show', icon: 'eye', title: '显示设置' }
  ];



  function itemsSection() {
    var state = ED.state, ui = ED.ui;
    var s = state;
    if (s.structure === 'm5') return m5ItemsSection();
    var isM4 = s.structure === 'm4';
    var isM1 = s.structure === 'm1';
    var isM2 = s.structure === 'm2';
    var isM3List1 = s.structure === 'm3' && (ui.m3tab === 'list1' || (!ui.m3tab && ui.col !== 2));
    var isM3List2 = s.structure === 'm3' && (ui.m3tab === 'list2' || ui.col === 2);
    var range = colRange(s);
    var colItems = s.items.slice(range.start, range.end);
    var selInCol = Math.max(0, ui.sel - range.start);
    var thumbs = colItems.map(function (it, i) {
      var idx = range.start + i;
      var boxContent;
      var noLabel;
      if (isM1) {
        boxContent = '<span class="thumb__box thumb__box--icon">' + icon(it.icon || 'sparkle') + '</span>';
        noLabel = '图标' + (i + 1);
      } else if (isM2) {
        /* 单排列表内部列表：小勾勾图标，标题 Solid European Oak 等 */
        boxContent = '<span class="thumb__box thumb__box--icon thumb__box--check">' + icon('checkCircle', 'is-accent') + '</span>';
        noLabel = it.title ? (it.title.length > 6 ? it.title.slice(0, 5) + '…' : it.title) : ('项' + (i + 1));
      } else if (isM3List1) {
        /* 多排列表内部列表1：图标组 */
        boxContent = '<span class="thumb__box thumb__box--icon">' + icon(it.icon || 'sparkle') + '</span>';
        noLabel = '图标' + (i + 1);
      } else {
        /* 多排列表内部列表2 或复合列表：图片组 */
        boxContent = '<span class="thumb__box"><img src="' + esc(it.img) + '" alt=""></span>';
        noLabel = '图片' + (i + 1);
      }
      return '<div class="thumb' + (ui.sel === idx ? ' is-on' : '') + '" data-act="sel" data-idx="' + idx + '" title="' + esc(it.title || '') + '">' +
        '<span class="thumb__del" data-act="del" data-idx="' + idx + '">' + icon('trash') + '</span>' +
        boxContent +
        '<span class="thumb__no">' + noLabel + '</span>' +
      '</div>';
    }).join('');
    var add = '<div class="thumb thumb--add" data-act="add">' +
      '<span class="thumb__box">' + icon('plus') + '</span>' +
      '<span class="thumb__no">新增</span></div>';
    return row(
      '<span class="fcount">' + (selInCol + 1) + '/' + colItems.length + '</span>' +
      '<button class="flink" data-act="add">' + icon('plus') + '新增</button>') +
      '<div class="thumbs' + (isM1 || isM2 || isM3List1 ? ' thumbs--m5' : '') + '">' + thumbs + add + '</div>'
  }


  function videoSection() {
    var state = ED.state;
    var v = state.video;
    var body = row('<span class="flabel">视频</span>' +
      '<button class="flink" data-act="toggle" data-bind="video.on">' +
      icon(v.on ? 'check' : 'plus') + (v.on ? '已添加' : '新增') + '</button>');
    return body;
  }


  /* 文案「风格」入口（标题/副标题/简介右侧） */
  function textStyleBtn(name, bind) {
    return '<button type="button" class="hdr-icobtn bp-textstyle" data-act="btn-pop" data-kind="text"' +
      ' data-bind="' + bind + '" data-title="' + name + '" title="' + name + '风格">' + icon('sliders') + '</button>';
  }

  function textSection() {
    var state = ED.state, ui = ED.ui;
    var s = state;
    var body = '';
    if (s.structure === 'm5') {
      var sl = s.items[Math.min(ui.sel, s.items.length - 1)] || s.items[0] || {};
      if (ui.m5tab === 'list') {
        /* 内部列表 tab：编辑选中列表项（标题 + 简介） */
        var list = sl.list1 || [];
        var it = list[Math.min(ui.sub, list.length - 1)] || list[0] || {};
        body +=
          row(label('标题')) + inp('items.' + ui.sel + '.list1.' + ui.sub + '.title', it.title, '列表项标题') +
          row(label('简介')) + inp('items.' + ui.sel + '.list1.' + ui.sub + '.subtitle', it.subtitle || '', '列表项简介');
        return body;
      }
      /* 轮播列表 tab：编辑选中轮播页的文案 */
      body += row(label('标题') + textStyleBtn('标题', 'text.titleCfg')) + inp('items.' + ui.sel + '.title', sl.title, '轮播页标题') +
        row(label('副标题') + textStyleBtn('副标题', 'text.subtitleCfg')) + inp('items.' + ui.sel + '.subtitle', sl.subtitle, '副标题（眉题）') +
        row(label('简介') + textStyleBtn('简介', 'text.introCfg')) + area('items.' + ui.sel + '.intro', sl.intro, '轮播页简介') +
        '<div class="fdivider"></div>' +
        row(label('文本', { eye: 'show.para' }) + textStyleBtn('文本', 'text.paraCfg')) +
        area('text.content', s.text.content || '', '请输入文本内容');
      return body;
    }
    var isMainTab = (s.structure === 'm1' && (ui.m1tab === 'hero' || !ui.m1tab)) ||
                    (s.structure === 'm2' && (ui.m2tab === 'hero' || !ui.m2tab)) ||
                    (s.structure === 'm3' && (ui.m3tab === 'main' || !ui.m3tab));
    if (s.structure !== 'm4' && !isMainTab) {
      var it2 = s.items[ui.sel] || s.items[0];
      body += '<div class="frow"><span class="flabel" style="color:#1e6fff">第 ' + (ui.sel + 1) + ' 项内容</span></div>' +
        row(label('列表标题') + '') +
        inp('items.' + ui.sel + '.title', it2.title, '列表项标题') +
        '<div style="height:8px"></div>' +
        inp('items.' + ui.sel + '.desc', it2.desc, '列表项描述');
    }
    body += row(label('标题', { eye: 'show.title' }) + textStyleBtn('标题', 'text.titleCfg')) +
      inp('text.title', s.text.title, '请输入标题') +
      row(label('副标题', { eye: 'show.subtitle' }) + textStyleBtn('副标题', 'text.subtitleCfg')) +
      inp('text.subtitle', s.text.subtitle, '请输入') +
      row(label('简介', { eye: 'show.intro' }) + textStyleBtn('简介', 'text.introCfg')) +
      area('text.intro', s.text.intro, '请输入简介') +
      '<div class="fdivider"></div>' +
      row(label('文本', { eye: 'show.para' }) + textStyleBtn('文本', 'text.paraCfg')) +
      area('text.content', s.text.content || '', '请输入文本内容');
    return body;
  }


  /* ---------- 按钮设置（对照后台截图） ----------
     [+] 新增 | [图标样式] | 图标位置 ▾
     [按钮文字 ............] [魔法棒]
     [Aa 配色方案 ▾]
     [按钮类型 ▾]
  ------------------------------------------------ */
  var BTN_SCHEMES = [
    { v: 'red-white', l: '红色-白底黑字', c1: '#e4342f', c2: '#f8dedd' },
    { v: 'red-solid', l: '红色-红底白字', c1: '#e4342f', c2: '#b92521' },
    { v: 'dark',      l: '黑色-黑底白字', c1: '#14161a', c2: '#4b4f57' },
    { v: 'white',     l: '白色-白底黑字', c1: '#ffffff', c2: '#c3c8d0' },
    { v: 'ghost',     l: '描边-透明底（图片上）', c1: '#9aa3af', c2: '#ffffff' },
    { v: 'blue',      l: '蓝色-蓝底白字', c1: '#1e6fff', c2: '#0f4fd0' }
  ];
  var BTN_TYPES = [
    { v: 'primary', l: '主按钮' },
    { v: 'secondary', l: '次按钮' },
    { v: 'text', l: '文字按钮' }
  ];
  var BTN_ICONS = ['arrow', 'chevron', 'sparkle', 'check', 'none'];
  var BTN_ICON_LABEL = { arrow: '箭头', chevron: '折角', sparkle: '星标', check: '对勾', none: '无图标' };
  var BTN_SUGGEST = ['Read more', 'Learn more', 'Buy now', 'Shop the collection', 'Get started', 'Contact us'];

  /* 单个按钮的设置行（head/文字/配色/类型），bind 决定读写哪组配置 */
  function buttonBlock(bind, b, withAddTile) {
    var scheme = BTN_SCHEMES.filter(function (x) { return x.v === b.scheme; })[0] || BTN_SCHEMES[0];
    var iconStyle = b.iconStyle || 'arrow';
    var glyph = iconStyle === 'none' ? icon('sliders') : icon(iconStyle);

    var showGlyph = b.icon !== 'none';
    var boxGlyph = showGlyph ? glyph : icon('plus');
    var head = '<div class="btnrow">' +
      '<button type="button" class="btniconbox" data-act="btn-pop" data-kind="icon" data-bind="' + bind + '"' +
        ' title="图标风格设置">' + boxGlyph + '</button>' +
      '<button type="button" class="btnico" data-act="btn-pop" data-kind="icon" data-bind="' + bind + '"' +
        ' title="图标风格">' + icon('picture') + '</button>' +
      '<div class="fselect-field btnrow__sel">' +
        '<select class="fselect-input" data-bind="' + bind + '.icon">' +
          [['left', '图标居左'], ['none', '无图标'], ['right', '图标居右']].map(function (o) {
            return '<option value="' + o[0] + '"' + (b.icon === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
          }).join('') +
        '</select>' +
        icon('chevronDown', 'fselect-arrow') +
      '</div>' +
    '</div>';

    var textRow = '<div class="btnrow btnrow--text">' +
      '<input class="finput btnrow__input" data-bind="' + bind + '.text" value="' + esc(b.text) + '" placeholder="按钮文字">' +
      '<button type="button" class="btnico" data-act="btn-pop" data-kind="btn" data-bind="' + bind + '"' +
        ' title="按钮风格">' + icon('sliders') + '</button>' +
    '</div>';

    var schemeRow = '<div class="btnrow btnrow--scheme">' +
      '<div class="fselect-field btnrow__scheme">' +
        '<span class="btnsw" style="--c1:' + scheme.c1 + ';--c2:' + scheme.c2 + '">' +
          '<b>Aa</b><i></i><i></i>' +
        '</span>' +
        '<select class="fselect-input btnrow__scheme-sel" data-bind="' + bind + '.scheme">' +
          BTN_SCHEMES.map(function (o) {
            return '<option value="' + o.v + '"' + (b.scheme === o.v ? ' selected' : '') + '>' + o.l + '</option>';
          }).join('') +
        '</select>' +
        icon('chevronDown', 'fselect-arrow') +
      '</div>' +
    '</div>';

    var typeRow = '<div class="btnrow btnrow--type">' +
      select(bind + '.type', b.type, BTN_TYPES) +
    '</div>';

    return head + textRow + schemeRow + typeRow;
  }

  /* 按钮分组：标题行（折叠箭头 + 名称 + 可选开关）+ 该组设置行
     opts: { title, foldKey, withAddTile, enabled, switchBind, switchOn } */
  function buttonGroup(bind, b, opts) {
    opts = opts || {};
    var on = opts.enabled !== false;

    var head = '<div class="btnrow btnrow--group">' +
      '<span class="btnrow__head">' +
        '<span class="flabel btnrow__gname">' + (opts.title || '') + '</span>' +
      '</span>' +
      (opts.switchBind ? sw(opts.switchBind, !!opts.switchOn) : '') +
    '</div>';

    if (!on) return head;
    return head + buttonBlock(bind, b, !!opts.withAddTile);
  }

  /* 按钮设置：可复用（列表 / 按钮组件）
     opts.secondAlways = true → 默认双按钮（次按钮常显、无开关）
     不传 → 次按钮由开关控制，默认关闭 */
  function buttonSection(opts) {
    opts = opts || {};
    var state = ED.state;
    var b = state.text.button || {};
    var b2 = state.text.button2 || {};

    var primary = buttonGroup('text.button', b, {
      title: '按钮1',
      withAddTile: true,
      enabled: true
    });

    var secondOn = opts.secondAlways ? true : !!b2.on;
    var second = buttonGroup('text.button2', b2, {
      title: '按钮2',
      withAddTile: false,
      enabled: secondOn,
      switchBind: opts.secondAlways ? null : 'text.button2.on',
      switchOn: secondOn
    });

    return primary + second;
  }

  /* 图标风格设置 / 按钮风格设置 弹窗 */
  function shadowRow(title, prefix) {
    var sh = ED.getPath(prefix) || {};
    var on = !!sh.on;
    var hex = String(sh.color || '').replace('#', '').toUpperCase();
    var shown = !!(!on ? sh.color : hex);
    return '<div class="btnpop__shadow-item">' +
      '<div class="btnpop__checkrow">' +
        '<div class="fprop-check" data-act="toggle" data-bind="' + prefix + '.on">' +
          icon(on ? 'checkCircleFilled' : 'circleEmpty') +
          '<span>' + title + '</span>' +
        '</div>' +
        '<div class="fprop-color-pill' + (shown ? '' : ' is-empty') + '" title="点击选择投影颜色">' +
          '<span class="fcolor-chip' + (shown ? '' : ' fcolor-chip--checker') + '" style="' + (shown ? 'background-color:#' + hex : '') + '"></span>' +
          '<span class="fcolor-text' + (shown ? '' : ' fcolor-text--empty') + '">' + (shown ? hex : '未设置') + '</span>' +
          '<input type="color" data-bind="' + prefix + '.color" data-kind="color" value="#' + (hex.length === 6 ? hex : '000000') + '">' +
        '</div>' +
        '<label class="fprop-btn-palette" title="打开调色板">' +
          icon('palette') +
          '<input type="color" data-bind="' + prefix + '.color" data-kind="color" value="#' + (hex.length === 6 ? hex : '000000') + '">' +
        '</label>' +
      '</div>' +
      (on
        ? '<div class="btnpop__shadow">' +
            num(prefix + '.x', sh.x || 0) + num(prefix + '.y', sh.y || 0) +
            num(prefix + '.blur', sh.blur || 0) + num(prefix + '.spread', sh.spread || 0) +
          '</div>' +
          '<div class="fshadow__cap"><span>X</span><span>Y</span><span>模糊</span><span>扩散</span></div>'
        : '') +
      '</div>';
  }

  function iconStyleBody(bind) {
    var b = ED.getPath(bind) || {};
    var p = bind + '.iconCfg';
    var cfg = ED.getPath(p) || {};
    var body = '';
    body += row(label('图标'));
    body += '<div class="btnpop__glyphs">' + ['arrow', 'chevron', 'sparkle', 'check', 'none'].map(function (g) {
      return '<button type="button" class="btnpop__glyph' + ((b.iconStyle || 'arrow') === g ? ' is-on' : '') +
        '" data-act="btn-glyph" data-bind="' + bind + '.iconStyle" data-v="' + g + '" title="' + BTN_ICON_LABEL[g] + '">' +
        (g === 'none' ? icon('sliders') : icon(g)) + '</button>';
    }).join('') + '</div>';
    body += bpField('图文间距', bpNum(p + '.gap', cfg.gap != null ? cfg.gap : 0.5, 'rem', 0, 4, 0.1));
    body += bpField('图标大小', bpNum(p + '.size', cfg.size != null ? cfg.size : 0.5, 'em', 0.1, 3, 0.1));
    body += bpField('图标颜色', color(p + '.color', cfg.color || '#14161a'), 'bp-field--color');
    body += fpropBgStrokeSection('', p, {
      marginTop: 10, hasCorner: true, hasPad: true, hasShadow: true,
      cornerLabel: '圆角', padLabel: '内边距', maxRadius: 40, maxPad: 40
    });
    return body;
  }

  /* 弹窗内统一对齐的行：左标签 + 右控件 */
  function bpField(labelText, ctrl, extraCls) {
    return '<div class="bp-field' + (extraCls ? ' ' + extraCls : '') + '">' +
      '<span class="bp-lb">' + labelText + '</span>' + ctrl + '</div>';
  }
  function bpNum(bind, value, unit, min, max, step, pxMode) {
    return '<span class="bp-num"><input type="number" data-bind="' + bind + '"' +
      (pxMode ? ' data-px="1"' : '') +
      (min != null ? ' min="' + min + '"' : '') +
      (max != null ? ' max="' + max + '"' : '') +
      ' step="' + (step || 1) + '" value="' + esc(value) + '">' +
      (unit ? '<em>' + unit + '</em>' : '') + '</span>';
  }

  /* 图标触发的下拉（对齐/斜体/大小写）：默认显示图标，点击展开选项 */
  function tbIconMenu(key, iconName, title, opts, bind, isItalic) {
    var menuKey = (ED.ui && ED.ui.tbMenu) ? ED.ui.tbMenu.key : null;
    var iconHtml = isItalic
      ? '<span class="bp-it">I</span>'
      : (iconName ? icon(iconName) : 'Aa');
    var menu = menuKey === key
      ? '<span class="bp-tbmenu">' + opts.map(function (o) {
          return '<button type="button" class="bp-tbopt' + (o.on ? ' is-on' : '') + '" data-act="btn-tbset" data-bind="' + bind + '" data-v="' + o.v + '">' + o.l + '</button>';
        }).join('') + '</span>'
      : '';
    return '<span class="bp-tbwrap">' +
      '<button type="button" class="bp-tbbtn' + (menuKey === key ? ' is-open' : '') + '" data-act="btn-tbmenu" data-key="' + key + '" title="' + title + '">' +
        iconHtml +
      '</button>' + menu +
    '</span>';
  }

  function btnStyleBody(bind, suffix, opts) {
    opts = opts || {};
    var p = bind + (suffix === false ? '' : (suffix || '.btnCfg'));
    var cfg = ED.getPath(p) || {};
    var curUnit = (ED.state && ED.state.unit) || 'px';
    var body = '';

    if (!opts.noBox) {
      /* 按钮对齐 */
      body += row(label('按钮对齐')) + seg(p + '.align', cfg.align || 'left', [
        { v: 'left', icon: 'alignLeft' }, { v: 'center', icon: 'alignCenter' }, { v: 'right', icon: 'alignRight' }
      ], 'fseg--wide');

      /* 内边距（统一 / 独立） */
      body += '<div class="btnpop__sec">' +
        dimCtl({ label: '内边距', field: p + '.pad', modeBind: p + '.padMode', type: 'box', min: 0, max: 48 }) +
      '</div>';
    }

    /* 文本（按设计稿：标题预设 → 工具条 → 字体 → 字号·字重 → 字间距·行高 → 颜色） */
    body += '<div class="btnpop__sec">' +
      '<div class="btnpop__sec-t">文本' + icon('chevronDown', 'btnpop__sec-chev') + '</div>' +
      select(p + '.fontPreset', cfg.fontPreset || 'body', [
        { v: 'h1', l: 'A₁ 大标题' },
        { v: 'h2', l: 'A₂ 副标题' },
        { v: 'h3', l: 'A₃ 小标题' },
        { v: 'body', l: 'A₄ 正文' }
      ]) +
      '<div class="bp-toolbar">' +
        tbIconMenu('align', (cfg.textAlign === 'center' ? 'alignCenter' : cfg.textAlign === 'right' ? 'alignRight' : 'alignLeft'),
          '文本内容对齐',
          [['left', '左对齐'], ['center', '居中对齐'], ['right', '右对齐']].map(function (o) {
            return { v: o[0], l: o[1], on: (cfg.textAlign || 'left') === o[0] };
          }), p + '.textAlign') +
        tbIconMenu('weight', 'weight', '字重',
          [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000].map(function (w) {
            return { v: String(w), l: String(w), on: Number(cfg.fontWeight || 400) === w };
          }), p + '.fontWeight') +
        tbIconMenu('italic', '', '斜体', [
          { v: '0', l: '常规', on: !cfg.italic },
          { v: '1', l: '斜体', on: !!cfg.italic }
        ], p + '.italic', true) +
        '<button type="button" class="bp-tbbtn' + (cfg.underline ? ' is-on' : '') + '" data-act="btn-txtstyle" data-bind="' + p + '.underline" title="下划线">' +
          '<span class="bp-ul">U</span></button>' +
        tbIconMenu('case', 'Aa', '字母大小写', [
          { v: 'none', l: '无', on: !cfg.textCase || cfg.textCase === 'none' },
          { v: 'capitalize', l: '首字母大写', on: cfg.textCase === 'capitalize' },
          { v: 'uppercase', l: '全部大写', on: cfg.textCase === 'uppercase' }
        ], p + '.textCase') +
      '</div>' +
      select(p + '.fontFamily', cfg.fontFamily || 'Apalu', [
        { v: 'Apalu', l: 'Apalu' }, { v: 'Arial', l: 'Arial' }, { v: 'Helvetica', l: 'Helvetica' },
        { v: 'Georgia', l: 'Georgia' }, { v: 'Times', l: 'Times New Roman' }
      ]) +
      '<div class="bp-dual">' +
        bpNum(p + '.fontSize', cfg.fontSize != null ? cfg.fontSize : 20, 'px', 8, 96, 1, true) +
        '<span class="bp-num bp-num--ico">' + icon('list') +
          '<input type="number" data-bind="' + p + '.lineHeight" step="0.1" min="0.8" max="4" value="' +
            esc(cfg.lineHeight != null ? cfg.lineHeight : 1.3) + '"><em>em</em></span>' +
      '</div>' +
      '<div class="bp-dual bp-dual--single">' +
        '<span class="bp-num bp-num--ico">' + icon('text') +
          '<input type="number" data-bind="' + p + '.letterSpacing" step="0.1" min="0" max="4" value="' +
            esc(cfg.letterSpacing != null ? cfg.letterSpacing : 0) + '"><em>em</em></span>' +
      '</div>' +
      '<div class="bp-colorrow">' +
        '<span class="bp-lb">颜色</span>' +
        color(p + '.color', cfg.color || '#ffffff') +
      '</div>' +
    '</div>';

    /* 背景 / 描边 */
    body += '<div class="btnpop__sec">' +
      '<div class="btnpop__sec-t">背景' + icon('chevronDown', 'btnpop__sec-chev') + '</div>' +
      fpropBgStrokeSection('', p, {
        marginTop: 0, hasCorner: false, hasPad: false, hasShadow: false,
        fitBind: opts.bgFit ? p + '.bgFit' : null
      }) +
    '</div>';

    /* 圆角（独立大标题 + 分割线） */
    body += '<div class="btnpop__sec">' +
      '<div class="btnpop__sec-t">圆角' + icon('chevronDown', 'btnpop__sec-chev') + '</div>' +
      fpropBgStrokeSection('', p, {
        marginTop: 0, onlyCorner: true, cornerNoLabel: true, hasPad: false, hasShadow: false, maxRadius: 40
      }) +
    '</div>';

    /* 内边距（圆角下方：加粗标题 + 右侧单位，无二级内边距标题） */
    if (opts.noBox) {
      body += '<div class="btnpop__sec">' +
        '<div class="fprop-header-row" style="margin-top:0">' +
          '<span class="fprop-header-title" style="font-weight:700">内边距</span>' +
          '<span class="dim-unit-tag">' +
            '<select class="funit dim-unit-select" data-bind="unit" title="单位">' +
              '<option value="px"' + (curUnit === 'px' ? ' selected' : '') + '>px</option>' +
              '<option value="rem"' + (curUnit === 'rem' ? ' selected' : '') + '>rem</option>' +
            '</select>' +
            icon('chevronDown', 'dim-unit-arrow') +
          '</span>' +
        '</div>' +
        fpropBgStrokeSection('', p, {
          marginTop: 0, onlyPad: true, cornerNoLabel: true, hasCorner: false, hasShadow: false, maxPad: 200, padNoLabel: true
        }) +
      '</div>';
    }

    /* 投影：文本投影 + 背景投影 */
    body += '<div class="btnpop__sec">' +
      '<div class="btnpop__sec-t">投影' + icon('chevronDown', 'btnpop__sec-chev') + '</div>' +
      shadowRow('文本投影', p + '.textShadow') +
      shadowRow('背景投影', p + '.shadow') +
    '</div>';

    /* 文本截取（投影下方；宽度自适应开启时禁用） */
    var clampOff = !!cfg.bgFit;
    var clampSel = '<div class="fselect-field' + (clampOff ? ' is-disabled' : '') + '"' +
      (clampOff ? ' title="关闭宽度自适应后可生效"' : '') + '>' +
      '<select class="fselect-input" data-bind="' + p + '.clamp"' + (clampOff ? ' disabled' : '') + '>' +
        [{ v: 0, l: '不限制' }].concat([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(function (n) {
          return { v: n, l: n + ' 行' };
        })).map(function (o) {
          return '<option value="' + o.v + '"' + (String(Number(cfg.clamp) || 0) === String(o.v) ? ' selected' : '') + '>' + o.l + '</option>';
        }).join('') +
      '</select>' + icon('chevronDown', 'fselect-arrow') + '</div>';
    body += '<div class="btnpop__sec">' +
      bpField('文本截取', clampSel) +
    '</div>';
    return body;
  }

  /* 移入状态（hover）：文字 / 背景 / 描边 / 文本投影 / 背景投影 */
  function hoverBody(bind) {
    var cfg = ED.getPath(bind) || {};
    var ui = ED.ui;
    var dev = ui.btnPopDev || 'pc';
    var hv = (cfg.hover && cfg.hover[dev]) || (cfg.hover && cfg.hover.pc) || {};
    var hb = bind + '.hover.' + dev;

    function colorPill(bindColor, hex, on) {
      var h = String(hex || '').replace('#', '').toUpperCase();
      var shown = !!h;
      return '<div class="fprop-color-pill' + (shown ? '' : ' is-empty') + '">' +
        '<span class="fcolor-chip' + (shown ? '' : ' fcolor-chip--checker') + '" style="' + (shown ? 'background-color:#' + h : '') + '"></span>' +
        '<span class="fcolor-text' + (shown ? '' : ' fcolor-text--empty') + '">' + (shown ? h : '未设置') + '</span>' +
        '<input type="color" data-bind="' + bindColor + '" data-kind="color" value="#' + (h.length === 6 ? h : 'FFFFFF') + '">' +
      '</div>' +
      '<label class="fprop-btn-palette" title="打开调色板">' + icon('palette') +
        '<input type="color" data-bind="' + bindColor + '" data-kind="color" value="#' + (h.length === 6 ? h : 'FFFFFF') + '">' +
      '</label>';
    }

    var body = '';
    /* 移入状态总开关 */
    body += '<div class="btnpop__sec">' +
      '<div class="btnpop__checkrow"><div class="fprop-check" data-act="toggle" data-bind="' + hb + '.on">' +
        icon(hv.on ? 'checkCircleFilled' : 'circleEmpty') + '<span>移入状态</span>' +
      '</div>' +
      '<span style="margin-left:auto">' + sw(hb + '.on', !!hv.on) + '</span></div>' +
    '</div>';

    /* 文字 */
    body += '<div class="btnpop__sec">' +
      '<div class="btnpop__checkrow">' +
        '<div class="fprop-check" data-act="toggle" data-bind="' + hb + '.textOn">' +
          icon(hv.textOn ? 'checkCircleFilled' : 'circleEmpty') + '<span>文字</span>' +
        '</div>' + colorPill(hb + '.color', hv.color, hv.textOn) +
      '</div>' +
    '</div>';

    /* 背景 */
    body += '<div class="btnpop__sec">' +
      '<div class="btnpop__checkrow">' +
        '<div class="fprop-check" data-act="toggle" data-bind="' + hb + '.bgOn">' +
          icon(hv.bgOn ? 'checkCircleFilled' : 'circleEmpty') + '<span>背景</span>' +
        '</div>' + colorPill(hb + '.bg', hv.bg, hv.bgOn) +
      '</div>' +
    '</div>';

    /* 描边（仅颜色） */
    body += '<div class="btnpop__sec">' +
      '<div class="btnpop__checkrow">' +
        '<div class="fprop-check" data-act="toggle" data-bind="' + hb + '.borderOn">' +
          icon(hv.borderOn ? 'checkCircleFilled' : 'circleEmpty') + '<span>描边</span>' +
        '</div>' + colorPill(hb + '.border', hv.border, hv.borderOn) +
      '</div>' +
    '</div>';

    /* 文本投影 / 背景投影 */
    body += '<div class="btnpop__sec">' + shadowRow('文本投影', hb + '.textShadow') + '</div>';
    body += '<div class="btnpop__sec">' + shadowRow('背景投影', hb + '.shadow') + '</div>';
    return body;
  }

  function btnPopPanel() {
    var ui = ED.ui;
    if (!ui.btnPop) return '';
    var bind = ui.btnPop.bind || 'text.button';
    var kind = ui.btnPop.kind || 'icon';
    var title = kind === 'icon' ? '图标风格' : (kind === 'text' ? ((ui.btnPop.title || '文案') + '风格') : '按钮风格');
    var body = kind === 'icon' ? iconStyleBody(bind)
      : btnStyleBody(bind, kind === 'text' ? false : '.btnCfg',
          kind === 'text' ? { noBox: true, bgFit: true } : {});

    /* 默认状态 / 移入状态 */
    var state = (ED.ui.btnPopState === 'hover') ? 'hover' : 'default';
    if (kind === 'text' && state === 'hover') body = hoverBody(bind);

    var dev = ED.ui.btnPopDev || 'pc';
    var devIco = dev === 'tablet' ? 'tablet' : (dev === 'mobile' ? 'mobileDevice' : 'monitor');
    var tabs = '<div class="btnpop__tabs2">' +
      '<button type="button" class="' + (state === 'default' ? 'is-on' : '') + '" data-act="btn-pop-state" data-v="default">默认状态</button>' +
      '<button type="button" class="' + (state === 'hover' ? 'is-on' : '') + '" data-act="btn-pop-state" data-v="hover">移入状态</button>' +
    '</div>';
    var devMenu = ED.ui.btnPopDevOpen
      ? '<div class="btnpop__devmenu">' +
          [['pc', 'monitor', 'PC'], ['tablet', 'tablet', '平板'], ['mobile', 'mobileDevice', '移动']].map(function (d) {
            return '<button type="button" class="' + (dev === d[0] ? 'is-on' : '') + '" data-act="btn-pop-dev" data-v="' + d[0] + '">' + icon(d[1]) + d[2] + '</button>';
          }).join('') +
        '</div>'
      : '';

    return '<div class="btnpop">' +
      '<div class="btnpop__head">' +
        '<span class="btnpop__title">' + title + '</span>' +
        '<span class="btnpop__head-tools">' +
          '<button type="button" class="btnpop__devi' + (ED.ui.btnPopDevOpen ? ' is-open' : '') + '" data-act="btn-pop-devopen" title="选择端">' + icon(devIco) + '</button>' +
          '<button type="button" class="btnpop__close" data-act="btn-pop-close" title="关闭">×</button>' +
        '</span>' +
      '</div>' +
      devMenu +
      (kind === 'text' ? tabs : '') +
      '<div class="btnpop__body">' + body + '</div>' +
    '</div>';
  }

  function linkSection() {
    var state = ED.state;
    return row(label('模块链接')) + inp('link', state.link || '', '点击整个模块跳转的地址');
  }


  function moreSection() {
    var state = ED.state, ui = ED.ui;
    var isM5 = state.structure === 'm5';
    var isInner = isM5 && ui.m5tab === 'list';
    /* 轮播列表：去掉「背景设置」（背景由整幅海报图控制）
       内部列表：去掉「视频设置」「轮播设置」，保留背景设置 */
    var stripIds = STRIP.filter(function (t) {
      if (!isM5) return true;
      if (isInner) return t.id !== 'video' && t.id !== 'carousel';
      return t.id !== 'bg';
    });
    var active = ui.more;
    var hidden = stripIds.every(function (t) { return t.id !== active; });
    if (hidden) active = 'layout';
    var strip = '<div class="strip">' + stripIds.map(function (t) {
      return '<button data-act="more" data-id="' + t.id + '"' + (active === t.id ? ' class="is-on"' : '') +
        ' title="' + t.title + '">' + icon(t.icon) + '</button>';
    }).join('') + '</div>';
    var map = {
      layout: layoutPanel, bg: bgPanel, img: imgPanel,
      video: videoPanel, carousel: carouselPanel, seo: seoPanel, show: showPanel
    };
    return strip + map[active]();
  }


  function alignDualField(title, hBind, hVal, hOpts, vBind, vVal, vOpts, vDisabled) {
    return row(label(title)) +
      '<div class="frow" style="margin-top:6px">' +
        '<div class="fseg-pair">' +
          seg(hBind, hVal, hOpts) +
          seg(vBind, vVal, vOpts, vDisabled ? 'is-disabled' : '') +
        '</div>' +
      '</div>';
  }

  function fpropBgStrokeSection(title, prefix, opts) {
    opts = opts || {};
    var bgObj = getPath(prefix) || {};
    var bgOn = !!bgObj.bgOn;
    var borderOn = !!bgObj.borderOn;
    var bgHex = String(bgObj.bg || '#ffffff').replace('#', '').toUpperCase();
    /* 回显：自身未开启背景时，显示实际生效的颜色（如配色方案继承来的颜色）
       仅影响 UI 展示，不写入 state；用户改色时才会真正覆盖 */
    var echoHex = (!bgOn && opts.bgEcho) ? String(opts.bgEcho).replace('#', '').toUpperCase() : '';
    var bgShown = bgOn || !!echoHex;
    var bgShownHex = bgOn ? bgHex : (echoHex || bgHex);
    var borderHex = String(bgObj.border || '#d0d5dd').replace('#', '').toUpperCase();
    var borderStyle = bgObj.borderStyle || 'solid';
    var borderWidth = bgObj.borderWidth != null ? bgObj.borderWidth : 1;
    var followContent = bgObj.followContent !== false;

    var rMode = bgObj.radiusMode || 'uni';
    var rVal = bgObj.radius != null ? toDisplay(bgObj.radius) : 10;
    var rTl = bgObj.radiusTl != null ? toDisplay(bgObj.radiusTl) : rVal;
    var rTr = bgObj.radiusTr != null ? toDisplay(bgObj.radiusTr) : rVal;
    var rBr = bgObj.radiusBr != null ? toDisplay(bgObj.radiusBr) : rVal;
    var rBl = bgObj.radiusBl != null ? toDisplay(bgObj.radiusBl) : rVal;

    var pMode = bgObj.padMode || 'uni';
    var pVal = bgObj.pad != null ? toDisplay(bgObj.pad) : 0;
    var pT = bgObj.padT != null ? toDisplay(bgObj.padT) : pVal;
    var pR = bgObj.padR != null ? toDisplay(bgObj.padR) : pVal;
    var pB = bgObj.padB != null ? toDisplay(bgObj.padB) : pVal;
    var pL = bgObj.padL != null ? toDisplay(bgObj.padL) : pVal;

    var curUnit = (ED.state && ED.state.unit) || 'px';

    var sHtml = '<div class="fprop-streamlined-group' + (title ? '' : ' fprop-streamlined-group--notitle') + '">' +
      (title
        ? '<div class="frow" style="margin-top:' + (opts.marginTop != null ? opts.marginTop : 16) + 'px;margin-bottom:6px">' +
            '<span class="flabel" style="font-weight:600;color:#101828;font-size:13px">' + title + '</span>' +
          '</div>'
        : '');

    if (!opts.onlyCorner && !opts.onlyPad) {
    // 0. 宽度自适应（背景颜色器上方）
    if (opts.fitBind) {
      sHtml += '<div class="fprop-align-row fprop-align-row--between" style="margin-bottom:4px">' +
        '<span class="flabel fprop-title-tip" style="margin:0;font-size:12.5px;color:var(--ui-text-2)">宽度自适应' +
          '<span class="fprop-info-badge" data-tip="开启后，文本截取将不生效">' + icon('info') + '</span>' +
        '</span>' +
        sw(opts.fitBind, !!bgObj.bgFit) +
      '</div>';
    }
    // 1. 背景（左侧 74px: 勾选框 + 背景；右侧: 色块药丸卡片 + 调色板）
    sHtml += '<div class="fprop-align-row">' +
      '<div class="fprop-align-label">' +
        '<div class="fprop-check" data-act="toggle" data-bind="' + prefix + '.bgOn">' +
          icon(bgShown ? 'checkCircleFilled' : 'circleEmpty') +
          '<span>背景</span>' +
        '</div>' +
      '</div>' +
      '<div class="fprop-align-content">' +
        '<div class="fprop-color-pill' + (echoHex ? ' is-echo' : '') + '"' +
          (echoHex ? ' data-echo="' + echoHex + '"' : '') +
          ' title="' + (echoHex ? '当前跟随配色方案，点击可自定义颜色' : '点击选择背景色') + '">' +
          '<span class="fcolor-chip' + (!bgShown ? ' fcolor-chip--checker' : '') + '" style="' + (bgShown ? 'background-color:#' + bgShownHex : '') + '"></span>' +
          '<span class="fcolor-text' + (!bgShown ? ' fcolor-text--empty' : '') + '">' + (bgShown ? bgShownHex : '未设置') + '</span>' +
          '<input type="color" data-bind="' + prefix + '.bg" data-kind="color" value="#' + (bgShownHex.length === 6 ? bgShownHex : 'FFFFFF') + '">' +
        '</div>' +
        '<label class="fprop-btn-palette" title="打开调色板">' +
          icon('palette') +
          '<input type="color" data-bind="' + prefix + '.bg" data-kind="color" value="#' + (bgShownHex.length === 6 ? bgShownHex : 'FFFFFF') + '">' +
        '</label>' +
      '</div>' +
    '</div>';

    // 2. 描边行（左侧 74px: 勾选框 + 描边；右侧: 色块药丸卡片 + 调色板）
    sHtml += '<div class="fprop-align-row">' +
      '<div class="fprop-align-label">' +
        '<div class="fprop-check" data-act="toggle" data-bind="' + prefix + '.borderOn">' +
          icon(borderOn ? 'checkCircleFilled' : 'circleEmpty') +
          '<span>描边</span>' +
        '</div>' +
      '</div>' +
      '<div class="fprop-align-content">' +
        '<div class="fprop-color-pill" title="点击选择描边色">' +
          '<span class="fcolor-chip' + (!borderOn ? ' fcolor-chip--checker' : '') + '" style="' + (borderOn ? 'background-color:#' + borderHex : '') + '"></span>' +
          '<span class="fcolor-text' + (!borderOn ? ' fcolor-text--empty' : '') + '">' + (borderOn ? borderHex : '未设置') + '</span>' +
          '<input type="color" data-bind="' + prefix + '.border" data-kind="color" value="#' + (borderHex.length === 6 ? borderHex : 'D0D5DD') + '">' +
        '</div>' +
        '<label class="fprop-btn-palette" title="打开调色板">' +
          icon('palette') +
          '<input type="color" data-bind="' + prefix + '.border" data-kind="color" value="#' + (borderHex.length === 6 ? borderHex : 'D0D5DD') + '">' +
        '</label>' +
      '</div>' +
    '</div>';

    // 3. 描边线型与线宽行（左侧 74px: 实线/虚线下拉；右侧: 线宽输入框 + 方框模式按钮）
    sHtml += '<div class="fprop-align-row">' +
      '<div class="fprop-align-label">' +
        '<select class="fprop-select-type" data-bind="' + prefix + '.borderStyle">' +
          '<option value="solid"' + (borderStyle === 'solid' ? ' selected' : '') + '>实线</option>' +
          '<option value="dashed"' + (borderStyle === 'dashed' ? ' selected' : '') + '>虚线</option>' +
          '<option value="dotted"' + (borderStyle === 'dotted' ? ' selected' : '') + '>点线</option>' +
        '</select>' +
      '</div>' +
      '<div class="fprop-align-content">' +
        '<div class="fprop-stroke-w">' +
          icon('lineWidth') +
          '<input type="number" data-bind="' + prefix + '.borderWidth" data-px="1" min="0" max="16" value="' + borderWidth + '">' +
          '<span class="unit">px</span>' +
        '</div>' +
        '<button type="button" class="fprop-icon-btn is-active" title="统一描边">' +
          icon('boxSquare') +
        '</button>' +
      '</div>' +
    '</div>';

    // 相邻描边合并（卡片特有）
    if (opts.hasMerge) {
      sHtml += '<div class="fprop-align-row fprop-align-row--between" style="margin-top:10px">' +
        '<span class="flabel" style="margin:0;font-size:12px;color:var(--ui-text-2)">相邻的描边合并</span>' +
        sw(prefix + '.merge', bgObj.merge) +
      '</div>';
    }

    }

    // 4. 圆角（如果启用，放在内边距上方；容器背景默认无圆角）
    if (opts.hasCorner !== false && prefix !== 'container' && !opts.onlyPad) {
      if (!opts.cornerNoLabel) {
        sHtml += '<div class="fprop-header-row" style="margin-top:12px">' +
          '<span class="fprop-header-title">' + (opts.cornerLabel || '圆角') + '</span>' +
          '<span class="dim-unit-tag">' +
            '<select class="funit dim-unit-select" data-bind="unit" title="单位">' +
              '<option value="px"' + (curUnit === 'px' ? ' selected' : '') + '>px</option>' +
              '<option value="rem"' + (curUnit === 'rem' ? ' selected' : '') + '>rem</option>' +
            '</select>' +
            icon('chevronDown', 'dim-unit-arrow') +
          '</span>' +
        '</div>' + '';
      }
      sHtml += '<div class="fprop-align-row">' +
        '<div class="fprop-align-label">' +
          '<div class="fprop-icon-tabs">' +
            '<button type="button" class="' + (rMode === 'uni' ? 'is-on' : '') + '" data-act="dim-mode" data-bind="' + prefix + '.radiusMode" data-value="uni" title="统一圆角">' +
              icon('cornerAll') +
            '</button>' +
            '<button type="button" class="' + (rMode === 'ind' ? 'is-on' : '') + '" data-act="dim-mode" data-bind="' + prefix + '.radiusMode" data-value="ind" title="独立圆角">' +
              icon('cornerInd') +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="fprop-align-content">' +
          (rMode === 'ind'
            ? '<div class="fprop-4grid">' +
                '<input type="number" data-bind="' + prefix + '.radiusTl" data-px="1" value="' + rTl + '" min="0" max="' + (opts.maxRadius || 64) + '" title="左上">' +
                '<input type="number" data-bind="' + prefix + '.radiusTr" data-px="1" value="' + rTr + '" min="0" max="' + (opts.maxRadius || 64) + '" title="右上">' +
                '<input type="number" data-bind="' + prefix + '.radiusBr" data-px="1" value="' + rBr + '" min="0" max="' + (opts.maxRadius || 64) + '" title="右下">' +
                '<input type="number" data-bind="' + prefix + '.radiusBl" data-px="1" value="' + rBl + '" min="0" max="' + (opts.maxRadius || 64) + '" title="左下">' +
              '</div>'
            : '<div class="fprop-num-box">' +
                '<input type="number" data-bind="' + prefix + '.radius" data-px="1" value="' + rVal + '" min="0" max="' + (opts.maxRadius || 64) + '">' +
                '<span class="fprop-num-unit">px</span>' +
              '</div>'
          ) +
        '</div>' +
      '</div>';
    }

    // 4.5 容器布局（如果启用，放在内边距上方）
    if (opts.beforePad) {
      sHtml += opts.beforePad;
    }

    // 5. 内边距（如果启用）
    if (opts.hasPad !== false) {
      if (!opts.padNoLabel) {
        sHtml += '<div class="fprop-header-row" style="margin-top:12px">' +
          '<span class="fprop-header-title">' + (opts.padLabel || '内边距') + '</span>' +
          '<span class="dim-unit-tag">' +
            '<select class="funit dim-unit-select" data-bind="unit" title="单位">' +
              '<option value="px"' + (curUnit === 'px' ? ' selected' : '') + '>px</option>' +
              '<option value="rem"' + (curUnit === 'rem' ? ' selected' : '') + '>rem</option>' +
            '</select>' +
            icon('chevronDown', 'dim-unit-arrow') +
          '</span>' +
        '</div>' + '';
      }
      sHtml += '<div class="fprop-align-row">' +
        '<div class="fprop-align-label">' +
          '<div class="fprop-icon-tabs">' +
            '<button type="button" class="' + (pMode === 'uni' ? 'is-on' : '') + '" data-act="dim-mode" data-bind="' + prefix + '.padMode" data-value="uni" title="统一内边距">' +
              icon('paddingAll') +
            '</button>' +
            '<button type="button" class="' + (pMode === 'ind' ? 'is-on' : '') + '" data-act="dim-mode" data-bind="' + prefix + '.padMode" data-value="ind" title="独立内边距">' +
              icon('paddingInd') +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="fprop-align-content">' +
          (pMode === 'ind'
            ? '<div class="fprop-4grid">' +
                '<input type="number" data-bind="' + prefix + '.padT" data-px="1" value="' + pT + '" min="0" max="' + (opts.maxPad || 64) + '" title="上">' +
                '<input type="number" data-bind="' + prefix + '.padR" data-px="1" value="' + pR + '" min="0" max="' + (opts.maxPad || 64) + '" title="右">' +
                '<input type="number" data-bind="' + prefix + '.padB" data-px="1" value="' + pB + '" min="0" max="' + (opts.maxPad || 64) + '" title="下">' +
                '<input type="number" data-bind="' + prefix + '.padL" data-px="1" value="' + pL + '" min="0" max="' + (opts.maxPad || 64) + '" title="左">' +
              '</div>'
            : '<div class="fprop-num-box">' +
                '<input type="number" data-bind="' + prefix + '.pad" data-px="1" value="' + pVal + '" min="0" max="' + (opts.maxPad || 64) + '">' +
                '<span class="fprop-num-unit">px</span>' +
              '</div>'
          ) +
        '</div>' +
      '</div>';
    }

    // 5.1 外边距（如果在图片风格等启用）
    if (opts.hasMargin) {
      var mMode = bgObj.marginMode || 'uni';
      var mVal = bgObj.margin != null ? toDisplay(bgObj.margin) : 0;
      var mT = bgObj.marginT != null ? toDisplay(bgObj.marginT) : mVal;
      var mR = bgObj.marginR != null ? toDisplay(bgObj.marginR) : mVal;
      var mB = bgObj.marginB != null ? toDisplay(bgObj.marginB) : mVal;
      var mL = bgObj.marginL != null ? toDisplay(bgObj.marginL) : mVal;

      sHtml += '<div class="fprop-header-row" style="margin-top:12px">' +
        '<span class="fprop-header-title">' + (opts.marginLabel || '外边距') + '</span>' +
        '<span class="dim-unit-tag">' +
          '<select class="funit dim-unit-select" data-bind="unit" title="单位">' +
            '<option value="px"' + (curUnit === 'px' ? ' selected' : '') + '>px</option>' +
            '<option value="rem"' + (curUnit === 'rem' ? ' selected' : '') + '>rem</option>' +
          '</select>' +
          icon('chevronDown', 'dim-unit-arrow') +
        '</span>' +
      '</div>' +
      '<div class="fprop-align-row">' +
        '<div class="fprop-align-label">' +
          '<div class="fprop-icon-tabs">' +
            '<button type="button" class="' + (mMode === 'uni' ? 'is-on' : '') + '" data-act="dim-mode" data-bind="' + prefix + '.marginMode" data-value="uni" title="统一外边距">' +
              icon('marginAll') +
            '</button>' +
            '<button type="button" class="' + (mMode === 'ind' ? 'is-on' : '') + '" data-act="dim-mode" data-bind="' + prefix + '.marginMode" data-value="ind" title="独立外边距">' +
              icon('marginInd') +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="fprop-align-content">' +
          (mMode === 'ind'
            ? '<div class="fprop-4grid">' +
                '<input type="number" data-bind="' + prefix + '.marginT" data-px="1" value="' + mT + '" min="0" max="' + (opts.maxMargin || 64) + '" title="上">' +
                '<input type="number" data-bind="' + prefix + '.marginR" data-px="1" value="' + mR + '" min="0" max="' + (opts.maxMargin || 64) + '" title="右">' +
                '<input type="number" data-bind="' + prefix + '.marginB" data-px="1" value="' + mB + '" min="0" max="' + (opts.maxMargin || 64) + '" title="下">' +
                '<input type="number" data-bind="' + prefix + '.marginL" data-px="1" value="' + mL + '" min="0" max="' + (opts.maxMargin || 64) + '" title="左">' +
              '</div>'
            : '<div class="fprop-num-box">' +
                '<input type="number" data-bind="' + prefix + '.margin" data-px="1" value="' + mVal + '" min="0" max="' + (opts.maxMargin || 64) + '">' +
                '<span class="fprop-num-unit">px</span>' +
              '</div>'
          ) +
        '</div>' +
      '</div>';
    }

    // 6. 投影（卡片 / 容器特有）
    if (opts.hasShadow) {
      sHtml += shadowCtl(prefix + '.shadow');
    }

    // 7. 文案跟随版心（轮播主层）
    if (opts.hasFollowContent) {
      sHtml += '<div class="fprop-align-row fprop-align-row--between" style="margin-top:10px">' +
        '<span class="flabel" style="margin:0;font-size:12px;color:var(--ui-text-2)">文案跟随版心</span>' +
        sw(prefix + '.followContent', followContent) +
      '</div>';
    }

    sHtml += '</div>';
    return sHtml;
  }

  function layoutPanel() {
    var state = ED.state, ui = ED.ui;
    var s = state;
    var m = MODES[s.structure];
    var body;

    if (s.structure === 'm5') {
      var body = '';

      if (ui.m5tab === 'list') {
        /* 内部列表：无需独立设置，统一跟随全局排版 */
        var curLayout = s.layout;
        var lPrefix = 'layout';
        /* 轮播列表 · 内部列表：列数设置 ➔ 图文布局 ➔ 容器对齐 ➔ 图文对齐 ➔ 宽度 ➔ 列中间距 ➔ 文字背景 */
        body += row(label('列数设置')) + select(lPrefix + '.listColumns', curLayout.listColumns || 3, [
          { v: 1, l: '1列' },
          { v: 2, l: '2列' },
          { v: 3, l: '3列' },
          { v: 4, l: '4列' }
        ]);
        body += row(label('图文布局')) + select(lPrefix + '.listItemDir', curLayout.listItemDir || 'tb', [
          { v: 'tb', l: '上图下文' },
          { v: 'bt', l: '下图上文' },
          { v: 'lr', l: '左图右文' },
          { v: 'rl', l: '右图左文' }
        ]);
        body += alignDualField('容器对齐',
          lPrefix + '.listAlign', curLayout.listAlign || 'start', [
            { v: 'start', icon: 'alignBoxLeft' },
            { v: 'center', icon: 'alignBoxCenter' },
            { v: 'end', icon: 'alignBoxRight' }
          ],
          lPrefix + '.valign', curLayout.valign || 'center', [
            { v: 'start', icon: 'alignBoxTop' },
            { v: 'center', icon: 'alignBoxMiddle' },
            { v: 'end', icon: 'alignBoxBottom' }
          ],
          true /* 上中下对齐禁用（内部列表用「图文垂直对齐」） */
        );
        body += row(label('图文对齐')) + seg(lPrefix + '.listItemAlign', curLayout.listItemAlign || 'left', [
          { v: 'left', icon: 'alignLeft' }, { v: 'center', icon: 'alignCenter' }, { v: 'right', icon: 'alignRight' }
        ], 'fseg--wide');
        body += row(label('图文垂直对齐')) + seg(lPrefix + '.listItemVAlign', curLayout.listItemVAlign || 'center', [
          { v: 'top', icon: 'alignBoxTop' },
          { v: 'center', icon: 'alignBoxMiddle' },
          { v: 'bottom', icon: 'alignBoxBottom' }
        ], 'fseg--wide');
        body += row('<span class="flabel">宽度' + widthTipBadge() + '</span>') + range(lPrefix + '.listWidth', curLayout.listWidth != null ? curLayout.listWidth : 100, 30, 100, 1, '%');
        body += dimCtl({ label: '列中间距', field: lPrefix + '.listGap', modeBind: lPrefix + '.listGapMode', type: 'gap', min: 0, max: 48 });
        body += fpropBgStrokeSection('文字背景', lPrefix + '.listTextBg', { hasFollowContent: false, streamlined: true });
        return body;
      }

      /* 轮播列表：支持每页独立设置（独立设置开关仅在本 tab 提供） */
      var slideIdx = Math.max(0, Math.min(ui.sel || 0, s.items.length - 1));
      var currentSlide = s.items[slideIdx] || s.items[0] || {};
      var isCustom = !!currentSlide.customLayout;
      var curLayout = (isCustom && currentSlide.layout) ? currentSlide.layout : s.layout;
      var lPrefix = isCustom ? ('items.' + slideIdx + '.layout') : 'layout';

      var tipText = '开启后，下方排版仅对当前轮播图生效；关闭则跟随全局统一排版';

      body += '<div class="frow fprop-custom-switch-row">' +
        '<div style="display:flex;align-items:center;gap:6px;">' +
          '<span class="flabel fprop-switch-title" style="margin:0;font-size:12.5px;font-weight:600;color:var(--ui-text)">独立设置</span>' +
          '<span class="fprop-info-badge" data-tip="' + esc(tipText) + '">' +
            icon('info') +
          '</span>' +
        '</div>' +
        sw('items.' + slideIdx + '.customLayout', isCustom) +
      '</div>';

      /* 轮播列表 · 轮播主层：容器对齐 ➔ 文案对齐 ➔ 宽度 ➔ 文字间距 ➔ 文字背景 */
      var m5HAlign = curLayout.align || 'start';
      var m5VAlign = curLayout.valign || 'center';
      body += alignDualField('容器对齐',
        lPrefix + '.align', m5HAlign, [
          { v: 'start', icon: 'alignBoxLeft' },
          { v: 'center', icon: 'alignBoxCenter' },
          { v: 'end', icon: 'alignBoxRight' }
        ],
        lPrefix + '.valign', m5VAlign, [
          { v: 'start', icon: 'alignBoxTop' },
          { v: 'center', icon: 'alignBoxMiddle' },
          { v: 'end', icon: 'alignBoxBottom' }
        ]
      );
      body += row(label('文案对齐')) + seg(lPrefix + '.textAlign', curLayout.textAlign || 'left', [
        { v: 'left', icon: 'alignLeft' }, { v: 'center', icon: 'alignCenter' }, { v: 'right', icon: 'alignRight' }
      ], 'fseg--wide');
      body += row('<span class="flabel">宽度' + widthTipBadge() + '</span>') + range(lPrefix + '.contentWidth', curLayout.contentWidth || curLayout.width || 54, 30, 100, 1, '%');
      body += dimCtl({ label: '文字间距', field: lPrefix + '.gap', modeBind: lPrefix + '.gapMode', type: 'gap', min: 0, max: 48 });
      body += fpropBgStrokeSection('文字背景', lPrefix + '.textBg', { hasFollowContent: true, streamlined: true });
      return body;
    }

    if (s.structure === 'm1') {
      /* 双排列表：图文布局 ➔ 列数设置 ➔ 图文对齐/文案对齐 ➔ 上下对齐 ➔ 列中间距 ➔ 图文比例 */
      body = row(label('图文布局')) + select('layout.imgText', s.layout.imgText, [
        { v: 'tb', l: '上图下文' },
        { v: 'bt', l: '下图上文' },
        { v: 'lr', l: '左图右文' },
        { v: 'rl', l: '右图左文' },
        { v: 'inner', l: '图片靠内' },
        { v: 'outer', l: '图片靠外' }
      ]);
      body += row(label('列数设置')) + select('layout.columns', s.layout.columns || (s.layout.dir === 'h' ? 4 : 2), [
        { v: 1, l: '1列' },
        { v: 2, l: '2列' },
        { v: 3, l: '3列' },
        { v: 4, l: '4列' }
      ]);
      var vert = isVert(s);
      if (vert) {
        body += row(label('图文对齐')) + seg('layout.imgAlignX', s.layout.imgAlignX, [
          { v: 'left', icon: 'alignLeft' }, { v: 'center', icon: 'alignCenter' }, { v: 'right', icon: 'alignRight' }
        ], 'fseg--wide');
      } else {
        body += row(label('文案对齐')) + seg('layout.textAlign', s.layout.textAlign, [
          { v: 'left', icon: 'alignLeft' }, { v: 'center', icon: 'alignCenter' }, { v: 'right', icon: 'alignRight' }
        ], 'fseg--wide');
      }
      body += row(label('上下对齐')) + seg('layout.valign', s.layout.valign, [
        { v: 'top', l: '上' }, { v: 'center', l: '中' }, { v: 'bottom', l: '下' }
      ], 'fseg--wide');
      body += dimCtl({ label: '列中间距', field: 'layout.gap', modeBind: 'layout.gapMode', type: 'gap', min: 0, max: 80 });
      body += '<div class="frow" style="margin-top:14px"><span class="flabel" style="font-weight:600;color:#1f2328">图文比例</span></div>';
      body += row(label('主内容') + range('layout.mainRatio', s.layout.mainRatio, 1, 12, 1, ''));
      body += row(label('内部列表') + range('layout.listRatio', s.layout.listRatio, 1, 12, 1, ''));
      var horiz = isHoriz(s);
      if (horiz) {
        body += row(label('图标') + range('layout.iconRatio', s.layout.iconRatio, 1, 6, 1, ''));
        body += row(label('文字') + range('layout.textRatio', s.layout.textRatio, 1, 12, 1, ''));
      }
      /* 双排列表：主内容下不需要文案设置，内部列表才需要 */
      if (ui.m1tab === 'list') {
        body += fpropBgStrokeSection('文案设置', 'layout.textBg', { hasFollowContent: false, maxPad: 48 });
      }
      return body;
    }

    if (s.structure === 'm4') {
      /* 复合列表：列表布局 ➔ 列数设置 ➔ 容器对齐 ➔ 文案对齐 ➔ 宽度 ➔ 列中间距 ➔ 文字背景 */
      body = row(label('列表布局')) + select('layout.mode', s.layout.mode, m.options);
      if (s.layout.mode === 'grid') {
        body += row(label('列数设置')) + select('layout.columns', s.layout.columns || 3, [
          { v: 1, l: '1列' },
          { v: 2, l: '2列' },
          { v: 3, l: '3列' },
          { v: 4, l: '4列' }
        ]);
      }
      body += row(label('容器对齐')) + seg('layout.align', s.layout.align, [
        { v: 'start', icon: 'alignLeft' }, { v: 'center', icon: 'alignCenter' }, { v: 'end', icon: 'alignRight' }
      ], 'fseg--wide');
      body += row(label('文案对齐')) + seg('layout.textAlign', s.layout.textAlign, [
        { v: 'left', icon: 'alignLeft' }, { v: 'center', icon: 'alignCenter' }, { v: 'right', icon: 'alignRight' }
      ], 'fseg--wide');
      body += row(label('宽度')) + range('layout.width', s.layout.width, 30, 100, 1, '%');
      body += dimCtl({ label: '列中间距', field: 'layout.gap', modeBind: 'layout.gapMode', type: 'gap', min: 0, max: 80 });
      body += fpropBgStrokeSection('文字背景', 'layout.textBg', { hasFollowContent: false, maxPad: 48 });
      return body;
    }

    /* m2 / m3 等其他列表组件：列表布局 ➔ 图文布局(m2) ➔ 容器对齐 ➔ 文案对齐 ➔ 宽度 ➔ 文案设置 */
    body = row(label(m.label)) + select('layout.mode', s.layout.mode, m.options);
    if (s.structure === 'm2') {
      body += row(label('图文位置') + sw('layout.reverse', s.layout.reverse));
    }
    body += row(label('容器对齐')) + seg('layout.align', s.layout.align, [
      { v: 'start', icon: 'alignLeft' }, { v: 'center', icon: 'alignCenter' }, { v: 'end', icon: 'alignRight' }
    ], 'fseg--wide');
    body += row(label('文案对齐')) + seg('layout.textAlign', s.layout.textAlign, [
      { v: 'left', icon: 'alignLeft' }, { v: 'center', icon: 'alignCenter' }, { v: 'right', icon: 'alignRight' }
    ], 'fseg--wide');
    body += row(label('宽度')) + range('layout.width', s.layout.width, 30, 100, 1, '%');

    var textBgBind = 'layout.textBg';
    if (s.structure === 'm2') {
      /* 单排列表：主内容 -> layout.textBg，内部列表 -> layout.listTextBg */
      textBgBind = (ui.m2tab === 'list') ? 'layout.listTextBg' : 'layout.textBg';
    } else if (s.structure === 'm3') {
      /* 多排列表：主内容 -> layout.textBg，内部列表1 -> layout.listTextBg，内部列表2 -> layout.list2TextBg */
      if (ui.m3tab === 'list2' || ui.col === 2) {
        textBgBind = 'layout.list2TextBg';
      } else if (ui.m3tab === 'list1' || ui.col === 1) {
        textBgBind = 'layout.listTextBg';
      } else {
        textBgBind = 'layout.textBg';
      }
    }
    body += fpropBgStrokeSection('文案设置', textBgBind, { hasFollowContent: false, maxPad: 48 });
    return body;
  }


  function bgPanel() {
    var body = fpropBgStrokeSection('卡片背景', 'card', {
      hasMerge: true,
      hasShadow: true,
      maxPad: 48,
      marginTop: 4
    });
    body += fpropBgStrokeSection('容器背景', 'container', {
      hasShadow: true,
      maxPad: 96,
      marginTop: 22
    });
    return body;
  }


  function imgPanel(opts) {
    var state = ED.state;
    opts = opts || {};
    var bind = opts.bind || 'img';
    var g = getPath(bind) || state.img;
    var body = row(label('图片比例')) + select(bind + '.ratio', g.ratio, [
      { v: 'none', l: '无（跟随原图）' },
      { v: '1:1', l: '1 : 1' }, { v: '4:3', l: '4 : 3' },
      { v: '16:9', l: '16 : 9' }, { v: '3:4', l: '3 : 4' }
    ]) +
      row(label('图片效果')) + select(bind + '.effect', g.effect, [
        { v: 'none', l: '原图' }, { v: 'gray', l: '黑白' },
        { v: 'blur', l: '柔化' }, { v: 'zoom', l: '放大裁切' }
      ]);
    if (!opts.noAlign) {
      body += row(label('图片对齐')) + seg(bind + '.align', g.align, [
        { v: 'left', icon: 'alignLeft' }, { v: 'center', icon: 'alignCenter' }, { v: 'right', icon: 'alignRight' }
      ], 'fseg--wide');
    }

    if (!opts.main) {
      /* 图片风格背景描边：同步使用全局最新的圆角、背景、描边、内边距、外边距规范 */
      body += fpropBgStrokeSection('背景描边', bind, { maxRadius: 48, maxPad: 40, marginTop: 14, hasMargin: true });

      /* 开启蒙层：图片上叠黑色半透明遮罩，开启后再给透明度滑杆 + 数值 */
      var m = g.mask || {};
      var on = !!m.on;
      body += row(label('开启蒙层') + sw(bind + '.mask.on', on)) +
        (on
          ? row(label('蒙层透明度')) + '<div class="frow">' +
              range(bind + '.mask.opacity', m.opacity != null ? m.opacity : 0.3, 0, 1, 0.05, '') +
            '</div>'
          : '');
    }
    return body;
  }


  function videoPanel() {
    var state = ED.state;
    var v = state.video;
    return row(label('视频比例')) + select('video.ratio', v.ratio, [
      { v: '无', l: '无' }, { v: '16:9', l: '16 : 9' }, { v: '1:1', l: '1 : 1' }, { v: '9:16', l: '9 : 16' }
    ]) +
      row(label('播放方式')) + select('video.playMode', v.playMode, [
        { v: '点击播放', l: '点击播放' }, { v: '悬停播放', l: '悬停播放' }, { v: '弹窗播放', l: '弹窗播放' }
      ]) +
      row(label('循环播放') + sw('video.loop', v.loop)) +
      row(label('静音播放') + sw('video.muted', v.muted)) +
      row(label('自动播放') + sw('video.autoplay', v.autoplay)) +
      row(label('显示播放图标') + sw('video.icon', v.icon)) +
      row(label('显示控件') + sw('video.controls', v.controls)) +
      row(label('播放时隐藏文字和按钮') + sw('video.hideText', v.hideText)) +
      row(label('开启蒙层') + sw('video.mask', v.mask))
  }


  function carouselPanel() {
    var state = ED.state;
    var c = state.carousel;
    if (state.structure === 'm5') {
      /* 轮播列表本身就是轮播：不提供「是否轮播」，改为「自动播放」 */
      return row(label('循环播放') + sw('carousel.loop', c.loop)) +
        row(label('显示切换箭头') + sw('carousel.arrows', c.arrows)) +
        row(label('显示轮播分页') + sw('carousel.dots', c.dots)) +
        row(label('自动播放') + sw('carousel.auto', c.auto)) +
        row(label('轮播间隔(毫秒)')) +
        '<div class="frow">' + range('carousel.interval', c.interval, 1000, 10000, 500, 'ms') + '</div>';
    }
    return row(label('是否轮播') + sw('carousel.on', c.on)) +
      row(label('循环播放') + sw('carousel.loop', c.loop)) +
      row(label('显示切换箭头') + sw('carousel.arrows', c.arrows)) +
      row(label('显示轮播分页') + sw('carousel.dots', c.dots)) +
      row(label('轮播间隔(毫秒)')) +
      '<div class="frow">' + range('carousel.interval', c.interval, 1000, 10000, 500, 'ms') + '</div>'
  }


  function seoPanel() {
    var state = ED.state;
    var s = state.seo;
    return row(label('ALT 标签') + sw('seo.alt', s.alt)) +
      inp('seo.altText', s.altText, '图片替代文本') +
      row(label('标题属性') + sw('seo.titleAttr', s.titleAttr)) +
      inp('seo.titleText', s.titleText, '鼠标悬停提示');
  }


  /* 宽度提示（!）：宽度固定使用 % 单位，避免内部溢出外层 */
  function widthTipBadge() {
    return '<span class="fprop-info-badge" data-tip="建议使用%单位，避免内部列表内容超出外层">' +
      icon('info') + '</span>';
  }

  /* 可拖动排序的组件行：左侧把手 + 名称，右侧显隐开关（可选） */
  var SORT_LABELS = {
    subtitle: '副标题', title: '标题', intro: '简介', list: '内部列表', para: '文本', button: '按钮',
    icon: '图片'
  };
  function sortRow(listKey, key, withSwitch, bindPrefix, on, opts) {
    opts = opts || {};
    return '<div class="frow sortable-row' + (opts.sub ? ' sortable-row--sub' : '') + '" draggable="true"' +
      ' data-sort-list="' + listKey + '" data-sort-key="' + key + '"' +
      ' data-sort-level="' + (opts.sub ? 'child' : 'block') + '">' +
      '<span class="sortable-main">' +
        '<span class="sortable-handle" title="拖动排序">' + icon('dragDots') + '</span>' +
        '<span class="flabel">' + (opts.label || SORT_LABELS[key] || key) + '</span>' +
      '</span>' +
      (withSwitch ? sw(bindPrefix + '.' + key, on !== false) : '') +
    '</div>';
  }

  /* 存档里的排序数组可能缺项（历史版本），补齐后再渲染 */
  function completeOrder(list, all) {
    var out = (Array.isArray(list) ? list : []).filter(function (k) { return all.indexOf(k) >= 0; });
    all.forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); });
    return out;
  }

  function showPanel() {
    var state = ED.state, ui = ED.ui;
    var device = ui.device || 'pc';
    var prefix = device === 'pc' ? 'show' : (device === 'tablet' ? 'showTablet' : 'showMobile');
    var s = (device === 'pc' ? state.show : (state[prefix] || {})) || {};

    /* 三端设备切换（PC / 平板 / 移动），分别配置各端显隐 */
    var devs = [['pc', 'monitor', 'PC'], ['tablet', 'tablet', '平板'], ['mobile', 'mobileDevice', '移动']];
    var switchRow = '<div class="frow"><div class="fseg fseg--wide fseg-device">' +
      devs.map(function (d) {
        return '<button type="button" data-act="device" data-value="' + d[0] + '"' +
          (device === d[0] ? ' class="is-on"' : '') + ' title="' + d[2] + '">' + icon(d[1]) + '</button>';
      }).join('') + '</div></div>';

    var isM5 = state.structure === 'm5';
    var isInner = isM5 && ui.m5tab === 'list';

    /* 内部列表 Tab：图片(图标) / 标题 / 简介 可拖动排序 + 显隐开关 */
    if (isInner) {
      var lo = state.listOrder = completeOrder(state.listOrder, ['icon', 'title', 'intro']);
      var ls = state.listShow || (state.listShow = { icon: true, title: true, intro: true });
      return switchRow + lo.map(function (k) {
        return sortRow('listOrder', k, true, 'listShow', ls[k]);
      }).join('');
    }

    /* 轮播列表 Tab：两级排序
       顶层：文案组(text) / 内部列表(list) / 按钮(button)
       文案组内部：副标题 / 标题 / 简介（仅组内互换） */
    var bo = state.blockOrder = completeOrder(state.blockOrder, ['text', 'list', 'para', 'button']);
    /* 旧存档：缺少「文本」时插到「内部列表」下方 */
    if (bo.indexOf('para') < 0) {
      var li2 = bo.indexOf('list');
      bo.splice(li2 >= 0 ? li2 + 1 : bo.length, 0, 'para');
    }
    var to = state.textOrder = completeOrder(state.textOrder, ['subtitle', 'title', 'intro']);
    var BLOCK_LABEL = { text: '文案组', list: '内部列表', para: '文本', button: '按钮' };

    var rows = bo.map(function (b) {
      if (b === 'text') {
        return '<div class="sortgroup" data-sort-group="text">' +
          '<div class="sortgroup__head" draggable="true" data-sort-list="blockOrder"' +
            ' data-sort-key="text" data-sort-level="block">' +
            '<span class="sortable-handle" title="拖动排序（整组）">' + icon('dragDots') + '</span>' +
            '<span class="sortgroup__name">文案组</span>' +
            '<span class="sortgroup__badge">整体排序</span>' +
          '</div>' +
          '<div class="sortgroup__body">' +
            to.map(function (k) {
              return sortRow('textOrder', k, true, prefix, s[k], { sub: true });
            }).join('') +
          '</div>' +
        '</div>';
      }
      return sortRow('blockOrder', b, true, prefix, s[b], { label: BLOCK_LABEL[b] });
    }).join('');
    return switchRow + rows;
  }


  /* 动画 Tab：数字递增效果（对照截图） */
  function motionPanel() {
    var state = ED.state;
    var m = state.motion || {};
    return row(label('数字递增效果') +
        '<span class="fprop-info-badge" data-tip="数字类内容（如价格、数量、统计数据）按递增动画展示">' +
          icon('info') +
        '</span>') +
      select('motion.countUp', m.countUp || 'none', [
        { v: 'none', l: '无' },
        { v: 'up', l: '递增' },
        { v: 'down', l: '递减' }
      ]);
  }


  /* 预设 Tab：组件库「banner轮播」三套主题卡片（浅色 / 米色 / 深色） */
  var BANNER_PRESETS = [
    {
      id: 'banner-light', theme: 'light',
      apply: {
        container: { bgOn: true, bg: '#ffffff' },
        layout: { textAlign: 'left', align: 'start', valign: 'center' },
        text: { button: { on: true, icon: 'none', theme: 'dark', scheme: 'dark', type: 'primary' } },
        img: { mask: { on: false, opacity: 0.3 } }
      }
    },
    {
      id: 'banner-cream', theme: 'cream',
      apply: {
        container: { bgOn: true, bg: '#f3f1dc' },
        layout: { textAlign: 'left', align: 'start', valign: 'center' },
        text: { button: { on: true, icon: 'none', theme: 'dark', scheme: 'dark', type: 'primary' } },
        img: { mask: { on: false, opacity: 0.3 } }
      }
    },
    {
      id: 'banner-dark', theme: 'dark',
      apply: {
        container: { bgOn: true, bg: '#14231a' },
        layout: { textAlign: 'left', align: 'start', valign: 'center' },
        text: { button: { on: true, icon: 'none', theme: 'light', scheme: 'white', type: 'primary' } },
        img: { mask: { on: false, opacity: 0.3 } }
      }
    }
  ];

  function presetPanel() {
    var state = ED.state;
    return '<div class="presets presets--banner">' + BANNER_PRESETS.map(function (p) {
      return '<button class="ed-tpl is-' + p.theme + (state.preset === p.id ? ' is-sel' : '') +
          '" data-act="preset" data-id="' + p.id + '" style="min-height:104px">' +
        '<span class="tpl-hero">' +
          '<span class="tpl-eyebrow">TRENDING</span>' +
          '<span class="tpl-title">Your Wardrobe Base</span>' +
          '<span class="tpl-textline"></span>' +
          '<span class="tpl-pill">Explore</span>' +
        '</span>' +
      '</button>';
    }).join('') + '</div>';
  }


  ED.BANNER_PRESETS = BANNER_PRESETS;
  ED.btnPopPanel = btnPopPanel;
  ED.STRIP = STRIP;
  ED.itemsSection = itemsSection;
  ED.videoSection = videoSection;
  ED.textSection = textSection;
  ED.buttonSection = buttonSection;
  ED.linkSection = linkSection;
  ED.moreSection = moreSection;
  ED.layoutPanel = layoutPanel;
  ED.bgPanel = bgPanel;
  ED.imgPanel = imgPanel;
  ED.videoPanel = videoPanel;
  ED.carouselPanel = carouselPanel;
  ED.seoPanel = seoPanel;
  ED.showPanel = showPanel;
  ED.motionPanel = motionPanel;
  ED.presetPanel = presetPanel;
  ED.fpropBgStrokeSection = fpropBgStrokeSection;
  ED.alignDualField = alignDualField;
})();
