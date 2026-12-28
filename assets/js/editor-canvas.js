/* =========================================================
   editor-canvas.js — 编辑页画布：由 state 驱动渲染四种结构
   结构4（复合图片列表）为完整实现；结构1/2/3 复用变体库的
   布局与类名，只把文案与列表项换成 state 里的数据。
   ========================================================= */
(function () {
  'use strict';

  var icon = window.icon;
  var D = window.DATA;

  /* ---------- 小工具 ---------- */
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  function hexToRgb(hex) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (h.length < 6) return null;
    var n = parseInt(h.slice(0, 6), 16);
    if (isNaN(n)) return null;
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function isDark(hex) {
    var c = hexToRgb(hex);
    if (!c) return true;
    return (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) < 140;
  }
  function shadowCss(sh) {
    if (!sh || !sh.on) return 'none';
    return (sh.x || 0) + 'px ' + (sh.y || 0) + 'px ' + (sh.blur || 0) + 'px ' + (sh.spread || 0) + 'px rgba(0,0,0,.32)';
  }
  function style(obj) {
    return Object.keys(obj)
      .filter(function (k) { return obj[k] !== '' && obj[k] != null; })
      .map(function (k) { return k + ':' + obj[k]; })
      .join(';');
  }

  /* ---- 单位（px/rem）与 统一/独立 尺寸输出 ---- */
  function dimVal(s, v) {
    var n = Number(v) || 0;
    if (s.unit === 'rem') n = n / 16;
    return (Math.round(n * 100) / 100) + (s.unit === 'rem' ? 'rem' : 'px');
  }
  function padCSS(s, o, f) {
    if (!o) return '0';
    f = f || 'pad';
    if ((o[f + 'Mode'] || 'uni') === 'ind') {
      return [o[f + 'T'], o[f + 'R'], o[f + 'B'], o[f + 'L']].map(function (v) { return dimVal(s, v || 0); }).join(' ');
    }
    return dimVal(s, o[f]);
  }
  function marginCSS(s, o, f) {
    if (!o) return '0';
    f = f || 'margin';
    if ((o[f + 'Mode'] || 'uni') === 'ind') {
      return [o[f + 'T'], o[f + 'R'], o[f + 'B'], o[f + 'L']].map(function (v) { return dimVal(s, v || 0); }).join(' ');
    }
    return dimVal(s, o[f]);
  }
  function radiusCSS(s, o, f) {
    if (!o) return '0';
    f = f || 'radius';
    if ((o[f + 'Mode'] || 'uni') === 'ind') {
      return [o[f + 'Tl'], o[f + 'Tr'], o[f + 'Br'], o[f + 'Bl']].map(function (v) { return dimVal(s, v || 0); }).join(' ');
    }
    return dimVal(s, o[f]);
  }
  /* 间距：统一=单值；独立= 行(row) 列(column) */
  function gapCSS(s) {
    var g = s.layout;
    if ((g.gapMode || 'uni') === 'ind') return dimVal(s, g.gapY || 0) + ' ' + dimVal(s, g.gapX || 0);
    return dimVal(s, g.gap);
  }
  function gapH(s) {
    var g = s.layout;
    return dimVal(s, (g.gapMode || 'uni') === 'ind' ? (g.gapX || 0) : g.gap);
  }

  /* ---------- 主题：浅色/深色容器时同步库内变量 ---------- */
  function themeVars(bg) {
    if (!isDark(bg)) {
      return '--ink:#14161a;--ink-soft:#2b2f37;--body:#4b5260;--muted:#7b8290;' +
        '--line:#e7e3db;--line-strong:#d6d1c7;--paper:#ffffff;--sand:#f6f2ec;--sand-deep:#eee8de;--accent:#9a7b4f;color:#14161a';
    }
    return '--ink:#f4f2ee;--ink-soft:#e3e0d9;--body:#b7bbc3;--muted:#8c919b;' +
      '--line:rgba(255,255,255,.14);--line-strong:rgba(255,255,255,.26);' +
      '--paper:transparent;--sand:rgba(255,255,255,.06);--sand-deep:rgba(255,255,255,.1);--accent:#c8a86a;color:#f4f2ee';
  }

  /* ---------- 容器 / 卡片 / 图片 样式 ---------- */
  function containerStyle(s) {
    var c = s.container;
    var bStyle = c.borderStyle || 'solid';
    return style({
      /* 关闭时不写内联 background，让配色方案（class）的背景能生效 */
      background: c.bgOn ? c.bg : '',
      'border-radius': radiusCSS(s, c, 'radius'),
      padding: padCSS(s, c, 'pad'),
      border: c.borderOn ? dimVal(s, c.borderWidth != null ? c.borderWidth : 1) + ' ' + bStyle + ' ' + c.border : '0',
      'box-shadow': shadowCss(c.shadow),
      'box-sizing': 'border-box',
      color: isDark(c.bgOn ? c.bg : '#ffffff') ? '#f4f2ee' : '#14161a'
    }) + ';' + themeVars(c.bgOn ? c.bg : '#ffffff');
  }

  function cardStyle(s) {
    var c = s.card;
    var bStyle = c.borderStyle || 'solid';
    return style({
      /* 关闭时不写内联 background，让配色方案（class）的背景能生效 */
      background: c.bgOn ? c.bg : '',
      'border-radius': radiusCSS(s, c, 'radius'),
      padding: padCSS(s, c, 'pad'),
      border: c.borderOn ? dimVal(s, c.borderWidth != null ? c.borderWidth : 1) + ' ' + bStyle + ' ' + c.border : '0',
      'box-shadow': shadowCss(c.shadow)
    });
  }

  function mediaStyle(s) {
    var g = s.img || {};
    var st = {
      'border-radius': radiusCSS(s, g, 'radius'),
      background: g.bgOn ? g.bg : 'transparent',
      border: g.borderOn ? (g.borderWidth || 1) + 'px ' + (g.borderStyle || 'solid') + ' ' + (g.border || '#d0d5dd') : '0',
      padding: padCSS(s, g, 'pad')
    };
    if (g.margin != null || g.marginMode === 'ind') {
      st.margin = marginCSS(s, g, 'margin');
    }
    if (g.ratio !== 'none') st['aspect-ratio'] = g.ratio.replace(':', '/');
    return style(st);
  }

  function iconBoxStyle(s) {
    var g = s.img || {};
    var st = {};
    if (g.bgOn) st['background-color'] = g.bg;
    if (g.borderOn) {
      st['border-width'] = (g.borderWidth != null ? g.borderWidth : 1) + 'px';
      st['border-style'] = g.borderStyle || 'solid';
      st['border-color'] = g.border || '#d0d5dd';
    } else {
      st['border'] = 'none';
    }
    if (g.radius != null || g.radiusMode === 'ind') {
      st['border-radius'] = radiusCSS(s, g, 'radius');
    }
    if (g.pad != null || g.padMode === 'ind') {
      st['padding'] = padCSS(s, g, 'pad');
    }
    if (g.margin != null || g.marginMode === 'ind') {
      st['margin'] = marginCSS(s, g, 'margin');
    }
    return style(st);
  }

  function imgStyle(s) {
    var g = s.img;
    var filters = { none: 'none', gray: 'grayscale(1)', blur: 'blur(2px) saturate(.9)', zoom: 'none' };
    var st = {
      filter: filters[g.effect] || 'none',
      transform: g.effect === 'zoom' ? 'scale(1.08)' : 'none',
      'object-position': g.align === 'left' ? 'left center' : g.align === 'right' ? 'right center' : 'center'
    };
    if (g.ratio === 'none') st.height = 'auto';
    return style(st);
  }

  /* 图片蒙层：开启后在图片上叠一层黑色半透明遮罩（透明度 0–1） */
  function imgMaskHTML(s) {
    var m = (s.img && s.img.mask) || {};
    if (!m.on) return '';
    var a = Math.max(0, Math.min(1, Number(m.opacity) || 0));
    return '<span class="ed-imgmask" style="background:rgba(8,10,12,' + (Math.round(a * 100) / 100) + ')"></span>';
  }

  /* ---------- 文案块（标题/副标题/简介/按钮） ---------- */
  /* 按钮配色（对应面板「配色方案」） */
  var BTN_PAL = {
    'red-white': { bg: '#ffffff', fg: '#14161a', border: '#e4342f', accent: '#e4342f' },
    'red-solid': { bg: '#e4342f', fg: '#ffffff', border: '0', accent: '#e4342f' },
    dark:        { bg: '#14161a', fg: '#ffffff', border: '0', accent: '#14161a' },
    white:       { bg: '#ffffff', fg: '#14161a', border: '#d0d5dd', accent: '#14161a' },
    ghost:       { bg: 'transparent', fg: '#ffffff', border: 'rgba(255,255,255,.72)', accent: '#ffffff' },
    blue:        { bg: '#1e6fff', fg: '#ffffff', border: '0', accent: '#1e6fff' }
  };

  /* 单个按钮：主按钮=实心，次按钮=描边 */
  function oneBtn(s, b, opts, isSub) {
    var key = b.scheme || 'dark';
    var pal = BTN_PAL[key] || BTN_PAL['red-white'];
    var lightBg = !isDark(s.container.bgOn ? s.container.bg : '#ffffff');
    /* 浅色容器上的白字描边按钮会看不见，自动换成深色（浮在图片上时跳过） */
    if (!opts.onImage && lightBg && key === 'ghost') { key = 'dark'; pal = BTN_PAL.dark; }
    var type = b.type || (isSub ? 'secondary' : 'primary');
    var st;
    if (type === 'text') {
      st = 'background:transparent;border:0;color:' + pal.accent + ';padding:4px 2px;';
    } else if (type === 'secondary') {
      st = 'background:transparent;border:1px solid ' + pal.accent + ';color:' + pal.accent + ';';
    } else {
      st = 'background:' + pal.bg + ';color:' + pal.fg + ';' +
        (pal.border !== '0' ? 'border:1px solid ' + pal.border + ';' : 'border:0;');
    }

    /* 按钮风格设置（弹窗）覆盖 */
    var bc = b.btnCfg || {};
    if (bc.align === 'center') st += 'margin-left:auto;margin-right:auto;';
    else if (bc.align === 'right') st += 'margin-left:auto;';
    if (bc.fontSize) st += 'font-size:' + Number(bc.fontSize) + 'px;';
    if (bc.color) st += 'color:' + bc.color + ';';
    if (bc.fontFamily) st += 'font-family:' + bc.fontFamily + ';';
    var fwMap = { regular: 400, medium: 500, bold: 700 };
    var fw = Number(bc.fontWeight);
    if (isNaN(fw)) fw = fwMap[bc.fontWeight] || 400;
    if (bc.bold) fw = 700;
    st += 'font-weight:' + fw + ';';
    if (bc.italic) st += 'font-style:italic;';
    if (bc.underline) st += 'text-decoration:underline;';
    if (bc.textCase === 'uppercase') st += 'text-transform:uppercase;';
    else if (bc.textCase === 'capitalize') st += 'text-transform:capitalize;';
    if (bc.textAlign === 'center') st += 'text-align:center;';
    else if (bc.textAlign === 'right') st += 'text-align:right;';
    if (bc.letterSpacing != null && Number(bc.letterSpacing) !== 0) st += 'letter-spacing:' + Number(bc.letterSpacing) + 'em;';
    if (bc.lineHeight != null) st += 'line-height:' + Number(bc.lineHeight) + ';';
    if (bc.bgOn) st += 'background:' + bc.bg + ';';
    if (bc.borderOn) {
      st += 'border:' + (bc.borderWidth || 1) + 'px ' + (bc.borderStyle || 'solid') + ' ' + (bc.border || '#14161a') + ';';
    }
    if (bc.radius) st += 'border-radius:' + Number(bc.radius) + 'px;';
    if ((bc.padMode || 'uni') === 'ind') {
      st += 'padding:' + [bc.padT, bc.padR, bc.padB, bc.padL].map(function (v) { return Number(v || 0) + 'px'; }).join(' ') + ';';
    } else if (bc.pad) {
      st += 'padding:' + Number(bc.pad) + 'px;';
    }
    if (bc.shadow && bc.shadow.on) st += 'box-shadow:' + shadowCss(bc.shadow) + ';';
    if (bc.textShadow && bc.textShadow.on) {
      st += 'text-shadow:' + (Number(bc.textShadow.x) || 0) + 'px ' + (Number(bc.textShadow.y) || 0) + 'px ' +
        (Number(bc.textShadow.blur) || 0) + 'px rgba(0,0,0,' + (Number(bc.textShadow.spread) ? 1 : .32) + ');';
    }

    /* 图标风格设置（弹窗） */
    var icc = b.iconCfg || {};
    var ics = '';
    if (icc.gap != null) st += 'gap:' + Number(icc.gap) + 'rem;';
    if (icc.size) ics += 'font-size:' + Number(icc.size) + 'em;';
    if (icc.color) ics += 'color:' + icc.color + ';';
    if (icc.bgOn) ics += 'background:' + icc.bg + ';';
    if (icc.borderOn) ics += 'border:' + (icc.borderWidth || 1) + 'px solid ' + (icc.border || '#14161a') + ';';
    if (icc.radius) ics += 'border-radius:' + Number(icc.radius) + 'px;';
    if (icc.pad) ics += 'padding:' + Number(icc.pad) + 'px;';
    if (icc.shadow && icc.shadow.on) ics += 'box-shadow:' + shadowCss(icc.shadow) + ';';

    var iconName = b.iconStyle || 'arrow';
    var glyph = (b.icon !== 'none' && iconName !== 'none')
      ? '<span class="ed-btn__ic"' + (ics ? ' style="' + ics + '"' : '') + '>' + icon(iconName) + '</span>'
      : '';
    var icL = b.icon === 'left' ? glyph : '';
    var icR = b.icon === 'right' ? glyph : '';
    return '<a class="ed-btn ed-btn--' + type + '" style="' + st + '" href="' + esc(b.link || '#') + '">' +
      icL + '<span>' + esc(b.text) + '</span>' + icR + '</a>';
  }

  function btnHTML(s, extra, opts) {
    var b = s.text.button;
    if (!s.show.button || !b.on) return '';
    opts = opts || {};
    var b2 = s.text.button2 || {};
    var html1 = oneBtn(s, b, opts, false);
    /* 次按钮：手动开启才展示 */
    if (!b2.on) {
      return extra
        ? html1.replace('class="ed-btn', 'class="ed-btn ' + extra)
        : html1;
    }
    return '<span class="ed-btns' + (extra ? ' ' + extra : '') + '">' +
      html1 + oneBtn(s, b2, opts, true) + '</span>';
  }

  /* 文案风格（标题/副标题/简介）：把配置转成内联样式 */
  function textCfgStyle(cfg) {
    if (!cfg) return '';
    var st = '';
    if (cfg.fontSize) st += 'font-size:' + Number(cfg.fontSize) + 'px;';
    if (cfg.fontFamily) st += 'font-family:' + cfg.fontFamily + ';';
    var fwMap = { regular: 400, medium: 500, bold: 700 };
    var fw = Number(cfg.fontWeight);
    if (isNaN(fw)) fw = fwMap[cfg.fontWeight] || 400;
    if (cfg.bold) fw = 700;
    if (cfg.fontWeight != null) st += 'font-weight:' + fw + ';';
    if (cfg.italic) st += 'font-style:italic;';
    if (cfg.underline) st += 'text-decoration:underline;';
    if (cfg.textCase === 'uppercase') st += 'text-transform:uppercase;';
    else if (cfg.textCase === 'capitalize') st += 'text-transform:capitalize;';
    if (cfg.textAlign === 'center') st += 'text-align:center;';
    else if (cfg.textAlign === 'right') st += 'text-align:right;';
    if (cfg.letterSpacing != null && Number(cfg.letterSpacing) !== 0) st += 'letter-spacing:' + Number(cfg.letterSpacing) + 'em;';
    if (cfg.lineHeight) st += 'line-height:' + Number(cfg.lineHeight) + ';';
    if (cfg.color) st += 'color:' + cfg.color + ';';
    /* 宽度自适应：背景/描边/圆角/投影都只作用于文案自身宽度 */
    if (cfg.bgOn) st += 'background:' + cfg.bg + ';';
    if (cfg.bgFit) {
      st += 'max-width:100%;width:fit-content;';
    } else if (cfg.bgOn) {
      st += 'max-width:none;width:100%;';
    }
    /* 文本截取：宽度自适应开启时不生效 */
    if (!cfg.bgFit && cfg.clamp && Number(cfg.clamp) > 0) {
      st += 'display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:' + Number(cfg.clamp) + ';overflow:hidden;';
    }
    if (cfg.borderOn) st += 'border:' + (cfg.borderWidth || 1) + 'px ' + (cfg.borderStyle || 'solid') + ' ' + (cfg.border || '#14161a') + ';';
    if (cfg.radius) st += 'border-radius:' + Number(cfg.radius) + 'px;';
    if ((cfg.padMode || 'uni') === 'ind') {
      st += 'padding:' + [cfg.padT, cfg.padR, cfg.padB, cfg.padL].map(function (v) { return Number(v || 0) + 'px'; }).join(' ') + ';';
    } else if (cfg.pad) {
      st += 'padding:' + Number(cfg.pad) + 'px;';
    }
    if (cfg.shadow && cfg.shadow.on) {
      var bs = cfg.shadow;
      var bsc = bs.color || 'rgba(0,0,0,.32)';
      st += 'box-shadow:' + (Number(bs.x) || 0) + 'px ' + (Number(bs.y) || 0) + 'px ' +
        (Number(bs.blur) || 0) + 'px ' + (Number(bs.spread) || 0) + 'px ' + bsc + ';';
    }
    if (cfg.textShadow && cfg.textShadow.on) {
      var ts = cfg.textShadow;
      var tsc = ts.color || 'rgba(0,0,0,.32)';
      st += 'text-shadow:' + (Number(ts.x) || 0) + 'px ' + (Number(ts.y) || 0) + 'px ' +
        (Number(ts.blur) || 0) + 'px ' + tsc + ';';
    }
    return st;
  }

  function textBlock(s, opts) {
    var t = s.text;
    var align = s.layout.textAlign || 'left';
    var has = (s.show.title && t.title) || (s.show.subtitle && t.subtitle) ||
      (s.show.intro && t.intro) || (s.show.button && t.button && t.button.on);
    if (!has) return '';
    var tb = s.layout.textBg || {};
    var bgOn = tb.bgOn != null ? tb.bgOn : tb.on;
    var bgColor = tb.bg || tb.color || 'transparent';
    var boxStyle = '';
    if (bgOn || tb.borderOn) {
      boxStyle = style({
        background: bgOn ? bgColor : 'transparent',
        'border-radius': (bgOn || tb.borderOn) ? radiusCSS(s, tb, 'radius') : '0',
        padding: (bgOn || tb.borderOn) ? padCSS(s, tb, 'pad') : undefined,
        border: tb.borderOn ? dimVal(s, tb.borderWidth != null ? tb.borderWidth : 1) + ' ' + (tb.borderStyle || 'solid') + ' ' + (tb.border || '#d0d5dd') : '0',
        'box-sizing': 'border-box'
      });
    }
    var out = '<div class="ed-card__text is-' + align + '">' +
      '<div class="ed-card__text-box"' + (boxStyle ? ' style="' + boxStyle + '"' : '') + '>';
    var csTitle = textCfgStyle(t.titleCfg);
    var csSub = textCfgStyle(t.subtitleCfg);
    var csIntro = textCfgStyle(t.introCfg);
    if (s.show.title && t.title) out += '<h3' + (csTitle ? ' style="' + csTitle + '"' : '') + '>' + esc(t.title) + '</h3>';
    if (s.show.subtitle && t.subtitle) out += '<p class="ed-sub"' + (csSub ? ' style="' + csSub + '"' : '') + '>' + esc(t.subtitle) + '</p>';
    if (s.show.intro && t.intro) out += '<p class="ed-p"' + (csIntro ? ' style="' + csIntro + '"' : '') + '>' + esc(t.intro) + '</p>';
    if (s.show.para !== false && t.content) {
      var csPara = textCfgStyle(t.paraCfg);
      out += '<p class="ed-p ed-p--extra"' + (csPara ? ' style="' + csPara + '"' : '') + '>' + esc(t.content) + '</p>';
    }
    out += btnHTML(s);
    out += '</div></div>';
    return out;
  }

  /* ---------- 单张图卡（结构4） ---------- */
  function cardHTML(s, item, i, extra) {
    var hideText = s.video.on && s.video.hideText;
    return '<article class="ed-card' + (hideText ? ' ed-captionless' : '') + '" data-idx="' + i + '"' +
      ' style="' + (extra || '') + cardStyle(s) + '">' +
      '<figure class="ed-card__media" style="' + mediaStyle(s) + '">' +
        '<img src="' + esc(item.img) + '" alt="' + esc(s.seo.alt ? s.seo.altText : '') + '"' +
          (s.seo.titleAttr ? ' title="' + esc(s.seo.titleText) + '"' : '') +
          ' style="' + imgStyle(s) + '" loading="lazy" decoding="async">' +
        '<span class="ed-scrim"></span>' +
        (s.video.on && s.video.mask ? '<span class="ed-mask"></span>' : '') +
        imgMaskHTML(s) +
        (s.video.on && s.video.icon ? '<span class="ed-play"><i>' + icon('play') + '</i></span>' : '') +
        (hideText ? '' : textBlock(s, i)) +
      '</figure>' +
    '</article>';
  }

  /* ---------- 结构4：图文卡片列表 ---------- */

  /* 瀑布拼排模板：3 列 × R 行，按真实图片数 1–10 各一套。
     每套都带「跨行大格 + 小格」穿插，保证瀑布错落感；全部无洞（逐格铺满）。 */
  var MASONRY = {
    1:  { r: 2, cells: [[1,1,3,4]] },
    2:  { r: 2, cells: [[1,1,3,3],[1,3,3,4]] },
    3:  { r: 2, cells: [[1,1,2,3],[2,1,3,3],[1,3,3,4]] },
    4:  { r: 3, cells: [[1,1,3,3],[3,1,4,3],[1,3,2,4],[2,3,4,4]] },
    5:  { r: 3, cells: [[1,1,3,2],[1,2,2,3],[2,2,4,3],[1,3,4,4],[3,1,4,2]] },
    6:  { r: 3, cells: [[1,1,3,2],[1,2,2,3],[2,2,3,3],[1,3,3,4],[3,1,4,2],[3,2,4,4]] },
    7:  { r: 3, cells: [[1,1,3,2],[1,2,2,3],[2,2,3,3],[1,3,3,4],[3,1,4,2],[3,2,4,3],[3,3,4,4]] },
    8:  { r: 3, cells: [[1,1,3,2],[1,2,2,3],[2,2,3,3],[1,3,2,4],[2,3,3,4],[3,1,4,2],[3,2,4,3],[3,3,4,4]] },
    9:  { r: 4, cells: [[1,1,3,2],[1,2,2,3],[2,2,3,3],[1,3,3,4],[3,1,4,2],[3,2,4,3],[3,3,5,4],[4,1,5,2],[4,2,5,3]] },
    10: { r: 4, cells: [[1,1,3,2],[1,2,2,3],[2,2,3,3],[1,3,3,4],[3,1,4,2],[3,2,4,3],[3,3,4,4],[4,1,5,2],[4,2,5,3],[4,3,5,4]] }
  };

  /* 主次宫格模板：第 1 格 = 主图大格，其余小格，按数量 1–10 各一套（全部无洞） */
  var BENTO = {
    1:  { r: 1, cells: [[1,1,2,4]] },
    2:  { r: 1, cells: [[1,1,2,3],[1,3,2,4]] },
    3:  { r: 2, cells: [[1,1,3,3],[1,3,2,4],[2,3,3,4]] },
    4:  { r: 3, cells: [[1,1,3,3],[1,3,2,4],[2,3,3,4],[3,1,4,4]] },
    5:  { r: 3, cells: [[1,1,3,3],[1,3,2,4],[2,3,3,4],[3,1,4,2],[3,2,4,4]] },
    6:  { r: 3, cells: [[1,1,3,3],[1,3,2,4],[2,3,3,4],[3,1,4,2],[3,2,4,3],[3,3,4,4]] },
    7:  { r: 4, cells: [[1,1,3,3],[1,3,2,4],[2,3,3,4],[3,1,4,2],[3,2,4,3],[3,3,4,4],[4,1,5,4]] },
    8:  { r: 4, cells: [[1,1,3,3],[1,3,2,4],[2,3,3,4],[3,1,4,2],[3,2,4,3],[3,3,4,4],[4,1,5,3],[4,3,5,4]] },
    9:  { r: 4, cells: [[1,1,3,3],[1,3,2,4],[2,3,3,4],[3,1,4,2],[3,2,4,3],[3,3,4,4],[4,1,5,2],[4,2,5,3],[4,3,5,4]] },
    10: { r: 5, cells: [[1,1,3,3],[1,3,2,4],[2,3,3,4],[3,1,4,2],[3,2,4,3],[3,3,4,4],[4,1,5,2],[4,2,5,3],[4,3,5,4],[5,1,6,4]] }
  };

  /* 主次宫格行高：1/2 张单行更高，3/4 张主图行一致（图1 同尺寸），5+ 恢复标准 */
  function bentoRow(n) {
    if (n === 1) return 'clamp(200px,20vw,300px)';
    if (n === 2) return 'clamp(180px,18vw,270px)';
    if (n === 3) return 'clamp(140px,13vw,190px)';
    return 'clamp(100px,11vw,164px)';
  }

  /* 拼排型布局：按数量取模板渲染格子 */
  function masonryCells(s, items, tpl, rowsClamp) {
    return items.map(function (it, i) {
      var a = tpl.cells[i];
      return '<li class="m4__cell"' +
        ' style="grid-area:' + a.join('/') + ';border-radius:' + radiusCSS(s, s.card, 'radius') + ';' +
          'background:' + (s.img.bgOn ? s.img.bg : '#1b1f25') + '">' +
        '<img src="' + esc(it.img) + '" alt="' + esc(s.seo.alt ? s.seo.altText : '') + '"' +
          ' style="' + imgStyle(s) + ';width:100%;height:100%;object-fit:cover" loading="lazy" decoding="async">' +
        imgMaskHTML(s) +
        (i === 0 ? '<span class="ed-scrim"></span>' + textBlock(s, i) : '') +
      '</li>';
    }).join('');
  }

  function renderM4(s) {
    var items = s.items;
    var cols = s.layout.columns;
    var mode = s.layout.mode; // grid | waterfall | bento
    var body;

    if (mode === 'waterfall' || mode === 'bento') {
      /* 按「图文列表」真实数量取模板（1–10，超出截到 10） */
      var n = Math.min(items.length, 10);
      var tpl = (mode === 'waterfall' ? MASONRY : BENTO)[n] || (mode === 'waterfall' ? MASONRY : BENTO)[10];
      var cls = mode === 'waterfall' ? 'm4 m4--b' : 'm4 m4--d';
      /* 瀑布：1–3 张用高行；主次宫格：1/2/3 张更高，4 张主图行一致 + 图4 底部行更高 */
      var rowsClamp = mode === 'waterfall'
        ? (n <= 3 ? 'clamp(150px,17vw,250px)' : 'clamp(96px,10.6vw,158px)')
        : bentoRow(n);
      var rowsCss = 'repeat(' + tpl.r + ',' + rowsClamp + ')';
      var cells = masonryCells(s, items.slice(0, n), tpl, rowsClamp);
      body = '<div class="' + cls + '">' +
        '<ul class="m4__grid" style="grid-template-columns:repeat(3,minmax(0,1fr));' +
          'grid-template-rows:' + rowsCss + ';gap:' + gapCSS(s) + '">' + cells + '</ul></div>';
    } else {
      var cards = items.map(function (it, i) {
        var one = items.length === 1 ? ' grid-column:1 / -1;' : '';
        return cardHTML(s, it, i, one);
      }).join('');
      var pages = Math.max(1, Math.ceil(items.length / cols));
      var carousel = s.carousel.on && items.length > cols;
      if (carousel) {
        body = '<div style="position:relative;overflow:hidden">' +
          '<div class="ed-track" style="--cols:' + cols + ';--gap-px:' + gapH(s) + ';--gap:' + gapH(s) + ';' +
            'transform:translateX(-' + (s._page % pages) * 100 + '%)">' + cards + '</div>' +
          (s.carousel.arrows
            ? '<div class="ed-arrows"><i>' + icon('arrow', 'ed-flip') + '</i><i>' + icon('arrow') + '</i></div>'
            : '') +
        '</div>';
        if (s.carousel.dots && pages > 1) {
          body += '<div class="ed-dots" style="color:' + (isDark(s.container.bgOn ? s.container.bg : '#0b0b0c') ? '#fff' : '#14161a') + '">';
          for (var p = 0; p < pages; p++) body += '<i class="' + (p === s._page % pages ? 'is-on' : '') + '"></i>';
          body += '</div>';
        }
      } else {
        body = '<div class="ed-list" style="--cols:' + cols + ';gap:' + gapCSS(s) + '">' + cards + '</div>';
      }
    }

    return '<div class="ed-mod" style="' + containerStyle(s) + '">' + body + '</div>';
  }

  /* ---------- 通用头部（结构1 用） ---------- */
  function headerHTML(s) {
    var t = s.text;
    var out = '<div class="ed-head" style="text-align:' + s.layout.textAlign + '">';
    if (s.show.subtitle && t.subtitle) out += '<p class="ed-head__sub">' + esc(t.subtitle) + '</p>';
    if (s.show.title && t.title) out += '<h2>' + esc(t.title) + '</h2>';
    if (s.show.intro && t.intro) out += '<p class="ed-head__p"' +
      (s.layout.textAlign === 'center' ? ' style="margin-inline:auto"' : '') + '>' + esc(t.intro) + '</p>';
    out += btnHTML(s, 'ed-head__btn');
    out += '</div>';
    return out;
  }

  /* ---------- 结构1：中心图 + 左右双排列表 ----------
     画布只渲染模块本身（不带头部文字/按钮）；数量由「列表项」内容决定 */
  function renderM1(s) {
    var cols = Number(s.layout.columns) || (s.layout.dir === 'h' ? 4 : 2);
    var dir = cols >= 4 ? 'h' : 'v';
    var items = s.items;
    function split(arr) {
      if (dir === 'v') {
        var half = Math.ceil(arr.length / 2);
        return [arr.slice(0, half), arr.slice(half)];
      }
      /* 横向：列表项左右并排，阅读顺序左右交替（左 1/3/5…，右 2/4/6…） */
      return [
        arr.filter(function (_, i) { return i % 2 === 0; }),
        arr.filter(function (_, i) { return i % 2 === 1; })
      ];
    }
    var groups = split(items);
    var vert = (window.ED && window.ED.isVert ? window.ED.isVert(s) : (s.layout.imgText === 'tb' || s.layout.imgText === 'bt'));
    /* 竖向：图文对齐 = 图标 + 文字一起左中右（textAlign 跟随 imgAlignX）；横向：文案不动 */
    var textAlign = vert ? (s.layout.imgAlignX || 'center') : (s.layout.textAlign || 'left');
    var taCls = 'm1__ta-' + textAlign;
    var it = s.layout.imgText || 'tb';
    /* 横向布局（lr/rl/inner/outer）：列表项内 图标:文字 宽度比例 */
    var horiz = (window.ED && window.ED.isHoriz ? window.ED.isHoriz(s) : (it === 'lr' || it === 'rl' || it === 'inner' || it === 'outer'));
    var iconFlex = horiz ? 'flex:' + (s.layout.iconRatio || 1) + ' 1 0%;' : '';
    var textFlex = horiz ? 'flex:' + (s.layout.textRatio || 3) + ' 1 0%;' : '';
    var icStyle = iconBoxStyle(s);
    var vertAlignStyle = '';
    if (vert) {
      if (s.layout.imgAlignX === 'left') {
        vertAlignStyle = 'align-self:flex-start !important;margin-left:0 !important;margin-right:auto !important;';
      } else if (s.layout.imgAlignX === 'right') {
        vertAlignStyle = 'align-self:flex-end !important;margin-left:auto !important;margin-right:0 !important;';
      } else {
        vertAlignStyle = 'align-self:center !important;margin-left:auto !important;margin-right:auto !important;';
      }
    }
    var itemAlignStyle = vert
      ? ('display:flex;flex-direction:column;align-items:' + (s.layout.imgAlignX === 'left' ? 'flex-start' : s.layout.imgAlignX === 'right' ? 'flex-end' : 'center') + ';text-align:' + (s.layout.imgAlignX || 'center') + ';')
      : '';
    var tb = s.layout.textBg || {};
    var tbOn = tb.bgOn != null ? tb.bgOn : tb.on;
    var tbStyle = '';
    if (tbOn || tb.borderOn) {
      tbStyle = style({
        background: tbOn ? (tb.bg || tb.color || '#ffffffcc') : 'transparent',
        'border-radius': (tbOn || tb.borderOn) ? radiusCSS(s, tb, 'radius') : '0',
        padding: (tbOn || tb.borderOn) ? padCSS(s, tb, 'pad') : undefined,
        border: tb.borderOn ? dimVal(s, tb.borderWidth != null ? tb.borderWidth : 1) + ' ' + (tb.borderStyle || 'solid') + ' ' + (tb.border || '#d0d5dd') : 'none',
        'box-sizing': 'border-box'
      });
    }
    var fullTextStyle = (textFlex ? (textFlex + ';') : '') + (tbStyle ? (tbStyle + ';') : '');
    function list(arr, listStyle) {
      return '<ul class="m1__list" style="' + listStyle + '">' + arr.map(function (it) {
        var badgeStyle = iconFlex ? (iconFlex + ';') : '';
        badgeStyle += icStyle ? (icStyle + ';') : '';
        badgeStyle += vertAlignStyle;
        var badge = '<span class="m1__icon" style="' + badgeStyle + '">' + icon(it.icon || 'sparkle') + '</span>';
        return '<li class="m1__item" style="' + itemAlignStyle + '">' + badge +
          '<div class="m1__text ' + taCls + '"' + (fullTextStyle ? ' style="' + fullTextStyle + '"' : '') + '><h3>' + esc(it.title) + '</h3><p>' + esc(it.desc) + '</p></div></li>';
      }).join('') + '</ul>';
    }
    /* 图片对齐 = 列表基于容器的对齐：竖向=水平左中右（图文对齐），横向=垂直上中下 */
    var imgAlignCls = vert
      ? 'm1--imgx-' + (s.layout.imgAlignX || 'center')
      : 'm1--imgy-' + (s.layout.imgAlignY || 'center');
    var cls = 'm1 m1--a m1--it-' + it + ' ' + imgAlignCls + ' count-' + items.length + ' ' + (dir === 'h' ? 'is-h' : 'is-v') +
      (dir === 'h' && items.length > 4 ? ' is-h-dense' : '');

    /* 图文比例：主内容（图片） vs 列表项（文字），三栏 fr */
    var mainRatio = s.layout.mainRatio || 6;
    var listRatio = s.layout.listRatio || 6;
    var gapMode = s.layout.gapMode || 'uni';
    var rowGap, columnGap;
    if (gapMode === 'ind') {
      /* 独立：gapX = 行间距（列表项之间），gapY = 列间距（列表↔主图） */
      rowGap = dimVal(s, s.layout.gapX || 0);
      columnGap = dimVal(s, s.layout.gapY || 0);
    } else {
      rowGap = dimVal(s, s.layout.gap || 0);
      columnGap = dimVal(s, s.layout.gap || 0);
    }
    /* 三列同高（stretch），图片列保持 3:4 为基准，列表内容按 valign 对齐 */
    var gridStyle = 'grid-template-columns:minmax(0,' + listRatio + 'fr) minmax(0,' + mainRatio + 'fr) minmax(0,' + listRatio + 'fr);' +
      'column-gap:' + columnGap + ';align-items:stretch';
    /* 行间距：列表项 gap；垂直对齐 = 列表内容基于图片（图片为基准） */
    var valignMap2 = { top: 'flex-start', center: 'center', bottom: 'flex-end' };
    var listStyle = 'gap:' + rowGap + ';justify-content:' + (valignMap2[s.layout.valign] || 'center');

    /* 主图：图片 / 对比图 / 地图（比例统一 3:4） */
    var hero = s.hero || {};
    var heroHTML;
    if (hero.type === 'map') {
      heroHTML = '<div class="m1__map">' +
        '<span class="m1__map-addr">' + esc(hero.address || '未填写地址') + '</span>' +
        '<span class="m1__map-pin"></span>' +
        '<span class="m1__map-zoom">Z' + (hero.zoom || 14) + '</span>' +
      '</div>';
    } else if (hero.type === 'compare') {
      var cmp = hero.compare || {};
      var i1 = cmp.img1 || {}, i2 = cmp.img2 || {};
      var src1 = i1.url || i1.src || '';
      var src2 = i2.url || i2.src || '';
      /* before/after 对比滑块：底层图1 + 上层图2（clip 裁剪）+ 中间拖动条 */
      heroHTML = '<div class="m1__compare" data-cmp>' +
        '<img class="m1__compare-img m1__compare-img--base" src="' + esc(src1) + '" alt="图1">' +
        '<img class="m1__compare-img m1__compare-img--top" src="' + esc(src2) + '" alt="图2">' +
        '<span class="m1__compare-line"></span>' +
        '<span class="m1__compare-handle">' + icon('arrow') + '</span>' +
      '</div>';
    } else {
      var heroSrc = hero.url || hero.img || (items[0] && items[0].img) || '';
      /* 主图框固定 3:4（由 .m1__media 控制），图片 object-fit 填满，设置项不影响框大小 */
      heroHTML = '<img src="' + esc(heroSrc) + '" alt="' + esc(s.seo.alt && s.seo.altText ? s.seo.altText : '主视觉') + '"' +
        ' style="object-fit:cover;width:100%;height:100%">' + imgMaskHTML(s);
    }

    return '<div class="ed-mod" style="' + containerStyle(s) + '">' +
      '<div class="' + cls + '">' +
        '<div class="m1__grid" style="' + gridStyle + '">' +
          '<div class="m1__col m1__col--left">' + list(groups[0], listStyle) + '</div>' +
          '<figure class="m1__media">' + heroHTML + '</figure>' +
          '<div class="m1__col m1__col--right">' + list(groups[1], listStyle) + '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* ---------- 结构2：文案 + 列表 | 整图 ---------- */
  function renderM2(s) {
    var t = s.text;
    var mode = s.layout.mode === 'grid' ? 'check' : s.layout.mode;
    var icStyle = iconBoxStyle(s);

    /* 内部列表组件背景（Solid European Oak 6个组件） */
    var ltb = s.layout.listTextBg || {};
    var ltbOn = ltb.bgOn != null ? ltb.bgOn : ltb.on;
    var ltbStyle = '';
    if (ltbOn || ltb.borderOn) {
      ltbStyle = style({
        background: ltbOn ? (ltb.bg || ltb.color || '#ffffffcc') : 'transparent',
        'border-radius': (ltbOn || ltb.borderOn) ? radiusCSS(s, ltb, 'radius') : '0',
        padding: (ltbOn || ltb.borderOn) ? padCSS(s, ltb, 'pad') : undefined,
        border: ltb.borderOn ? dimVal(s, ltb.borderWidth != null ? ltb.borderWidth : 1) + ' ' + (ltb.borderStyle || 'solid') + ' ' + (ltb.border || '#d0d5dd') : 'none',
        'box-sizing': 'border-box'
      });
    }

    var list;
    if (mode === 'check') {
      list = '<ul class="m2__list m2__list--check">' + s.items.slice(0, 6).map(function (it) {
        return '<li class="m2__item"' + (ltbStyle ? ' style="' + ltbStyle + '"' : '') + '><span class="m2__badge" style="' + icStyle + '">' + icon('checkCircle', 'is-accent') + '</span><span>' + esc(it.title) + '</span></li>';
      }).join('') + '</ul>';
    } else if (mode === 'num') {
      list = '<ul class="m2__list m2__list--num">' + s.items.slice(0, 4).map(function (it, i) {
        return '<li class="m2__item"' + (ltbStyle ? ' style="' + ltbStyle + '"' : '') + '><span class="m2__num">0' + (i + 1) + '</span>' +
          '<div class="m2__text"><h4>' + esc(it.title) + '</h4><p>' + esc(it.desc) + '</p></div></li>';
      }).join('') + '</ul>';
    } else if (mode === 'stat') {
      list = '<ul class="m2__list m2__list--stat">' + s.items.slice(0, 3).map(function (it) {
        return '<li class="m2__item"' + (ltbStyle ? ' style="' + ltbStyle + '"' : '') + '><span class="m2__stat">' + esc(it.value || '18 yrs') + '</span>' +
          '<div class="m2__text"><h4>' + esc(it.title) + '</h4><p>' + esc(it.desc) + '</p></div></li>';
      }).join('') + '</ul>';
    } else {
      list = '<ul class="m2__list m2__list--icon">' + s.items.slice(0, 4).map(function (it) {
        return '<li class="m2__item"' + (ltbStyle ? ' style="' + ltbStyle + '"' : '') + '><span class="m2__badge" style="' + icStyle + '">' + icon(it.icon || 'sparkle') + '</span>' +
          '<div class="m2__text"><h4>' + esc(it.title) + '</h4><p>' + esc(it.desc) + '</p></div></li>';
      }).join('') + '</ul>';
    }
    var reversed = s.layout.reverse ? ' is-reversed' : '';

    /* 主图：图片 / 对比图 / 地图（支持选择图片、对比图、地图，与双排列表一致） */
    var hero = s.hero || {};
    var heroHTML;
    if (hero.type === 'map') {
      heroHTML = '<div class="m1__map m2__media">' +
        '<span class="m1__map-addr">' + esc(hero.address || '未填写地址') + '</span>' +
        '<span class="m1__map-pin"></span>' +
        '<span class="m1__map-zoom">Z' + (hero.zoom || 14) + '</span>' +
      '</div>';
    } else if (hero.type === 'compare') {
      var cmp = hero.compare || {};
      var i1 = cmp.img1 || {}, i2 = cmp.img2 || {};
      var src1 = i1.url || i1.src || (s.items[0] && s.items[0].img) || '';
      var src2 = i2.url || i2.src || (s.items[1] && s.items[1].img) || '';
      heroHTML = '<div class="m1__compare m2__media" data-cmp>' +
        '<img class="m1__compare-img m1__compare-img--base" src="' + esc(src1) + '" alt="图1">' +
        '<img class="m1__compare-img m1__compare-img--top" src="' + esc(src2) + '" alt="图2">' +
        '<span class="m1__compare-line"></span>' +
        '<span class="m1__compare-handle">' + icon('arrow') + '</span>' +
      '</div>';
    } else {
      var img = hero.image || {};
      var src = hero.url || hero.img || img.url || img.src || (s.items[0] && s.items[0].img) || '';
      heroHTML = '<figure class="m2__media">' +
        '<img src="' + esc(src) + '" alt="' + esc(s.seo.alt ? s.seo.altText : '') + '">' +
        imgMaskHTML(s) +
      '</figure>';
    }

    /* 主内容文案设置：背景覆盖到标题简介到按钮的位置 */
    var tb = s.layout.textBg || {};
    var tbOn = tb.bgOn != null ? tb.bgOn : tb.on;
    var tbStyle = '';
    if (tbOn || tb.borderOn) {
      tbStyle = style({
        background: tbOn ? (tb.bg || tb.color || '#ffffffcc') : 'transparent',
        'border-radius': (tbOn || tb.borderOn) ? radiusCSS(s, tb, 'radius') : '0',
        padding: (tbOn || tb.borderOn) ? padCSS(s, tb, 'pad') : undefined,
        border: tb.borderOn ? dimVal(s, tb.borderWidth != null ? tb.borderWidth : 1) + ' ' + (tb.borderStyle || 'solid') + ' ' + (tb.border || '#d0d5dd') : 'none',
        'box-sizing': 'border-box'
      });
    }

    var mainTextHtml = '';
    var c2T = textCfgStyle(t.titleCfg), c2S = textCfgStyle(t.subtitleCfg), c2I = textCfgStyle(t.introCfg);
    if (s.show.subtitle && t.subtitle) mainTextHtml += '<p class="m2__eyebrow"' + (c2S ? ' style="' + c2S + '"' : '') + '>' + esc(t.subtitle) + '</p>';
    if (s.show.title && t.title) mainTextHtml += '<h3 class="m2__title"' + (c2T ? ' style="' + c2T + '"' : '') + '>' + esc(t.title) + '</h3>';
    if (s.show.intro && t.intro) mainTextHtml += '<p class="m2__lede"' + (c2I ? ' style="' + c2I + '"' : '') + '>' + esc(t.intro) + '</p>';
    if (s.show.para !== false && t.content) {
      var c2P = textCfgStyle(t.paraCfg);
      mainTextHtml += '<p class="m2__lede m2__para"' + (c2P ? ' style="' + c2P + '"' : '') + '>' + esc(t.content) + '</p>';
    }
    mainTextHtml += btnHTML(s, 'm2__cta');
    var mainBoxHTML = mainTextHtml
      ? ('<div class="m2__main-box"' + (tbStyle ? ' style="' + tbStyle + '"' : '') + '>' + mainTextHtml + '</div>')
      : '';

    return '<div class="ed-mod" style="' + containerStyle(s) + '">' +
      '<div class="m2 m2--list-' + mode + ' is-r45' + reversed + '">' +
        '<div class="m2__grid">' +
          '<div class="m2__body">' +
            mainBoxHTML +
            list +
          '</div>' +
          heroHTML +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* ---------- 结构3：左文 + 左列表 | 右列表 ----------
     列 1 = 左列表（apps / chips / steps / compact），列 2 = 右列表（cards / rows / tiles） */
  function renderM3(s) {
    var t = s.text;
    var mode = s.layout.mode === 'grid' ? 'a' : s.layout.mode;
    var split = s.layout.split || 8;
    var col1 = s.items.slice(0, split);
    var col2 = s.items.slice(split);
    var icStyle = iconBoxStyle(s);

    /* 主内容文案设置：背景覆盖到标题简介到按钮的位置 */
    var tb = s.layout.textBg || {};
    var tbOn = tb.bgOn != null ? tb.bgOn : tb.on;
    var tbStyle = '';
    if (tbOn || tb.borderOn) {
      tbStyle = style({
        background: tbOn ? (tb.bg || tb.color || '#ffffffcc') : 'transparent',
        'border-radius': (tbOn || tb.borderOn) ? radiusCSS(s, tb, 'radius') : '0',
        padding: (tbOn || tb.borderOn) ? padCSS(s, tb, 'pad') : undefined,
        border: tb.borderOn ? dimVal(s, tb.borderWidth != null ? tb.borderWidth : 1) + ' ' + (tb.borderStyle || 'solid') + ' ' + (tb.border || '#d0d5dd') : 'none',
        'box-sizing': 'border-box'
      });
    }

    var c3T = textCfgStyle(t.titleCfg), c3S = textCfgStyle(t.subtitleCfg), c3I = textCfgStyle(t.introCfg);
    var mainIntroHtml = (s.show.subtitle && t.subtitle ? '<p class="m3__eyebrow"' + (c3S ? ' style="' + c3S + '"' : '') + '>' + esc(t.subtitle) + '</p>' : '') +
      (s.show.title && t.title ? '<h3 class="m3__title"' + (c3T ? ' style="' + c3T + '"' : '') + '>' + esc(t.title) + '</h3>' : '') +
      (s.show.intro && t.intro ? '<p class="m3__para"' + (c3I ? ' style="' + c3I + '"' : '') + '>' + esc(t.intro) + '</p>' : '') +
      (s.show.para !== false && t.content ? '<p class="m3__para m3__para--extra">' + esc(t.content) + '</p>' : '') +
      btnHTML(s);
    var introBox = mainIntroHtml
      ? ('<div class="m3__intro"' + (tbStyle ? ' style="' + tbStyle + '"' : '') + '>' + mainIntroHtml + '</div>')
      : '';

    /* 内部列表1设置文案设置时：背景覆盖到组件的位置（Living Room 6个图标组件） */
    var l1tb = s.layout.listTextBg || {};
    var l1tbOn = l1tb.bgOn != null ? l1tb.bgOn : l1tb.on;
    var l1tbStyle = '';
    if (l1tbOn || l1tb.borderOn) {
      l1tbStyle = style({
        background: l1tbOn ? (l1tb.bg || l1tb.color || '#ffffffcc') : 'transparent',
        'border-radius': (l1tbOn || l1tb.borderOn) ? radiusCSS(s, l1tb, 'radius') : '0',
        padding: (l1tbOn || l1tb.borderOn) ? padCSS(s, l1tb, 'pad') : undefined,
        border: l1tb.borderOn ? dimVal(s, l1tb.borderWidth != null ? l1tb.borderWidth : 1) + ' ' + (l1tb.borderStyle || 'solid') + ' ' + (l1tb.border || '#d0d5dd') : 'none',
        'box-sizing': 'border-box'
      });
    }

    /* 内部列表2设置文案设置时：背景覆盖到组件的位置（Living Room 2个图片组件） */
    var l2tb = s.layout.list2TextBg || {};
    var l2tbOn = l2tb.bgOn != null ? l2tb.bgOn : l2tb.on;
    var l2tbStyle = '';
    if (l2tbOn || l2tb.borderOn) {
      l2tbStyle = style({
        background: l2tbOn ? (l2tb.bg || l2tb.color || '#ffffffcc') : 'transparent',
        'border-radius': (l2tbOn || l2tb.borderOn) ? radiusCSS(s, l2tb, 'radius') : '0',
        padding: (l2tbOn || l2tb.borderOn) ? padCSS(s, l2tb, 'pad') : undefined,
        border: l2tb.borderOn ? dimVal(s, l2tb.borderWidth != null ? l2tb.borderWidth : 1) + ' ' + (l2tb.borderStyle || 'solid') + ' ' + (l2tb.border || '#d0d5dd') : 'none',
        'box-sizing': 'border-box'
      });
    }

    var apps = '<ul class="m3__apps">' + col1.slice(0, 8).map(function (it) {
      return '<li class="m3__app"' + (l1tbStyle ? ' style="' + l1tbStyle + '"' : '') + '><span class="m3__icon" style="' + icStyle + '">' + icon(it.icon || 'sparkle') + '</span><span>' + esc(it.title) + '</span></li>';
    }).join('') + '</ul>';
    var cards = '<ul class="m3__cards">' + col2.slice(0, 2).map(function (it) {
      return '<li class="m3__card"' + (l2tbStyle ? ' style="' + l2tbStyle + '"' : '') + '><figure><img src="' + esc(it.img) + '" alt="">' + imgMaskHTML(s) + '</figure>' +
        '<h4>' + esc(it.title) + '</h4><p>' + esc(it.desc) + '</p></li>';
    }).join('') + '</ul>';
    var rows = '<ul class="m3__rows">' + col2.slice(0, 3).map(function (it) {
      return '<li class="m3__row"' + (l2tbStyle ? ' style="' + l2tbStyle + '"' : '') + '><figure><img src="' + esc(it.img) + '" alt="">' + imgMaskHTML(s) + '</figure>' +
        '<div><h4>' + esc(it.title) + '</h4><p>' + esc(it.desc) + '</p></div></li>';
    }).join('') + '</ul>';
    var tiles = '<ul class="m3__tiles">' + col2.slice(0, 4).map(function (it) {
      return '<li class="m3__tile"' + (l2tbStyle ? ' style="' + l2tbStyle + '"' : '') + '><img src="' + esc(it.img) + '" alt="">' + imgMaskHTML(s) + '<span>' + esc(it.title) + '</span></li>';
    }).join('') + '</ul>';

    var media = (col1[0] || s.items[0]);
    var main = '<div class="m3__main">' + introBox + apps + '</div>';
    var inner;
    if (mode === 'b') {
      inner = '<div class="m3__grid">' + main +
        '<figure class="m3__media"><img src="' + esc(media.img) + '" alt="">' + imgMaskHTML(s) + '</figure>' +
        '<div class="m3__aside"><ul class="m3__compact">' + col1.slice(0, 4).map(function (it) {
          return '<li' + (l1tbStyle ? ' style="' + l1tbStyle + '"' : '') + '>' + icon(it.icon || 'sparkle') + '<div><h4>' + esc(it.title) + '</h4><p>' + esc(it.desc) + '</p></div></li>';
        }).join('') + '</ul></div></div>';
    } else if (mode === 'c') {
      inner = '<div class="m3__grid">' +
        '<div class="m3__main">' + introBox + '<ul class="m3__chips">' + col1.slice(0, 8).map(function (it) {
          return '<li' + (l1tbStyle ? ' style="' + l1tbStyle + '"' : '') + '>' + icon(it.icon || 'sparkle') + esc(it.title) + '</li>';
        }).join('') + '</ul></div>' +
        '<div class="m3__aside">' + rows + '</div></div>';
    } else if (mode === 'd') {
      inner = '<div class="m3__grid">' +
        '<div class="m3__main">' + introBox + '<ol class="m3__steps">' + col1.slice(0, 4).map(function (it, i) {
          return '<li' + (l1tbStyle ? ' style="' + l1tbStyle + '"' : '') + '><span class="m3__step-no">0' + (i + 1) + '</span><div><h4>' + esc(it.title) +
            '</h4><p>' + esc(it.desc) + '</p></div></li>';
        }).join('') + '</ol></div>' +
        '<div class="m3__aside">' + tiles + '</div></div>';
    } else {
      inner = '<div class="m3__grid">' + main + '<div class="m3__aside">' + cards + '</div></div>';
    }
    return '<div class="ed-mod" style="' + containerStyle(s) + '"><div class="m3 m3--' + mode + '">' + inner + '</div></div>';
  }

  /* ---------- 结构5：轮播列表 ----------
     整幅背景海报 + 内容容器（支持容器对齐、文案对齐、宽度与列表间距） */
  function renderM5(s) {
    var slides = s.items;
    var n = Math.max(1, slides.length);
    var page = Math.max(0, Math.min(s._page || 0, n - 1));

    var grads = (window.DATA && window.DATA.m5Gradients) || [
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000"><defs><linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23e8edf5"/><stop offset="50%" stop-color="%23eff3f8"/><stop offset="100%" stop-color="%23f6f3eb"/></linearGradient></defs><rect width="1600" height="1000" fill="url(%23g1)"/></svg>',
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000"><defs><linearGradient id="g2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23f7f2ed"/><stop offset="50%" stop-color="%23f2eae1"/><stop offset="100%" stop-color="%23ebe5dc"/></linearGradient></defs><rect width="1600" height="1000" fill="url(%23g2)"/></svg>',
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000"><defs><linearGradient id="g3" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23edf4ef"/><stop offset="50%" stop-color="%23e6ede8"/><stop offset="100%" stop-color="%23dde8df"/></linearGradient></defs><rect width="1600" height="1000" fill="url(%23g3)"/></svg>'
    ];

    var inner = slides.map(function (sl, i) {
      /* 支持每页独立排版（轮播列表「独立设置」开启时使用该页私有 layout，否则继承全局） */
      var l = (sl.customLayout && sl.layout) ? sl.layout : s.layout;

      var hAlign = l.align || 'start';
      var vAlign = l.valign || 'center';
      var textAlign = l.textAlign || 'left';
      var widthPct = l.contentWidth || l.width || 54;
      /* 文字间距（标题/副标题/简介/列表/按钮之间）：统一取 gap，独立取 gapX(行) gapY(列) */
      var gapVal = ((l.gapMode || 'uni') === 'ind')
        ? dimVal(s, l.gapX || 0) + ' ' + dimVal(s, l.gapY || 0)
        : dimVal(s, l.gap != null ? l.gap : 14);

      var listCols = Number(l.listColumns) || 3;
      var listWidth = l.listWidth != null ? l.listWidth : 100;
      var listAlign = l.listAlign || 'start';
      var listItemAlign = l.listItemAlign || 'left';
      /* 内部列表项间距：统一取 listGap，独立取 listGapX(行) listGapY(列) */
      var listGap = ((l.listGapMode || 'uni') === 'ind')
        ? dimVal(s, l.listGapX || 0) + ' ' + dimVal(s, l.listGapY || 0)
        : dimVal(s, l.listGap != null ? l.listGap : 12);

      /* 轮播列表主文案背景 */
      var tb = l.textBg || {};
      var tbStyle = '';
      if (tb.bgOn) tbStyle += 'background-color:' + esc(tb.bg || '#ffffffcc') + ';';
      if (tb.borderOn) {
        tbStyle += 'border:' + dimVal(s, tb.borderWidth != null ? tb.borderWidth : 1) + ' ' +
          (tb.borderStyle || 'solid') + ' ' + esc(tb.border || '#111418') + ';';
      }
      if (tb.radius != null || tb.radiusTl != null) tbStyle += 'border-radius:' + radiusCSS(s, tb, 'radius') + ';';
      if (tb.pad != null || tb.padT != null) tbStyle += 'padding:' + padCSS(s, tb, 'pad') + ';';

      var followContent = tb.followContent !== false;

      /* 内部列表项文案背景 */
      var ltb = l.listTextBg || {};
      var ltbStyle = '';
      if (ltb.bgOn) ltbStyle += 'background-color:' + esc(ltb.bg || '#ffffff') + ';';
      else ltbStyle += 'background-color:transparent;';
      if (ltb.borderOn) {
        ltbStyle += 'border:' + dimVal(s, ltb.borderWidth != null ? ltb.borderWidth : 1) + ' ' +
          (ltb.borderStyle || 'solid') + ' ' + esc(ltb.border || '#ffffff') + ';';
      } else {
        ltbStyle += 'border:none;';
      }
      if (ltb.radius != null || ltb.radiusTl != null) ltbStyle += 'border-radius:' + radiusCSS(s, ltb, 'radius') + ';';
      if (ltb.pad != null || ltb.padT != null) ltbStyle += 'padding:' + padCSS(s, ltb, 'pad') + ';';

      var icStyle = iconBoxStyle(s);
      function m5Item(it, j) {
        /* 列表项内部顺序：图片(图标) / 标题 / 简介，按 listOrder 排列 */
        var lo = (l.listOrder || s.listOrder || ['icon', 'title', 'intro']).slice();
        /* 图片(图标)/标题/简介 的显隐（显示设置 → 内部列表） */
        var showMap = s.listShow || { icon: true, title: true, intro: true };
        var iconHtml = showMap.icon === false ? '' : '<span class="m5__icon" style="' + icStyle + '">' + icon(it.icon || 'sparkle') + '</span>';
        var textHtml = '';
        var iconFirst = lo.indexOf('icon') === 0;
        for (var q = 0; q < lo.length; q++) {
          var k = lo[q];
          if (k === 'icon') continue;
          if (k === 'title' && it.title && showMap.title !== false) textHtml += '<h4>' + esc(it.title) + '</h4>';
          else if (k === 'intro' && it.subtitle && showMap.intro !== false) textHtml += '<p class="m5__sub">' + esc(it.subtitle) + '</p>';
        }
        var textBlock = textHtml ? '<div class="m5__text">' + textHtml + '</div>' : '';
        var inner = iconFirst ? iconHtml + textBlock : textBlock + iconHtml;
        return '<li class="m5__item is-dir-' + (l.listItemDir || 'lr') + ' is-v' + (l.listItemVAlign || 'center') + '" data-sub="' + j + '" style="' + ltbStyle + '">' +
          inner + '</li>';
      }

      var bodyCls = 'm5__body is-align-' + hAlign + ' is-valign-' + vAlign + ' is-text-' + textAlign +
        (followContent ? ' is-follow-content' : ' is-free-content');
      var bodyStyle = '--m5-w:' + widthPct + '%;--m5-gap:' + gapVal + ';gap:' + gapVal + ';' + tbStyle;

      var list = (sl.list1 || []).slice(0, 8);
      var imgSrc = sl.img;
      if (!imgSrc || imgSrc.indexOf('unsplash.com') !== -1) {
        imgSrc = grads[i % grads.length];
      }
      /* 三端显隐：PC 由 show 控制渲染，平板/移动通过 hide-* 类在媒体查询中隐藏 */
      function devCls(prop) {
        var c = [];
        if (s.showTablet && s.showTablet[prop] === false) c.push('hide-tablet');
        if (s.showMobile && s.showMobile[prop] === false) c.push('hide-mobile');
        return c.length ? ' ' + c.join(' ') : '';
      }
      var showList = s.show.list !== false;

      var listWrap = '<div class="m5__list-wrap is-list-align-' + listAlign + devCls('list') + '" style="--m5-list-w:' + listWidth + '%;">' +
        '<ul class="m5__list is-item-' + listItemAlign + '" style="--m5-cols:' + listCols + ';gap:' + listGap + '">' +
          list.map(function (it, j) { return m5Item(it, j); }).join('') +
        '</ul>' +
      '</div>';

      /* 主内容顺序：顶层 blockOrder（文案组/内部列表/按钮）+ 组内 textOrder */
      var bo = (s.blockOrder || ['text', 'list', 'button']).slice();
      var to = (s.textOrder || ['subtitle', 'title', 'intro']).slice();
      var order = [];
      bo.forEach(function (b) {
        if (b === 'text') order = order.concat(to);
        else order.push(b);
      });
      var parts = {
        subtitle: (s.show.subtitle && sl.subtitle) ? '<p class="m5__eyebrow' + devCls('subtitle') + '"' + (textCfgStyle(s.text.subtitleCfg) ? ' style="' + textCfgStyle(s.text.subtitleCfg) + '"' : '') + '>' + esc(sl.subtitle) + '</p>' : '',
        title: (s.show.title && sl.title) ? '<h3 class="m5__title' + devCls('title') + '"' + (textCfgStyle(s.text.titleCfg) ? ' style="' + textCfgStyle(s.text.titleCfg) + '"' : '') + '>' + esc(sl.title) + '</h3>' : '',
        intro: (s.show.intro && sl.intro) ? '<p class="m5__lede' + devCls('intro') + '"' + (textCfgStyle(s.text.introCfg) ? ' style="' + textCfgStyle(s.text.introCfg) + '"' : '') + '>' + esc(sl.intro) + '</p>' : '',
        list: showList ? listWrap : '',
        para: (s.show.para !== false && (s.text.content || ''))
          ? '<p class="m5__para' + devCls('para') + '"' + (textCfgStyle(s.text.paraCfg) ? ' style="' + textCfgStyle(s.text.paraCfg) + '"' : '') + '>' + esc(s.text.content) + '</p>'
          : '',
        button: btnHTML(s, 'm5__cta' + devCls('button'), { onImage: true })
      };
      var bodyInner = order.map(function (k) { return parts[k] || ''; }).join('');
      var body = '<div class="' + bodyCls + '" style="' + bodyStyle + '">' + bodyInner + '</div>';
      /* 图片风格（圆角/背景/描边/内边距）应用到整幅背景图 */
      var gImg = s.img || {};
      var mediaStyleStr = style({
        'border-radius': radiusCSS(s, gImg, 'radius'),
        background: gImg.bgOn ? gImg.bg : 'transparent',
        border: gImg.borderOn ? (gImg.borderWidth || 1) + 'px ' + (gImg.borderStyle || 'solid') + ' ' + (gImg.border || '#d0d5dd') : '0',
        padding: padCSS(s, gImg, 'pad')
      });
      return '<li class="m5__slide" data-idx="' + i + '">' +
        '<div class="m5__frame">' +
          '<figure class="m5__media" style="' + mediaStyleStr + '">' +
            '<img src="' + esc(imgSrc) + '" alt="' + esc(s.seo.alt && s.seo.altText ? s.seo.altText : '') + '"' +
              (s.seo.titleAttr ? ' title="' + esc(s.seo.titleText) + '"' : '') +
              ' style="' + imgStyle(s) + ';height:100%" loading="lazy" decoding="async">' +
            imgMaskHTML(s) +
          '</figure>' +
          body +
        '</div>' +
      '</li>';
    }).join('');

    var track = '<div class="m5__viewport"><div class="m5__track"' +
      ' style="transform:translateX(-' + (page * 100) + '%)">' + inner + '</div></div>';
    var arrows = s.carousel.arrows
      ? '<i class="m5__arrow m5__arrow--prev" data-m5="prev">' + icon('arrow', 'ed-flip') + '</i>' +
        '<i class="m5__arrow m5__arrow--next" data-m5="next">' + icon('arrow') + '</i>'
      : '';
    var dots = s.carousel.dots
      ? '<div class="m5__dots">' + slides.map(function (_, p) {
          return '<i class="' + (p === page ? 'is-on' : '') + '" data-m5="goto" data-m5-goto="' + p + '"></i>';
        }).join('') + '</div>'
      : '';

    return '<div class="ed-mod" style="' + containerStyle(s) + '">' +
      '<div class="m5 m5--icon">' + track + arrows + dots + '</div>' +
    '</div>';
  }

  /* ---------- 结构6：头部导航（顶部导航 / 功能 / 消息 三个可选中组件） ---------- */
  function renderM6(s) {
    var h = s.header || {};
    var nav = h.nav || {};
    var func = h.func || {};
    var msg = h.msg || {};
    var active = h.active;

    var hiddenMap = h.hidden || {};
    var deletedMap = h.deleted || {};
    function isHidden(k) { return !!hiddenMap[k]; }
    function isDeleted(k) { return !!deletedMap[k]; }

    /* 单个组件外壳：hover / 选中时显示蓝框 + 左上角组件名 */
    function comp(key, name, inner, extra, styleCss, cls) {
      if (isHidden(key) || isDeleted(key)) return '';
      /* 选中叶子组件时，父组件不再显示选中框 */
      var on = (active === key && !h.leaf) ? ' is-on' : '';
      return '<div class="m6__comp' + on + (extra ? ' ' + extra : '') + (cls ? ' ' + cls : '') + '" data-comp="' + key + '"' +
        (styleCss ? ' style="' + styleCss + '"' : '') + '>' +
        '<span class="m6__name">' + esc(name) + '</span>' +
        inner +
      '</div>';
    }

    /* 单元格样式 → 内联 CSS */
    function cellStyleCss(st) {
      if (!st) return '';
      /* 内边距为 0 时不写内联，交给「宽度模式」的 40px 规则 */
      var padVals = (st.padMode || 'uni') === 'ind'
        ? [st.padT, st.padR, st.padB, st.padL]
        : [st.pad, st.pad, st.pad, st.pad];
      var hasPad = padVals.some(function (v) { return Number(v) > 0; });
      return style({
        background: st.bgOn ? st.bg : '',
        'border-radius': (st.bgOn || st.borderOn) ? radiusCSS(s, st, 'radius') : '',
        padding: hasPad ? padCSS(s, st, 'pad') : '',
        border: st.borderOn ? dimVal(s, st.borderWidth != null ? st.borderWidth : 1) + ' ' + (st.borderStyle || 'solid') + ' ' + (st.border || '#d0d5dd') : '',
        'box-shadow': st.shadow && st.shadow.on ? shadowCss(st.shadow) : ''
      });
    }
    /* 单元格内容对齐 */
    function alignCss(h, v) {
      var css = '';
      var map = { start: 'flex-start', center: 'center', end: 'flex-end' };
      if (h) css += 'justify-content:' + (map[h] || 'flex-start') + ';';
      if (v) css += 'align-items:' + (map[v] || 'flex-start') + ';';
      return css;
    }

    /* 叶子组件：hover / 选中时显示蓝框 + 左上角名称标签 */
    function leaf(key, name, ic, inner, cls, hidden, styleCss) {
      if (hidden || isHidden(key) || isDeleted(key)) return '';
      var on = h.leaf === key ? ' is-on' : '';
      return '<span class="m6-leaf' + on + (cls ? ' ' + cls : '') + '" data-leaf="' + key + '"' +
        (styleCss ? ' style="' + styleCss + '"' : '') + '>' +
        '<span class="m6__name">' + icon(ic) + esc(name) + '</span>' +
        inner +
      '</span>';
    }
    function leafStyleCss(st) {
      if (!st) return '';
      return style({
        background: st.bgOn ? st.bg : '',
        'border-radius': (st.bgOn || st.borderOn) ? radiusCSS(s, st, 'radius') : '',
        padding: padCSS(s, st, 'pad'),
        border: st.borderOn ? dimVal(s, st.borderWidth != null ? st.borderWidth : 1) + ' ' + (st.borderStyle || 'solid') + ' ' + (st.border || '#d0d5dd') : ''
      });
    }

    /* 外层模块：默认选中，40px 左右内边距由 containerStyle 提供 */
    var modOn = active === 'module' || !active ? ' is-on' : '';

    /* ① 顶部导航 */
    var navLogo = nav.logo || {};
    var navBtn = nav.btn || {};
    var logoColorCls = (navLogo.color && navLogo.color !== 'creamWhite') ? ' m6-nav--' + navLogo.color : '';
    var logoHTML;
    if (navLogo.img) {
      var imgStyle = navLogo.effect === 'custom'
        ? ' style="height:' + (Number(navLogo.height) || 65) + 'px"'
        : '';
      logoHTML = '<img class="m6-nav__logo-img" src="' + esc(navLogo.img) + '" alt="logo"' + imgStyle + '>';
    } else {
      logoHTML = '<span class="m6-nav__mark"><i></i></span>' +
        '<span class="m6-nav__logo">' + esc(nav.logoText || 'AURELIA') + '</span>';
    }
    var linkJustify = { left: 'flex-start', center: 'center', right: 'flex-end' }[navLogo.menuAlign] || '';
    var linksStyle = linkJustify ? ' style="justify-content:' + linkJustify + '"' : '';

    /* 右侧按钮：社媒 + 按 btn.order 排列（自定义按钮/搜索/多语言/询盘） */
    var iconsHTML = '';
    if (navBtn.social && navBtn.social.on) {
      iconsHTML += '<span class="m6-nav__socials">' + (navBtn.social.icons || []).map(function (n) {
        return '<span class="m6-nav__social">' + icon(n) + '</span>';
      }).join('') + '</span>';
    }
    var btnOrder = (navBtn.order && navBtn.order.length) ? navBtn.order : ['custom', 'search', 'lang', 'inquiry'];
    btnOrder.forEach(function (k) {
      if (k === 'custom') {
        if (navBtn.custom && navBtn.custom.on) {
          iconsHTML += '<span class="m6-nav__cta">' + esc(navBtn.custom.text || 'Custom Button') + '</span>';
        }
      } else if (k === 'search') {
        if (navBtn.search && navBtn.search.on) iconsHTML += '<span class="m6-nav__icon">' + icon('search') + '</span>';
      } else if (k === 'lang') {
        if (navBtn.lang && navBtn.lang.on) iconsHTML += '<span class="m6-nav__icon">' + icon('globe') + '</span>';
      } else if (k === 'inquiry') {
        if (navBtn.inquiry && navBtn.inquiry.on) iconsHTML += '<span class="m6-nav__icon">' + icon('headset') + '</span>';
      }
    });

    /* 图层隐藏 / 删除「主菜单」时，导航链接不渲染 */
    var menuHidden = isHidden('nav-menu') || isDeleted('nav-menu');
    var navMenuStyle = cellStyleCss(nav.menuStyle);
    var navInner = '<div class="m6-nav' + logoColorCls + '"' + (navMenuStyle ? ' style="' + navMenuStyle + '"' : '') + '>' +
      '<div class="m6-nav__brand">' + logoHTML + '</div>' +
      (menuHidden ? '' :
      '<nav class="m6-nav__links"' + linksStyle + '>' +
        (nav.links || []).map(function (t) {
          return '<a class="m6-nav__link" href="javascript:void(0)">' + esc(t) + '</a>';
        }).join('') +
      '</nav>') +
      '<div class="m6-nav__icons">' + iconsHTML + '</div>' +
    '</div>';

    /* ② 功能 */
    var socCfg = func.socialCfg || {};
    var socPlatforms = socCfg.platforms || [
      { key: 'facebook', on: true }, { key: 'whatsapp', on: true },
      { key: 'xSocial', on: true }, { key: 'pinterest', on: true }
    ];
    var socOn = socPlatforms.filter(function (p) { return p.on; });
    var socCount = Math.max(1, Number(socCfg.count) || 3);
    var socShown = socOn.slice(0, socCount);
    var socMore = socOn.length > socCount ? '<span class="m6-func__social">' + icon('more') + '</span>' : '';
    var socHTML = (socCfg.showText !== false
      ? '<span class="m6-func__share">' + esc(func.shareLabel || 'Share with:') + '</span>' : '') +
      '<span class="m6-func__socials">' +
        socShown.map(function (p) {
          return '<span class="m6-func__social">' + icon(p.key) + '</span>';
        }).join('') + socMore +
      '</span>';

    var langCfg = func.langCfg || {};
    var langText = langCfg.content || func.language || 'no more language';
    var langStyle = Number(langCfg.fontSize) > 0 ? 'font-size:' + Number(langCfg.fontSize) + 'px;' : '';

    var searchStyleCss = leafStyleCss(func.searchStyle);
    var userStyleCss = leafStyleCss(func.userStyle);

    var funcInner = '<div class="m6-func" style="' + alignCss(func.alignH, func.alignV) + '">' +
      leaf('func-text', '文本', 'text',
        '<span class="m6-func__item">' + icon('mail') + '<b>' + esc(func.email || '') + '</b></span>' +
        '<span class="m6-func__item">' + icon('phone') + '<b>' + esc(func.phone || '') + '</b></span>',
        'm6-func__left', func.textHidden) +
      '<div class="m6-func__right">' +
        leaf('func-social', '社媒', 'users', socHTML, '', false) +
        leaf('func-search', '搜索', 'search', icon('search'), 'm6-func__icon',
          !func.search, searchStyleCss) +
        leaf('func-lang', '组件', 'globe', esc(langText), 'm6-func__lang', false, langStyle) +
        leaf('func-user', '用户', 'user', icon('user'), 'm6-func__icon',
          !func.user, userStyleCss) +
      '</div>' +
    '</div>';

    /* ③ 消息 */
    var msgInner = '<div class="m6-msg" style="' + alignCss(msg.alignH, msg.alignV) + '">' +
      leaf('msg-text', '文本', 'text', esc(msg.text || ''), 'm6-msg__text', msg.textHidden) +
      leaf('msg-contact', '文本', 'text',
        '<span class="m6-func__item">' + icon('mail') + '<b>' + esc(msg.email || '') + '</b></span>' +
        '<span class="m6-func__item">' + icon('phone') + '<b>' + esc(msg.phone || '') + '</b></span>',
        'm6-msg__contact', msg.contactHidden) +
    '</div>';

    /* 模块层：配色方案（3 个主题）+ 容器对齐 + 单元格宽度
       light / dark / gradient 用 class 驱动：内联的「模块背景」仍然可覆盖 */
    var SCHEMES = ['light', 'dark', 'gradient'];
    var scheme = SCHEMES.indexOf(h.scheme) >= 0 ? h.scheme : 'light';
    var schemeCls = ' m6-scheme m6-scheme--' + scheme;
    /* 子模块是否跟随配色 */
    var syncChild = !!h.syncChild;
    var childCls = syncChild ? schemeCls : '';
    var alignH = { start: 'flex-start', center: 'center', end: 'flex-end' }[h.containerAlignH] || 'flex-start';
    var alignV = { start: 'flex-start', center: 'center', end: 'flex-end' }[h.containerAlignV] || 'flex-start';

    /* 单元格：按 order 排序渲染，宽度取对应 cells[i] */
    var cellList = (h.cells && h.cells.length) ? h.cells : [{ w: 100 }, { w: 100 }, { w: 100 }];
    var order = (h.order && h.order.length) ? h.order : ['nav', 'func', 'msg'];
    var COMP_MAP = {
      /* 顶部导航组件背景走 header.nav.style（对应「模块背景」里的背景/描边） */
      nav: ['顶部导航', navInner, 'm6__comp--nav', cellStyleCss(nav.style), childCls],
      func: ['功能', funcInner, 'm6__comp--func', cellStyleCss(func.style), childCls],
      msg: ['消息', msgInner, 'm6__comp--msg', cellStyleCss(msg.style), childCls]
    };
    function cellWrap(i, inner) {
      var c = cellList[i] || {};
      /* 列数选择 / 自定义列 二选一；宽度模式独立 */
      var mode = c.colMode || 'cols';
      var wPct = mode === 'custom'
        ? (Math.max(1, Math.min(12, Number(c.customCols) || 12)) / 12) * 100
        : 100 / (Math.max(1, Math.min(3, Number(c.cols) || 1)));
      /* 全屏宽度：忽略列数，宽度撑满 */
      if (c.widthMode === 'full') wPct = 100;
      wPct = Math.max(8, Math.min(100, wPct));
      var wm = c.widthMode === 'full' ? ' is-full' : ' is-contain';
      return '<div class="m6__cell' + wm + '" style="width:' + (Math.round(wPct * 100) / 100) + '%;">' + inner + '</div>';
    }

    var cellsHTML = order.map(function (key, i) {
      var def = COMP_MAP[key];
      if (!def) return cellWrap(i, '<div class="m6__cell-empty">单元' + (i + 1) + '</div>');
      var inner = comp(key, def[0], def[1], def[2], def[3], def[4]);
      return inner ? cellWrap(i, inner) : '';
    }).join('');

    /* 超出 3 个的多余单元格：占位 */
    if (cellList.length > order.length) {
      cellsHTML += cellList.slice(order.length).map(function (c, k) {
        return cellWrap(order.length + k, '<div class="m6__cell-empty">单元' + (order.length + k + 1) + '</div>');
      }).join('');
    }

    return '<div class="ed-mod m6__module' + modOn + schemeCls + '" data-comp="module" style="' + containerStyle(s) + '">' +
      '<span class="m6__name">' + esc('头部导航') + '</span>' +
      '<div class="m6" style="align-items:' + alignH + ';justify-content:' + alignV + ';">' +
        cellsHTML +
      '</div>' +
    '</div>';
  }

  /* ---------- 结构7：底部页脚（4 个内容单元格 + 版权单元格） ---------- */
  function renderM7(s) {
    var h = s.header || {};
    var colsCfg = h.cols || {};
    var cp = h.copyright || {};
    var active = h.active;
    var leafSel = h.leaf || '';
    var hiddenMap = h.hidden || {};
    var deletedMap = h.deleted || {};
    function isHidden(k) { return !!hiddenMap[k]; }
    function isDeleted(k) { return !!deletedMap[k]; }

    /* 单元格外壳：hover / 选中时蓝框 + 左上角名称 */
    function cell(key, name, inner, styleCss, extra) {
      if (isHidden(key) || isDeleted(key)) return '';
      var on = (active === key && !leafSel) ? ' is-on' : '';
      return '<div class="m6__comp m7__cell' + on + (extra ? ' ' + extra : '') + '" data-comp="' + key + '"' +
        (styleCss ? ' style="' + styleCss + '"' : '') + '>' +
        '<span class="m6__name">' + esc(name) + '</span>' +
        inner +
      '</div>';
    }
    /* 叶子（版权文本） */
    function leaf(key, name, ic, inner, cls, styleCss) {
      var on = leafSel === key ? ' is-on' : '';
      return '<span class="m6-leaf' + on + (cls ? ' ' + cls : '') + '" data-leaf="' + key + '"' +
        (styleCss ? ' style="' + styleCss + '"' : '') + '>' +
        '<span class="m6__name">' + (ic ? icon(ic) : '') + esc(name) + '</span>' +
        inner +
      '</span>';
    }
    function cellStyleCss(st) {
      if (!st) return '';
      var padVals = (st.padMode || 'uni') === 'ind'
        ? [st.padT, st.padR, st.padB, st.padL]
        : [st.pad, st.pad, st.pad, st.pad];
      var hasPad = padVals.some(function (v) { return Number(v) > 0; });
      return style({
        background: st.bgOn ? st.bg : '',
        'border-radius': (st.bgOn || st.borderOn) ? radiusCSS(s, st, 'radius') : '',
        padding: hasPad ? padCSS(s, st, 'pad') : '',
        border: st.borderOn ? dimVal(s, st.borderWidth != null ? st.borderWidth : 1) + ' ' + (st.borderStyle || 'solid') + ' ' + (st.border || '#d0d5dd') : '',
        'box-shadow': st.shadow && st.shadow.on ? shadowCss(st.shadow) : ''
      });
    }
    function alignCss(hh, vv) {
      var css = '';
      var map = { start: 'flex-start', center: 'center', end: 'flex-end' };
      if (hh) css += 'align-items:' + (map[hh] || 'flex-start') + ';';
      if (vv) css += 'justify-content:' + (map[vv] || 'flex-start') + ';';
      return css;
    }

    /* 列内容 */
    function colInner(key) {
      var c = colsCfg[key] || {};
      var title = '<div class="m7-col__title">' + esc(c.title || '') + '</div>';
      if (key === 'col1') {
        return title + '<div class="m7-col__lines">' + (c.lines || []).map(function (t) {
          return '<div class="m7-col__line">' + esc(t) + '</div>';
        }).join('') + '</div>';
      }
      if (key === 'col2' || key === 'col3') {
        return title + '<div class="m7-col__links">' + (c.items || []).map(function (t) {
          return '<div class="m7-col__link">' + esc(t) + '</div>';
        }).join('') + '</div>';
      }
      /* col4 联系我们 */
      return title +
        '<div class="m7-col__phone">' + esc(c.phone || '') + '</div>' +
        '<div class="m7-col__email">' + esc(c.email || '') + '</div>' +
        '<div class="m7-col__mailicon">' +
          '<span class="m7-col__mailbox">' + icon('mail') + '</span>' +
          '<span class="m7-col__mailtext">' + esc(c.iconLabel || 'Email') + '</span>' +
        '</div>' +
        '<div class="m7-col__hours">' + esc(c.hours || '') + '</div>';
    }

    /* 配色方案（页脚配色） */
    var schemeMap = {
      creamDark: { bg: '#2f2f2f', title: '#ffffff', text: '#9d9d9d', line: 'rgba(255,255,255,.16)' },
      light: { bg: '#ffffff', title: '#1f2328', text: '#6b7079', line: 'rgba(0,0,0,.12)' },
      brand: { bg: '#12325c', title: '#ffffff', text: '#a8c0e0', line: 'rgba(255,255,255,.2)' }
    };
    var sch = schemeMap[h.scheme] || schemeMap.creamDark;
    var schemeStyle = ';background:' + sch.bg +
      ';--ft-title:' + sch.title + ';--ft-text:' + sch.text + ';--ft-line:' + sch.line + ';';

    var cells = (h.cells && h.cells.length) ? h.cells : [];
    var order = (h.order && h.order.length) ? h.order : ['col1', 'col2', 'col3', 'col4', 'copyright'];
    var NAMES = { col1: '单元格1', col2: '单元格2', col3: '单元格3', col4: '单元格4', copyright: '版权' };

    function cellWrap(i, inner, extraCls) {
      var c = cells[i] || {};
      var mode = c.colMode || 'custom';
      var wPct = mode === 'custom'
        ? (Math.max(1, Math.min(12, Number(c.customCols) || 12)) / 12) * 100
        : 100 / (Math.max(1, Math.min(12, Number(c.cols) || 4)));
      wPct = Math.max(8, Math.min(100, wPct));
      return '<div class="m7__cellwrap' + (extraCls ? ' ' + extraCls : '') + '" style="width:' +
        (Math.round(wPct * 100) / 100) + '%;">' + inner + '</div>';
    }

    var cellsHTML = order.map(function (key, i) {
      var c = cells[i] || {};
      var stCss = cellStyleCss(c.style);
      var align = alignCss(c.alignH, c.alignV);
      if (key === 'copyright') {
        var inner = (cp.textHidden ? '' :
          '<span class="m7-copy__text">' + esc(cp.text || '') + '</span>') +
          (cp.showLifisher
            ? '<span class="m7-copy__lifisher">' + icon('sparkle') + '<b>Lifisher</b></span>' : '') +
          (cp.lifisherText ? '<span class="m7-copy__extra">' + esc(cp.lifisherText) + '</span>' : '');
        var cpCell = cell(key, NAMES[key], '<div class="m7-copy" style="' + align + '">' + inner + '</div>',
          stCss, 'm7__cell--copy');
        return cpCell ? cellWrap(i, cpCell, 'm7__cellwrap--copy') : '';
      }
      var colCell = cell(key, NAMES[key],
        '<div class="m7-col" style="' + align + '">' + colInner(key) + '</div>', stCss);
      return colCell ? cellWrap(i, colCell) : '';
    }).join('');

    /* 多于 5 个单元格：占位 */
    if (cells.length > order.length) {
      cellsHTML += cells.slice(order.length).map(function (c, k) {
        return cellWrap(order.length + k, '<div class="m6__cell-empty">单元格' + (order.length + k + 1) + '</div>');
      }).join('');
    }

    var modOn = (active === 'module' || !active) ? ' is-on' : '';
    var wm = h.widthMode === 'full' ? ' is-full' : ' is-contain';
    var alignH = { start: 'flex-start', center: 'center', end: 'flex-end' }[h.containerAlignH] || 'flex-start';
    var alignV = { start: 'flex-start', center: 'center', end: 'flex-end' }[h.containerAlignV] || 'flex-start';

    return '<div class="ed-mod m6__module m7__module' + modOn + '" data-comp="module" style="' + containerStyle(s) + schemeStyle + '">' +
      '<span class="m6__name">' + esc('底部页脚') + '</span>' +
      '<div class="m6 m7' + wm + '" style="align-items:' + alignH + ';justify-content:' + alignV + ';">' +
        cellsHTML +
      '</div>' +
    '</div>';
  }

  /* ---------- 对外 ---------- */
  var LABELS = { m4: '复合列表', m1: '双排列表', m2: '单排列表', m3: '多排列表', m5: '轮播列表', m6: '头部导航', m7: '底部页脚' };
  var ICONS = { m4: 'grid', m1: 'layers', m2: 'image', m3: 'list', m5: 'carousel', m6: 'navLayout', m7: 'footer' };

  window.EdCanvas = {
    LABELS: LABELS,
    render: function (s) {
      var inner;
      if (s.structure === 'm6') {
        /* 头部导航：每个组件自带选中框与名称，不套模块级标签 */
        return '<div class="ed-select ed-select--comps" style="width:' + s.layout.width + '%">' +
          renderM6(s) +
        '</div>';
      }
      if (s.structure === 'm7') {
        /* 底部页脚：单元格 / 版权文本各自带选中框与名称 */
        return '<div class="ed-select ed-select--comps" style="width:' + s.layout.width + '%">' +
          renderM7(s) +
        '</div>';
      }
      if (s.structure === 'm1') inner = renderM1(s);
      else if (s.structure === 'm2') inner = renderM2(s);
      else if (s.structure === 'm3') inner = renderM3(s);
      else if (s.structure === 'm5') inner = renderM5(s);
      else inner = renderM4(s);
      return '<div class="ed-select" style="width:' + s.layout.width + '%">' +
        '<span class="ed-tag">' + icon(ICONS[s.structure] || 'grid') + LABELS[s.structure] + '</span>' +
        inner +
      '</div>';
    }
  };
})();
