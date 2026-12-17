/* =========================================================
   editor.js — 装修端 · 小鱼AI
   配置来源：BannerStore 已发布版本（运营后台发布后同步）
   生成结果：BannerRender 用 Canvas 真实产出 PNG
   ========================================================= */
(function () {
  'use strict';

  var D = window.BANNER_DATA;
  var qs = new URLSearchParams(location.search);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var published = window.BannerStore.getPublished();
  var wf = published.workflow;

  /* 前台临时状态：刷新后回到已发布配置 */
  var state = {
    layout: wf.layout,
    copy: true,
    ratio: wf.ratio,
    count: wf.count,
    resolution: wf.resolution,
    textModel: wf.textModel,
    imageModel: wf.imageModel,
    templateId: null,
    refImage: null,
    refName: '',
    refImages: []
  };
  var touched = false;      // 用户是否临时改过配置
  var isGenerating = false;
  var reviewRisk = false;   // 审核未通过但保留结果时置位
  var tplCat = null;
  var textError = '';

  var HERO_COPY = {
    eyebrow: 'PERFECT BALANCE',
    title: 'THE SOUND OF\nNATURE',
    desc: 'Enjoying the music feast at this moment is as if you are in person, intoxicated by the beautiful music melody and indulged in your home.',
    cta: 'READ MORE'
  };

  $$('[data-ic]').forEach(function (n) { n.innerHTML = UI.icon(n.getAttribute('data-ic')); });

  /* 店铺图 */
  [['--1', D.photos.headphone], ['--2', D.photos.product], ['--3', D.photos.interiorA]].forEach(function (c) {
    var el = document.querySelector('.site-card-img' + c[0]);
    if (el) el.style.backgroundImage = 'url("' + c[1] + '")';
  });

  /* 画布主图（装修展示，不参与 AI 生成） */
  /* ================= 画布轮播 ================= */
  var slides = [];          // { html, overlayOpacity? } 轮播页与装修样式
  var DEFAULT_OVERLAY_OPACITY = 40;
  var slideIdx = 0;

  function renderSlides() {
    var host = $('#heroSlides');
    host.innerHTML = slides.map(function (s, i) {
      var overlay = s.overlayOpacity === undefined ? '' : ' style="--hero-overlay-opacity:' + s.overlayOpacity / 100 + '"';
      return '<div class="hero-slide' + (i === slideIdx ? ' is-on' : '') + '"' + overlay + '>' + s.html + '</div>';
    }).join('');
    $('#heroDots').innerHTML = slides.map(function (s, i) {
      return '<i class="' + (i === slideIdx ? 'is-on' : '') + '" title="第 ' + (i + 1) + ' 张"></i>';
    }).join('');
  }

  function goSlide(i) {
    slideIdx = (i + slides.length) % slides.length;
    $$('.hero-slide').forEach(function (el, k) { el.classList.toggle('is-on', k === slideIdx); });
    $$('#heroDots i').forEach(function (el, k) { el.classList.toggle('is-on', k === slideIdx); });
    updateOverlayControl();
  }

  function updateOverlayControl() {
    var opacity = slides[slideIdx].overlayOpacity;
    var settings = $('#heroOverlaySettings');
    settings.hidden = opacity === undefined;
    if (settings.hidden) {
      settings.open = false;
      return;
    }
    $('#heroOverlayOpacity').value = opacity;
    $('#heroOverlayValue').textContent = opacity + '%';
  }

  $('#heroOverlaySettings').addEventListener('click', function (event) { event.stopPropagation(); });
  $('#heroOverlayOpacity').addEventListener('input', function () {
    var opacity = Number(this.value);
    slides[slideIdx].overlayOpacity = opacity;
    $('.hero-slide.is-on').style.setProperty('--hero-overlay-opacity', opacity / 100);
    updateOverlayControl();
  });

  function pushSlide(html, overlayOpacity) {
    slides.push({ html: html, overlayOpacity: overlayOpacity });
    renderSlides();
    goSlide(slides.length - 1);
  }

  /* 首屏 3 张（原本的轮播占位） */
  function bannerHTML(spec) {
    var tmp = document.createElement('div');
    UI.renderBanner(tmp, spec);
    return tmp.outerHTML;
  }
  /* 默认两张轮播（第三张已去掉）：干净克制的排版，小字 + 细按钮 */
  slides = [
    { html: bannerHTML({ layout: 'center', copy: true, copyData: { eyebrow: 'NEW · ACOUSTIC', title: '听见\n自然的声音', desc: '轻盈佩戴，沉浸每一段旋律。', cta: '探索新品' }, photo: D.photoFiles.headphone, ratio: '16:9', theme: 'dark' }) },
    { html: bannerHTML({ layout: 'left-img', overlay: true, copy: true, copyData: { eyebrow: 'AUTUMN COLLECTION', title: '为日常空间\n添一点温度', desc: '天然材质，柔和光线，恰到好处。', cta: '浏览系列' }, photo: D.photoFiles.interiorA, ratio: '16:9', theme: 'dark' }) }
  ];
  renderSlides();

  $('#heroPrev').addEventListener('click', function (e) { e.stopPropagation(); goSlide(slideIdx - 1); });
  $('#heroNext').addEventListener('click', function (e) { e.stopPropagation(); goSlide(slideIdx + 1); });
  $('#heroDots').addEventListener('click', function (e) {
    e.stopPropagation();
    var i = $$('#heroDots i').indexOf(e.target);
    if (i > -1) goSlide(i);
  });

  /* ================= 模型下拉 ================= */
  function fillModels(sel, list, current) {
    sel.innerHTML = list.map(function (m) {
      return '<option value="' + m.id + '">' + m.name + '</option>';
    }).join('');
    sel.value = current;
  }
  fillModels($('#textModel'), D.textModels, state.textModel);
  fillModels($('#imageModel'), D.imageModels, state.imageModel);

  function modelName(id) {
    for (var i = 0; i < D.imageModels.length; i++) if (D.imageModels[i].id === id) return D.imageModels[i].name;
    return id;
  }

  function dims() {
    var s = BannerRender.ratioSize(state.ratio, state.resolution);
    return s;
  }

  function updateDock() {
    $('#layoutSel').value = state.layout;
    $('#copySel').value = state.copy ? '1' : '0';
    $('#ratioSel').value = state.ratio;
    $('#countSel').value = String(state.count);
    $('#resSel').value = state.resolution;
    $('#textModel').value = state.textModel;
    $('#imageModel').value = state.imageModel;
    var d = dims();
    $('#sizeW').value = d[0];
    $('#sizeH').value = d[1];
    var t = state.templateId ? UI.getTemplate(state.templateId) : null;
    $('#appliedTpl').hidden = !t;
    if (t) $('#appliedName').textContent = t.name;
  }

  /* ================= 生成配置弹层 ================= */
  var cfgPop = $('#cfgPop');

  function openCfg() {
    closeTplPop();
    updateDock();
    cfgPop.classList.add('is-open');
    cfgPop.setAttribute('aria-hidden', 'false');
  }
  function closeCfg() {
    cfgPop.classList.remove('is-open');
    cfgPop.setAttribute('aria-hidden', 'true');
  }
  $('#settingsBtn').addEventListener('click', function (e) {
    e.stopPropagation();
    if (cfgPop.classList.contains('is-open')) closeCfg();
    else openCfg();
  });
  $('#cfgClose').addEventListener('click', closeCfg);
  document.addEventListener('click', function (e) {
    if (!cfgPop.classList.contains('is-open')) return;
    if (cfgPop.contains(e.target) || e.target.closest('#settingsBtn')) return;
    closeCfg();
  });

  var layoutSel = $('#layoutSel');
  layoutSel.innerHTML = D.layouts.map(function (l) {
    return '<option value="' + l.id + '">' + l.select + '</option>';
  }).join('');
  layoutSel.addEventListener('change', function () {
    state.layout = layoutSel.value;
    touched = true;
    updateDock();
    UI.toast('图文布局：' + UI.layoutMeta(state.layout).name);
  });
  $('#copySel').addEventListener('change', function () {
    /* 只改文案开关，不清空模版：风格提示词与参考图仍然生效 */
    state.copy = this.value === '1';
    touched = true;
    updateDock();
    UI.toast(state.copy ? '将生成文案' : '不生成文案，仅输出纯净图片');
  });
  $('#ratioSel').addEventListener('change', function () {
    state.ratio = this.value; touched = true; updateDock();
  });
  $('#countSel').addEventListener('change', function () {
    state.count = Number(this.value); touched = true; updateDock();
  });
  $('#resSel').addEventListener('change', function () {
    state.resolution = this.value; touched = true; updateDock();
  });
  $('#textModel').addEventListener('change', function () { state.textModel = this.value; touched = true; });
  $('#imageModel').addEventListener('change', function () { state.imageModel = this.value; touched = true; });

  /* ================= 参考图（决定走 id:6） ================= */
  var refFile = $('#refFile');

  /* ---- 添加参考图：悬浮菜单 + 链接输入 ---- */
  var attachPop = $('#attachPop');
  var attachOpen = false;
  var apLoading = false;
  var apDataUrl = '';   /* 链接校验通过后转成的 base64 */

  function setAttachPane(name) {
    $$('.attach-pop__pane', attachPop).forEach(function (p) {
      p.classList.toggle('is-active', p.getAttribute('data-apane') === name);
    });
  }
  function openAttach() {
    attachOpen = true;
    setAttachPane('menu');
    resetLinkPane();
    attachPop.classList.add('is-open');
    attachPop.setAttribute('aria-hidden', 'false');
  }
  function closeAttach() {
    attachOpen = false;
    attachPop.classList.remove('is-open');
    attachPop.setAttribute('aria-hidden', 'true');
  }
  function resetLinkPane() {
    var inp = $('#apUrl'), hint = $('#apHint'), add = $('#apAdd');
    if (inp) { inp.value = ''; inp.classList.remove('is-err'); }
    if (hint) { hint.textContent = '粘贴后自动校验，加载成功才可添加'; hint.className = 'attach-pop__hint'; }
    if (add) add.disabled = true;
    apLoading = false;
    apDataUrl = '';
  }

  /* 试载链接：成功才允许添加，避免把死链带进合成流程 */
  var apTimer = null;
  function probeUrl(url) {
    var hint = $('#apHint'), add = $('#apAdd'), inp = $('#apUrl');
    if (!url) { resetLinkPane(); return; }
    if (!/^https?:\/\//i.test(url)) {
      if (hint) { hint.textContent = '请填写以 http:// 或 https:// 开头的完整链接'; hint.className = 'attach-pop__hint is-err'; }
      if (inp) inp.classList.add('is-err');
      if (add) add.disabled = true;
      return;
    }
    if (hint) { hint.textContent = '正在校验链接…'; hint.className = 'attach-pop__hint'; }
    if (add) add.disabled = true;
    apLoading = true;
    clearTimeout(apTimer);
    apTimer = setTimeout(function () {
      var img = new Image();
      img.crossOrigin = 'anonymous';
      var done = false;
      var finish = function (ok, msg) {
        if (done) return;
        done = true;
        apLoading = false;
        if (hint) {
          hint.textContent = msg;
          hint.className = 'attach-pop__hint ' + (ok ? 'is-ok' : 'is-err');
        }
        if (inp) inp.classList.toggle('is-err', !ok);
        if (add) add.disabled = !ok;
      };
      img.onload = function () {
        /* 转成 base64 再入库：避免服务端 SSRF 拦截内网/非公开链接，也避免外链无 CORS 污染 Canvas */
        var dataUrl = '';
        try {
          var cv = document.createElement('canvas');
          cv.width = img.naturalWidth; cv.height = img.naturalHeight;
          cv.getContext('2d').drawImage(img, 0, 0);
          dataUrl = cv.toDataURL('image/jpeg', 0.92);
        } catch (err) {
          finish(false, '该链接不允许跨域读取，请换一个公开图片直链');
          return;
        }
        apDataUrl = dataUrl;
        finish(true, '链接可用 · ' + img.naturalWidth + '×' + img.naturalHeight);
      };
      img.onerror = function () { finish(false, '无法加载，请确认是公开可访问的图片直链'); };
      setTimeout(function () { finish(false, '加载超时，请检查链接或稍后重试'); }, 12000);
      img.src = url;
    }, 350);
  }

  function addRefImage(url, name) {
    if (state.refImages.length >= 3) {
      UI.toast('参考图最多 3 张', 'warn');
      return false;
    }
    state.refImages.push({ url: url, name: name || '链接图片' });
    state.refImage = state.refImages[0].url;
    state.refName = state.refImages[0].name;
    renderMediaRow();
    updateSend();
    return true;
  }

  $('#attachBtn').addEventListener('click', function (e) {
    e.stopPropagation();
    if (attachOpen) { closeAttach(); return; }
    openAttach();
  });
  $('#apLocal').addEventListener('click', function () {
    closeAttach();
    refFile.click();
  });
  $('#apLink').addEventListener('click', function () {
    setAttachPane('link');
    setTimeout(function () { var i = $('#apUrl'); if (i) i.focus(); }, 30);
  });
  $('#apBack').addEventListener('click', function () { resetLinkPane(); setAttachPane('menu'); });
  $('#apCancel').addEventListener('click', closeAttach);
  $('#apUrl').addEventListener('input', function () { probeUrl(this.value.trim()); });
  $('#apUrl').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !$('#apAdd').disabled) $('#apAdd').click();
  });
  $('#apAdd').addEventListener('click', function () {
    var url = ($('#apUrl').value || '').trim();
    if (!url || apLoading) return;
    if (!apDataUrl) { UI.toast('链接尚未校验通过', 'warn'); return; }
    try {
      var host = new URL(url).hostname;
      /* 存 base64 而非原始链接：不依赖外链持续可访问，也不会被服务端 SSRF 拦截 */
      if (addRefImage(apDataUrl, host)) {
        closeAttach();
        UI.toast('已添加链接图片，将走 id:6 图生图');
      }
    } catch (err) { UI.toast('链接格式不正确', 'warn'); }
  });
  /* 直接粘贴：图片文件或图片链接自动转成参考图，不用点菜单 */
  $('#promptInput').addEventListener('paste', function (e) {
    var cd = e.clipboardData;
    if (!cd) return;
    var files = Array.prototype.slice.call(cd.files || []).filter(function (f) {
      return /^image\//.test(f.type);
    });
    if (files.length) {
      e.preventDefault();
      files.slice(0, 3 - state.refImages.length).forEach(function (f) {
        UI.readFile(f, function (url) {
          if (addRefImage(url, f.name)) {
            UI.toast('已添加粘贴的图片，将走 id:6 图生图');
          }
        });
      });
      return;
    }
    var text = (cd.getData('text') || '').trim();
    if (/^https?:\/\/[^\s]+\.(png|jpe?g|webp|gif|bmp)(\?[^\s]*)?$/i.test(text)) {
      e.preventDefault();
      addRefImage(text, (function () { try { return new URL(text).hostname; } catch (x) { return '链接图片'; } })());
      UI.toast('已识别图片链接并添加，将走 id:6 图生图');
    }
  });

  /* 点外部 / Esc 关闭 */
  document.addEventListener('click', function (e) {
    if (!attachOpen) return;
    if (attachPop.contains(e.target) || e.target.closest('#attachBtn')) return;
    closeAttach();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && attachOpen) closeAttach();
  });
  refFile.addEventListener('change', function () {
    var files = Array.prototype.slice.call(refFile.files || [], 0, 3 - state.refImages.length);
    refFile.value = '';
    Promise.all(files.map(function (file) {
      return new Promise(function (resolve) {
        var reader = new FileReader();
        reader.onload = function () { resolve({ url: reader.result, name: file.name }); };
        reader.onerror = function () { resolve(null); };
        reader.readAsDataURL(file);
      });
    })).then(function (items) {
      var valid = items.filter(Boolean);
      valid.forEach(function (item) { addRefImage(item.url, item.name); });
      if (valid.length) UI.toast('已添加产品参考图，将走 id:6 图生图');
      if (valid.length !== items.length) UI.toast('部分图片读取失败，请重新上传', 'warn');
    });
  });

  /* ================= 媒体条（模版图与参考图，水平并行排列） ================= */
  function renderMediaRow() {
    var host = $('#inputMedia');
    if (!host) return;

    var t = state.templateId ? UI.getTemplate(state.templateId) : null;
    var hasRefs = state.refImages && state.refImages.length > 0;

    if (!t && !hasRefs) {
      host.hidden = true;
      host.innerHTML = '';
      return;
    }

    host.hidden = false;
    var html = '';

    // 1. 模版缩略图
    if (t) {
      var tplImg = t.gallery || t.cover;
      html += '<span class="input-tpl__thumb" id="inputTplChip" title="模版：' + UI.escapeHTML(t.name) + '（点击放大）">' +
        '<img src="' + UI.escapeHTML(tplImg) + '" alt="' + UI.escapeHTML(t.name) + '">' +
        '<button type="button" id="inputTplX" title="移除模版">×</button>' +
      '</span>';
    }

    // 2. 参考图缩略图
    if (hasRefs) {
      state.refImages.forEach(function (item, idx) {
        var refTitle = item.name || '参考图';
        if (/^https?:/i.test(item.url)) refTitle = refTitle + ' · 链接图';
        html += '<span class="input-tpl__thumb input-ref-thumb" data-ref-idx="' + idx + '" title="参考图：' + UI.escapeHTML(refTitle) + '（点击放大）">' +
          '<img src="' + item.url + '" alt="参考图">' +
          '<button type="button" class="input-img-x" data-idx="' + idx + '" title="移除此参考图">×</button>' +
        '</span>';
      });
    }

    host.innerHTML = html;

    // 模版图放大与删除
    var tplChip = $('#inputTplChip', host);
    if (tplChip) {
      tplChip.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        zoomImage(t.gallery || t.cover, '模版封面 · ' + t.name, '');
      });
      $('#inputTplX', host).addEventListener('click', function (e) {
        e.stopPropagation();
        if (input.value.trim() === t.prompt) input.value = '';
        state.templateId = null;
        state.layout = wf.layout;
        renderMediaRow();
        updateDock();
        updateSend();
      });
    }

    // 参考图放大与删除
    $$('.input-ref-thumb', host).forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        var idx = parseInt(el.getAttribute('data-ref-idx'), 10);
        var item = state.refImages[idx];
        if (item) zoomImage(item.url, '参考图预览 · ' + item.name);
      });
    });

    $$('.input-img-x', host).forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var idx = parseInt(btn.getAttribute('data-idx'), 10);
        state.refImages.splice(idx, 1);
        if (state.refImages.length > 0) {
          state.refImage = state.refImages[0].url;
          state.refName = state.refImages[0].name;
        } else {
          state.refImage = null;
          state.refName = '';
          UI.toast('已移除全部参考图，回到文生图（id:8）');
        }
        renderMediaRow();
        updateSend();
      });
    });
  }

  function renderInputImages() { renderMediaRow(); }
  function clearInputImages() {
    state.refImages = [];
    state.refImage = null;
    state.refName = '';
    renderMediaRow();
  }

  /* ================= 提示词模版 ================= */
  var pop = $('#tplPop');

  function renderTplPop() {
    var templates = window.BannerStore.templates().filter(function (template) {
      return template.status === '已发布';
    });
    var counts = UI.templateCategoryCounts(templates);
    if (tplCat !== null && !counts.has(tplCat)) tplCat = null;

    var tabs = $('#tplCategoryTabs');
    var focused = tabs.contains(document.activeElement);
    tabs.replaceChildren();
    [null].concat(Array.from(counts.keys())).forEach(function (category) {
      var tab = document.createElement('button');
      var active = category === tplCat;
      tab.type = 'button';
      tab.className = 'tpl-pop__tab' + (active ? ' is-active' : '');
      tab.setAttribute('aria-pressed', active);
      if (category !== null) tab.dataset.category = category;
      tab.textContent = category === null ? '全部' : category;
      tabs.appendChild(tab);
      if (active && focused) tab.focus();
    });

    var list = tplCat === null ? templates : templates.filter(function (template) {
      return template.category === tplCat;
    });
    var host = $('#tplList');
    if (!list.length) {
      host.innerHTML = '<div class="tpl-gallery__empty">该分类下暂无模版</div>';
      return;
    }
    host.innerHTML = '<div class="tpl-gallery">' + list.map(function (t) {
      var meta = UI.layoutMeta(t.layout);
      var img = t.gallery || t.cover;
      return '<figure class="tpl-tile' + (state.templateId === t.id ? ' is-active' : '') + '" data-id="' + t.id + '" tabindex="0" role="button">' +
        '<img src="' + UI.escapeHTML(img) + '" alt="' + UI.escapeHTML(t.name) + '">' +
        '<span class="tpl-tile__same">做同款</span>' +
        '<span class="tpl-tile__check">' + UI.icon('check') + '</span>' +
        '<figcaption class="tpl-tile__info">' +
          '<b>' + UI.escapeHTML(t.name) + '</b>' +
          '<span class="tpl-tile__tags">' +
            '<em>' + meta.name + '</em>' +
          '</span>' +
          '<p>' + UI.escapeHTML(t.desc) + '</p>' +
        '</figcaption>' +
      '</figure>';
    }).join('') + '</div>';

    $$('.tpl-tile', host).forEach(function (tile) {
      tile.addEventListener('click', function (e) {
        e.stopPropagation();
        useTemplate(tile.getAttribute('data-id'));
      });
      tile.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); useTemplate(tile.getAttribute('data-id')); }
      });
    });
  }

  function useTemplate(id) {
    var t = UI.getTemplate(id);
    if (!t) return;
    var previous = state.templateId && UI.getTemplate(state.templateId);
    if (!input.value.trim() || (previous && input.value.trim() === previous.prompt)) {
      input.value = state.refImage ? '' : (t.prompt || '');
    }
    state.layout = t.layout;
    touched = true;
    attachTemplateChip(t);
    updateDock();
    closeTplPop();
    input.focus();
    UI.toast('已应用「' + t.name + '」· ' + UI.layoutMeta(t.layout).name);
  }

  function attachTemplateChip(t) {
    state.templateId = t ? t.id : null;
    renderMediaRow();
    updateSend();
  }
  function clearInputTpl() {
    if (state.templateId) state.layout = wf.layout;
    state.templateId = null;
    updateDock();
    renderMediaRow();
    updateSend();
  }

  function openTplPop() {
    closeCfg();
    renderTplPop();
    pop.classList.add('is-open');
    pop.setAttribute('aria-hidden', 'false');
  }
  function closeTplPop() {
    pop.classList.remove('is-open');
    pop.setAttribute('aria-hidden', 'true');
  }
  $('#tplBtn').addEventListener('click', function (e) {
    e.stopPropagation();
    if (pop.classList.contains('is-open')) closeTplPop();
    else openTplPop();
  });
  $('#tplClose').addEventListener('click', closeTplPop);
  $('#tplCategoryTabs').addEventListener('click', function (event) {
    var tab = event.target.closest('.tpl-pop__tab');
    if (!tab) return;
    event.stopPropagation();
    tplCat = tab.getAttribute('data-category');
    renderTplPop();
  });
  document.addEventListener('click', function (e) {
    if (!pop.classList.contains('is-open')) return;
    if (pop.contains(e.target) || e.target.closest('#tplBtn')) return;
    closeTplPop();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    closeRowMenu();
    if (pop.classList.contains('is-open')) closeTplPop();
    else if (cfgPop.classList.contains('is-open')) closeCfg();
  });
  function closeRowMenu() {}

  function craftCopy() {
    return {
      title: 'Discover the Product',
      subtitle: 'Explore the design',
      desc: 'Take a closer look at the product and its details.',
      tags: []
    };
  }

  function apiConfig() {
    var a = window.BannerStore.getApi();
    return a && a.base && a.key ? a : null;
  }

  function sizeStr(ratio, resolution) {
    return BannerRender.ratioSize(ratio, resolution).join('*');
  }

  function modelReference(url) {
    if (/^data:image\//i.test(url)) return Promise.resolve(url);
    return fetch(url).then(function (response) {
      if (!response.ok) throw new Error('无法读取模版场景参考图');
      return response.blob();
    }).then(function (blob) {
      return new Promise(function (resolve, reject) {
        var reader = new FileReader();
        reader.onload = function () { resolve(reader.result); };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    }).catch(function (error) {
      if (/^https?:\/\//i.test(url) && new URL(url).origin !== location.origin) return url;
      throw error;
    });
  }

  /* 参考图固定在「图 1」，用户产品图从「图 2」起；总数最多 4 张 */
  function imageReferences(snap, tpl) {
    var products = snap.refImages.map(function (ref) { return ref.url; });
    var scenes = (tpl && tpl.refs || []).filter(Boolean);
    scenes = scenes.slice(0, 1);
    products = products.slice(0, 4 - scenes.length);
    return { products: products, scenes: scenes };
  }

  /* 把节点提示词里的变量占位替换成本次实际值 */
  function fillVars(text, prompt, snap, tpl) {
    var meta = UI.layoutMeta(snap.layout);
    var style = (tpl && tpl.stylePrompt) || '（无）';
    return String(text || '')
      .replace(/\{\{用户输入\}\}/g, prompt || '')
      .replace(/\{\{风格提示词\}\}/g, style)
      .replace(/\{\{图文布局\}\}/g, meta.name)
      .replace(/\{\{图文布局规则\}\}/g, meta.composition || '')
      .replace(/\{\{画幅比例\}\}/g, snap.ratio || '16:9');
  }

  function buildImagePrompt(prompt, snap, tpl, references, enhanced) {
    /* id:8 文生图：优先使用 id:5 增强出的英文提示词 */
    if (snap.node.id === '8') {
      return enhanced || fillVars(snap.prompts.image8, prompt, snap, tpl);
    }
    /* id:6 图生图：节点提示词已自带图片角色、布局与无字规则，填变量即可 */
    return fillVars(snap.prompts.image6, prompt, snap, tpl);
  }

  /* ================= id:5 提示词增强（真实调用文本模型） ================= */
  function callEnhance(prompt, snap, tpl) {
    var cfg = apiConfig();
    if (!cfg) return Promise.resolve(null);
    var sys = fillVars(snap.prompts.enhance, prompt, snap, tpl);
    return requestRaw(cfg, snap.textModel, [
      { role: 'system', content: '你只负责把用户需求改写成一条英文的文生图提示词，除此之外不输出任何内容。' },
      { role: 'user', content: sys + '\n\n请直接输出那条英文画面提示词。' }
    ]).then(function (text) {
      if (!text || !/[a-zA-Z]/.test(text)) return null;
      return text.trim();
    }).catch(function () { return null; });
  }

  function requestRaw(cfg, model, messages) {
    var body = { model: model, messages: messages, temperature: 0.7, max_tokens: 900 };
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 60000);
    return fetch(cfg.base.replace(/\/+$/, '') + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.key },
      body: JSON.stringify(body),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok) throw new Error((j && j.error && j.error.message) || ('HTTP ' + r.status));
        var content = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
        return typeof content === 'string' ? content : null;
      });
    }).finally(function () { clearTimeout(timer); });
  }

  /* ================= 重复图检测：输出不能和任何输入图几乎一样 ================= */
  function imageSignature(url) {
    return new Promise(function (resolve) {
      var img = new Image();
      var done = false;
      function finish(v) { if (!done) { done = true; resolve(v); } }
      if (/^https?:/i.test(url)) img.crossOrigin = 'anonymous';
      img.onload = function () {
        try {
          var cv = document.createElement('canvas');
          cv.width = 16; cv.height = 16;
          var ctx = cv.getContext('2d');
          ctx.drawImage(img, 0, 0, 16, 16);
          var d = ctx.getImageData(0, 0, 16, 16).data;
          var g = [];
          for (var i = 0; i < d.length; i += 4) g.push(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
          finish(g);
        } catch (e) { finish(null); }
      };
      img.onerror = function () { finish(null); };
      setTimeout(function () { finish(null); }, 15000);
      img.src = url;
    });
  }

  function sigDiff(a, b) {
    if (!a || !b || a.length !== b.length) return Infinity;
    var s = 0;
    for (var i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]);
    return s / a.length;
  }

  function callQwen(prompt, snap, tpl, enhanced) {
    var cfg = apiConfig();
    if (!cfg) return Promise.reject(new Error('请先配置生图接口'));
    var references = imageReferences(snap, tpl);
    return Promise.all(references.products.concat(references.scenes).map(modelReference)).then(function (images) {
      var products = images.slice(0, references.products.length);
      var scenes = images.slice(references.products.length);
      var centerProduct = snap.layout === 'top-img';
      var inputSigs = [];

      function generate(useSceneImages, issues, attemptsLeft) {
        var activeScenes = useSceneImages ? scenes : [];
        /* 参考图固定排在「图 1」，产品图从「图 2」开始 */
        var inputImages = activeScenes.concat(products);
        var imagePrompt = buildImagePrompt(prompt, snap, tpl, { products: products, scenes: activeScenes }, enhanced);
        if (scenes.length && !useSceneImages) {
          imagePrompt += '\n重新选址和布光，把原有风格用于全新的实拍场景。改变建筑轮廓、支撑道具和拍摄角度。保持用户指定的商品特征与本次布局。';
        }
        if (issues.length) {
          imagePrompt += '\n本次重拍必须修正：' + issues.map(function (issue) { return issue.retry; }).join(' ');
        }
        var body = {
          model: snap.imageModel,
          prompt: imagePrompt,
          size: sizeStr(snap.ratio, snap.resolution),
          n: 1,
          prompt_extend: false,
          watermark: false,
          negative_prompt: '文字，汉字，英文字母，数字，百分比，尺寸标注，印字，标签文字，包装说明，水印，签名，按钮，菜单，图标，界面，弹窗，字幕，屏幕文字，版式，伪文字，纯色色带，横向硬切，垂直接缝，拼接缝，文字面板，拼贴，双联画，分屏，原图返回，重复产品，两个产品，text, lettering, letters, numbers, percentage, caption, subtitle, watermark, signature, label, logo, UI, interface, button, menu, icon, screen text, pseudo-text, solid color bars, hard horizontal seams, vertical seam, split panels, collage, split screen, duplicated input, identical to input, duplicated product'
        };
        if (inputImages.length === 1) body.image = inputImages[0];
        if (inputImages.length > 1) body.images = inputImages;
        return requestImage(cfg, body).then(function (url) {
          return BannerRender.render({ baseImage: url, ratio: snap.ratio, resolution: snap.resolution });
        }).then(function (candidate) {
          if (!candidate) throw new Error('无法读取生成的底图');
          /* 硬性拦截：输出与任一输入图几乎一样时直接要求重拍 */
          return imageSignature(candidate).then(function (sig) {
            var same = inputSigs.some(function (input) { return sigDiff(sig, input) < 5; });
            if (!same) return null;
            if (!attemptsLeft) throw new Error('生成结果与输入图片过于相似，已拒绝输出；请更换模版或重新描述需求');
            return generate(useSceneImages, [{
              message: '与输入图相同',
              retry: '必须改变机位、背景结构和产品摆放，重新拍摄一张全新的完整画面。禁止返回或近似复刻任何输入图片，禁止把产品图直接贴到背景上。'
            }], attemptsLeft - 1);
          }).then(function (retried) {
            if (retried) return retried;
            return reviewBannerImage(cfg, snap.textModel, candidate, activeScenes, centerProduct, inputImages).then(function (found) {
              if (!found.length) return candidate;
              var duplicated = found.some(function (issue) { return issue.code === 'duplicated-input'; });
              if (!attemptsLeft) {
                if (duplicated) throw new Error('生成结果与输入图片相同，已拒绝输出；请更换模版或放宽需求后重试');
                /* 文字审核对光条/反光易误报：保留结果，标记风险 */
                reviewRisk = true;
                return candidate;
              }
              return generate(useSceneImages, found, attemptsLeft - 1);
            });
          });
        });
      }

      // 给检测到问题的请求留出重拍机会；仍不过审时保留结果并标记风险
      return Promise.all(products.concat(scenes).map(imageSignature)).then(function (sigs) {
        inputSigs = sigs.filter(Boolean);
        return generate(Boolean(scenes.length), [], scenes.length ? 2 : 1);
      });
    });
  }

  function reviewBannerImage(cfg, model, candidate, scenes, centerProduct, inputs) {
    var checks = [
      '图1是本次生成的官网底图，只对图1判定文字和构图。',
      'hasText：只有出现清晰可读的文字、字母、数字、文字商标、水印或明显仿字笔画时才为 true。检查商品、包装和背景。不要从设备有屏幕或铭牌推断有字，不把纹理、螺钉、接口、反光、颗粒或模糊阴影当作字；产品表面干净的印字替换面不算字。',
      'offCenter：图文布局为上图下文。检查主要商品组整体，视觉中心应约在画面横向 42%–58%，主要主体在上半幅，下方为低细节文案区；明显偏左、偏右或主体占据下方文案区时为 true。忽略背景中的装饰物与长投影。'
    ];
    var compared = (inputs || []).slice(0, 2);
    if (compared.length) {
      checks.push('isDuplicated：图1是本次输出，图2起是输入图片。只有图1与某张输入图是同一张图或几乎相同（仅裁切、缩放、平移、翻转、调色、加暗角、换背景色）时才为 true。只是同一配色、同一类产品、同一风格不算相同。');
    }
    var required = ['hasText'];
    if (compared.length) required.push('isDuplicated');
    if (centerProduct) required.push('offCenter');
    checks.push('只返回 JSON 布尔字段：' + JSON.stringify(Object.fromEntries(required.map(function (key) { return [key, false]; }))));
    var imageContent = [candidate].concat(compared).map(function (url) {
      return { type: 'image_url', image_url: { url: url } };
    });
    return requestJSON(cfg, model, [
      { role: 'system', content: checks.join('\n') },
      { role: 'user', content: [{ type: 'text', text: '审核第一张底图。' }].concat(imageContent) }
    ], 0).then(function (result) {
      if (!result || required.some(function (key) { return typeof result[key] !== 'boolean'; })) throw new Error('无效审核结果');
      var issues = [];
      if (result.hasText) issues.push({ message: '检测到文字', retry: '整幅画面只保留摄影内容：关闭屏幕，清除铭牌、标签、包装和环境中任何字样与仿字笔画。' });
      if (compared.length && result.isDuplicated) issues.push({ code: 'duplicated-input', message: '与输入图相同', retry: '换一个机位和背景结构重新拍摄整幅画面，不要返回或近似复刻任何输入图片。' });
      if (centerProduct && result.offCenter) issues.push({ message: '主体未在上半区水平居中', retry: '把整组主商品的视觉中心对准画面水平中轴，摆在上半区，为下方文案留空。' });
      return issues;
    }).catch(function () {
      throw new Error('未能完成底图审核，请重试');
    });
  }

  function requestImage(cfg, body) {
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 180000);

    return fetch(cfg.base.replace(/\/+$/, '') + '/images/generations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.key },
      body: JSON.stringify(body),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok) {
          var msg = (j && j.error && (j.error.message || j.error.code)) || ('HTTP ' + r.status);
          throw new Error(msg);
        }
        return j;
      });
    }).then(function (j) {
      var d = j && j.data && j.data[0];
      if (!d || !d.url) throw new Error('接口未返回图片');
      return d.url;
    }).finally(function () { clearTimeout(timer); });
  }

  /* ================= 文案生成：真实调用文本模型（id:2 提示词驱动） ================= */
  function buildCopyInput(prompt, snap, tpl, meta, titleLimit) {
    var text = [
      '【用户输入】' + prompt,
      '【风格提示词】' + (tpl && tpl.stylePrompt || '通用高端产品官网风格'),
      '【图文布局】' + meta.name,
      '【标题字符上限】' + titleLimit,
      'Write every field in natural English. Do not include non-Latin brand names or untranslated copy. Return only JSON.'
    ].join('\n');
    return snap.refImage ? [
      { type: 'text', text: text + '\n随附图片为用户产品，以该产品为主体。' },
      { type: 'image_url', image_url: { url: snap.refImage } }
    ] : text;
  }

  function parseJSONLoose(text) {
    if (!text) return null;
    var t = String(text).trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    var i = t.indexOf('{');
    var j = t.lastIndexOf('}');
    if (i === -1 || j === -1) return null;
    try { return JSON.parse(t.slice(i, j + 1)); } catch (e) { return null; }
  }

  function normalizeCopy(raw, titleLimit) {
    if (!raw || typeof raw !== 'object') return null;
    function clean(value, max) {
      if (typeof value !== 'string') return '';
      var text = value.trim().replace(/\s+/g, ' ');
      if (text.length <= max) return text;
      return text.slice(0, max + 1).replace(/\s+\S*$/, '').slice(0, max).trim();
    }
    var title = clean(raw.title, titleLimit);
    if (!/[a-z]/i.test(title)) return null;
    var fallback = craftCopy();
    return {
      title: title,
      subtitle: clean(raw.subtitle, 76) || fallback.subtitle,
      desc: clean(raw.desc, 120) || fallback.desc,
      tags: (Array.isArray(raw.tags) ? raw.tags : []).map(function (tag) {
        return clean(typeof tag === 'string' ? tag.replace(/^#/, '') : '', 20);
      }).filter(Boolean).slice(0, 3)
    };
  }

  function needsEnglishRewrite(raw) {
    var values = [raw.title, raw.subtitle, raw.desc].concat(Array.isArray(raw.tags) ? raw.tags : []);
    return !/[a-z]/i.test(raw.title || '') || values.some(function (value) {
      return typeof value === 'string' && /[^\p{Script=Latin}\p{M}\p{N}\p{P}\p{S}\s]/u.test(value);
    });
  }

  function callTextModel(prompt, snap, tpl, meta) {
    var cfg = apiConfig();
    if (!cfg) return Promise.resolve(null);
    var sideCopy = meta.align === 'left' || meta.align === 'right';
    var titleLimit = sideCopy ? 88 : 64;
    var role = snap.prompts.role || '';
    role += '\nUse a title of at most ' + titleLimit + ' characters and ' + (sideCopy ? 11 : 9) +
      ' words. Use natural English phrases that wrap at spaces and avoid hard line breaks.';
    var messages = [
      { role: 'system', content: role },
      { role: 'user', content: buildCopyInput(prompt, snap, tpl, meta, titleLimit) }
    ];
    return requestCopy(cfg, snap.textModel, messages).then(function (raw) {
      if (!raw || typeof raw.title !== 'string' || !raw.title.trim()) return null;
      if (!needsEnglishRewrite(raw)) return normalizeCopy(raw, titleLimit);
      return requestCopy(cfg, snap.textModel, [
        { role: 'system', content: 'Translate the title, subtitle, description and every tag into natural English. Preserve the facts and JSON keys. Use Latin-script brand names and return only the JSON object.' },
        { role: 'user', content: JSON.stringify(raw) }
      ]).then(function (translated) {
        return translated && !needsEnglishRewrite(translated) ? normalizeCopy(translated, titleLimit) : null;
      });
    });
  }

  function requestCopy(cfg, model, messages) {
    return requestJSON(cfg, model, messages).catch(function (err) {
      textError = String(err && err.message || err);
      return null;
    });
  }

  function requestJSON(cfg, model, messages, temp) {
    var body = {
      model: model,
      messages: messages,
      temperature: typeof temp === 'number' ? temp : 0.4,
      max_tokens: 500,
      response_format: { type: 'json_object' }
    };
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 45000);
    return fetch(cfg.base.replace(/\/+$/, '') + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.key },
      body: JSON.stringify(body),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok) throw new Error((j && j.error && j.error.message) || ('HTTP ' + r.status));
        var content = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
        return parseJSONLoose(content);
      });
    }).finally(function () { clearTimeout(timer); });
  }

  /* ================= 生成 ================= */
  function routeNode() {
    var tpl = state.templateId ? UI.getTemplate(state.templateId) : null;
    var hasRef = (state.refImages && state.refImages.length > 0) || state.refImage ||
      Boolean(tpl && (tpl.refs || []).length);
    return hasRef ? { id: '6', label: '图生图' } : { id: '8', label: '文生图' };
  }

  function addTyping() {
    var d = document.createElement('div');
    d.className = 'msg';
    d.id = 'typingMsg';
    d.innerHTML = '<div class="typing"><i></i><i></i><i></i><span id="typingText">正在调用 ' +
      UI.escapeHTML(modelName(state.imageModel)) + '…</span></div>';
    chat.appendChild(d);
    scrollChat();
    return d;
  }

  function scrollChat() {
    var toBottom = function () { body.scrollTop = body.scrollHeight; };
    requestAnimationFrame(toBottom);
    setTimeout(toBottom, 90);
    setTimeout(toBottom, 380);
  }

  function addUser(text, snap) {
    var t = snap && snap.template;
    var thumbs = [];
    if (t) {
      thumbs.push({ url: t.gallery || t.cover, title: '模版：' + t.name });
    }
    if (snap && snap.refImages && snap.refImages.length > 0) {
      snap.refImages.forEach(function (r) {
        thumbs.push({ url: r.url, title: '参考图：' + (r.name || '') });
      });
    } else if (snap && snap.refImage) {
      thumbs.push({ url: snap.refImage, title: '参考图' });
    }
    var d = document.createElement('div');
    d.className = 'msg msg--user';
    var thumbsHTML = thumbs.map(function (item, idx) {
      return '<img class="msg__thumb" data-idx="' + idx + '" src="' + UI.escapeHTML(item.url) + '" alt="' + UI.escapeHTML(item.title) + '" title="' + UI.escapeHTML(item.title) + '（点击放大）">';
    }).join('');
    d.innerHTML = '<div class="msg__bubble">' +
      thumbsHTML +
      '<span>' + UI.escapeHTML(text) + '</span>' +
    '</div>';
    $$('.msg__thumb', d).forEach(function (img) {
      img.addEventListener('click', function () {
        var idx = parseInt(img.getAttribute('data-idx'), 10);
        if (thumbs[idx]) zoomImage(thumbs[idx].url, thumbs[idx].title);
      });
    });
    chat.appendChild(d);
    scrollChat();
  }

  function setTyping(text) {
    var el = $('#typingText');
    if (el) el.textContent = text;
  }

  function replyCardHTML(copy) {
    var list = copy
      ? '<ol class="reply__list">' +
          '<li><b>标题：</b><span>' + UI.escapeHTML(String(copy.title).replace(/\n/g, ' ')) + '</span></li>' +
          '<li><b>副标题：</b><span>' + UI.escapeHTML(copy.subtitle || '—') + '</span></li>' +
          '<li><b>标签：</b><span class="reply__tags">' +
            (copy.tags.map(function (g) { return '<em>' + UI.escapeHTML(g) + '</em>'; }).join('')) +
          '</span></li>' +
          '<li><b>简介：</b><span>' + UI.escapeHTML(copy.desc || '—') + '</span></li>' +
        '</ol>'
      : '<p class="reply__note">本次不生成文案，只输出干净的图片。</p>';
    return list;
  }

  function addResult(prompt, snap) {
    var tpl = snap.template;
    var meta = UI.layoutMeta(snap.layout);
    var node = snap.node;

    var d = document.createElement('div');
    d.className = 'msg';
    chat.appendChild(d);
    scrollChat();

    var copyPromise = Promise.resolve(null);
    if (snap.copy) {
      setTyping('正在按 id:2 生成文案 · ' + snap.textModel);
      copyPromise = callTextModel(prompt, snap, tpl, meta).then(function (o) {
        /* 模型失败则用本地规则兜底，并标注 */
        if (!o && !textError) textError = '未返回可用英文文案';
        return o || craftCopy();
      });
    }

    return copyPromise.then(function (copy) {
      d.innerHTML =
        '<div class="reply">' +
          '<p class="reply__lead">正在生成并审核底图。</p>' +
          '<div class="reply__card">' +
            replyCardHTML(copy) +
            '<div class="reply__banner"><div class="reply__loading skeleton"></div></div>' +
            '<div class="reply__foot">' +
              '<span class="reply__apply">应用到</span>' +
              '<button class="reply__target" data-act="pick">' + UI.icon('link') + '选择对象' + UI.icon('chevronDown') + '</button>' +
            '</div>' +
          '</div>' +
          '<details class="reply__cfg">' +
            '<summary>查看生效配置</summary>' +
            '<div class="reply__cfg-body">' +
              '<div><span>执行节点</span><b>id:' + node.id + ' · ' + node.label + '</b></div>' +
              '<div><span>提示词增强</span><b>' + (node.id === '8' ? 'id:5 · 已启用' : '未使用（直接按图生图）') + '</b></div>' +
              '<div><span>图文布局</span><b>' + meta.full + '</b></div>' +
              '<div><span>生成文案</span><b>' + (snap.copy ? '是' : '否') + '</b></div>' +
              '<div><span>文案模型</span><b>' + UI.escapeHTML(snap.textModel) + (snap.copy && textError ? '（失败，已本地兜底）' : '') + '</b></div>' +
              '<div><span>图像模型</span><b>' + UI.escapeHTML(modelName(snap.imageModel)) + '</b></div>' +
              '<div><span>比例 / 分辨率</span><b>' + snap.ratio + ' · ' + snap.resolution + '</b></div>' +
              '<div><span>出图方式</span><b data-role="mode">生成并审核中</b></div>' +
              '<div><span>工作流版本</span><b>v' + window.BannerStore.getVersion() + '</b></div>' +
            '</div>' +
          '</details>' +
          '<div class="reply__acts">' +
            '<button class="reply__btn" data-act="regen">' + UI.icon('refresh') + '重新生成</button>' +
            '<button class="reply__btn reply__btn--primary" data-act="apply" disabled>应用内容</button>' +
          '</div>' +
        '</div>';

      var host = $('.reply__banner', d);
      var modeEl = $('[data-role="mode"]', d);
      var applyButton = $('[data-act="apply"]', d);
      var enhancePromise;
      if (snap.node.id === '8') {
        setTyping('正在按 id:5 增强提示词 · ' + snap.textModel);
        enhancePromise = callEnhance(prompt, snap, tpl);
      } else {
        enhancePromise = Promise.resolve(null);
      }

      return enhancePromise.then(function (enhanced) {
        if (enhanced) setTyping('正在调用 ' + modelName(snap.imageModel) + '…');
        var tasks = Array.from({ length: snap.count }, function () {
          return callQwen(prompt, snap, tpl, enhanced);
        });
        return Promise.allSettled(tasks);
      }).then(function (results) {
        var urls = results.filter(function (result) { return result.status === 'fulfilled'; })
          .map(function (result) { return result.value; });
        if (!urls.length) {
          var reason = results[0] && results[0].reason;
          throw new Error(reason && reason.message || '出图失败，请重试');
        }
        modeEl.textContent = reviewRisk
          ? '无字底图 · 已生成（文字风险待确认）'
          : '无字底图 · 已审核 ' + urls.length + '/' + results.length + ' 张';
        $('.reply__lead', d).textContent = copy ? '底图与文案已备好，可以应用到轮播图。' : '底图已备好，可以应用到轮播图。';
        applyButton.disabled = false;
        host.innerHTML = urls.map(function (url, idx) {
          return '<img class="reply__img" src="' + UI.escapeHTML(url) + '" alt="无字底图 ' + (idx + 1) + '" data-idx="' + idx + '">';
        }).join('');
        $$('.reply__img', host).forEach(function (img) {
          img.addEventListener('click', function () {
            openLightbox(urls, meta, snap, tpl, Number(img.getAttribute('data-idx')));
          });
        });
        scrollChat();
      }).catch(function (error) {
        modeEl.textContent = '未取得通过审核的底图';
        $('.reply__lead', d).textContent = copy ? '文案已生成，底图暂无法应用。' : '底图暂无法应用。';
        host.innerHTML = '<div class="reply__error">' + UI.escapeHTML(error.message) + '</div>';
        scrollChat();
      }).then(function () {
        $('[data-act="apply"]', d).addEventListener('click', function () {
          var imgs = $$('.reply__img', host);
          if (!imgs.length) { UI.toast('图片还没生成好，请稍候', 'warn'); return; }
          var target = $('[data-act="pick"]', d).dataset.target || 'hero-carousel';
          if (target !== 'hero-carousel') {
            UI.toast('请选择整个轮播图作为追加目标', 'warn');
            return;
          }
          applyToCanvas(imgs[0].getAttribute('src'), copy, meta, this);
        });
        $('[data-act="regen"]', d).addEventListener('click', function () {
          if (isGenerating) return;
          runGeneration(prompt, snap);
        });
        $('[data-act="pick"]', d).addEventListener('click', function (e) {
          e.stopPropagation();
          openPicker(this);
        });
      });
    });
  }

  /* 画布组件树：一级是组件，二级是组件内可替换的元素 */
  var COMPONENTS = [
    {
      id: 'hero-carousel', name: '轮播图', group: '幻灯片-1', kind: 'carousel',
      children: [
        { id: 'c-img-1', name: '图片1 - ' + D.photoFiles.headphone, kind: 'image' },
        { id: 'c-title-1', name: '标题1 - 听见自然的声音', kind: 'text' },
        { id: 'c-desc-1', name: '描述1 - 轻盈佩戴，沉浸每一段旋律。', kind: 'text' },
        { id: 'c-cta-1', name: '按钮1 - 探索新品', kind: 'text' },
        { id: 'c-img-2', name: '图片2 - ' + D.photoFiles.interiorA, kind: 'image' },
        { id: 'c-title-2', name: '标题2 - 为日常空间添一点温度', kind: 'text' },
        { id: 'c-desc-2', name: '描述2 - 天然材质，柔和光线，恰到好处。', kind: 'text' }
      ]
    },
    {
      id: 'feature-1', name: '图文列表', group: '企业优势-1', kind: 'list',
      children: [
        { id: 'f1-img-1', name: '图标1 - 天然材质', kind: 'image' },
        { id: 'f1-title-1', name: '标题1 - 天然材质', kind: 'text' },
        { id: 'f1-img-2', name: '图标2 - 手工工艺', kind: 'image' },
        { id: 'f1-title-2', name: '标题2 - 手工工艺', kind: 'text' }
      ]
    },
    { id: 'feature-3a', name: '图文列表', group: '企业优势-3', kind: 'list',
      children: [
        { id: 'f3a-img', name: '图标 - 全球配送', kind: 'image' },
        { id: 'f3a-title', name: '标题 - 全球配送', kind: 'text' }
      ] },
    { id: 'feature-3b', name: '图文列表', group: '企业优势-3', kind: 'list',
      children: [
        { id: 'f3b-img', name: '图标 - 售后保障', kind: 'image' },
        { id: 'f3b-title', name: '标题 - 售后保障', kind: 'text' }
      ] },
    { id: 'multi-text', name: '行', group: '多行图文', kind: 'row',
      children: [
        { id: 'mt-p', name: '段落 - Objects for the way you listen.', kind: 'text' }
      ] },
    { id: 'section-title', name: '标题', group: '精选集合', kind: 'text', children: null },
    { id: 'section-link', name: '链接', group: '精选集合', kind: 'text', children: null }
  ];
  window.BANNER_COMPONENTS = COMPONENTS;

  /* ================= 选择对象：两级选择器 ================= */
  /* 一级 = 页面组件；二级 = 组件内的可替换元素 */
  var PICKER = {
    open: false,
    level: 1,
    currentId: 'hero-carousel',
    currentName: '轮播图',
    anchorBtn: null
  };

  function pageComponents() {
    var CP = window.BANNER_COMPONENTS || [];
    return CP;
  }

  function pickerIcon(kind) {
    var map = { carousel: 'image', list: 'layers', text: 'text', image: 'image', row: 'grid' };
    return UI.icon(map[kind] || 'cube');
  }

  function renderPickerList(keyword) {
    var host = $('#pickerList');
    if (!host) return;
    var kw = (keyword || '').trim();
    var list = pageComponents().filter(function (c) {
      if (!kw) return true;
      if (c.name.indexOf(kw) > -1) return true;
      if (c.group && c.group.indexOf(kw) > -1) return true;
      return false;
    });

    if (!list.length) {
      host.innerHTML = '<div class="pk-elem-sub" style="padding:18px 6px;text-align:center">没有匹配的组件</div>';
      return;
    }

    var html = '';
    var lastGroup = null;
    list.forEach(function (c) {
      if (c.group && c.group !== lastGroup) {
        html += '<div class="pk-group">' + UI.escapeHTML(c.group) + '</div>';
        lastGroup = c.group;
      }
      var sel = c.id === PICKER.currentId;
      html += '<button class="pk-item' + (sel ? ' is-sel' : '') + '" data-cid="' + c.id + '">' +
        '<span class="pk-item__ic">' + pickerIcon(c.kind) + '</span>' +
        '<span class="pk-item__name">' + UI.escapeHTML(c.name) + '</span>' +
        '<span class="pk-item__check">' + UI.icon('check') + '</span>' +
        (c.children && c.children.length ? '<span class="pk-item__more">' + UI.icon('chevronRight') + '</span>' : '') +
      '</button>';
    });
    host.innerHTML = html;

    $$('.pk-item', host).forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        var cid = btn.getAttribute('data-cid');
        var comp = pageComponents().filter(function (x) { return x.id === cid; })[0];
        if (!comp) return;
        if (comp.children && comp.children.length) {
          /* 有下级 → 进入二级 */
          PICKER.currentId = comp.id;
          PICKER.currentName = comp.name;
          if (comp.id === 'hero-carousel' && PICKER.anchorBtn) {
            PICKER.anchorBtn.dataset.target = comp.id;
            PICKER.anchorBtn.title = comp.name;
          }
          updatePickerFoot(comp.name);
          renderPickerElements(comp, null);
          setPickerLevel(2);
        } else {
          selectComponent(comp.id, comp.name, null);
          closePicker();
        }
      });
    });
  }

  function renderPickerElements(comp, activeId) {
    var host = $('#pickerElements');
    var title = $('#pickerTitle');
    if (!host) return;
    if (title) title.textContent = '选择组件元素';

    var html = '<div class="pk-elem-sub">' + UI.escapeHTML(comp.name) + '</div>';
    comp.children.forEach(function (el) {
      var sel = el.id === activeId;
      html += '<button class="pk-item' + (sel ? ' is-sel' : '') + '" data-eid="' + el.id + '">' +
        '<span class="pk-item__ic">' + pickerIcon(el.kind) + '</span>' +
        '<span class="pk-item__name">' + UI.escapeHTML(el.name) + '</span>' +
        '<span class="pk-item__check">' + UI.icon('check') + '</span>' +
      '</button>';
    });
    host.innerHTML = html;

    $$('.pk-item', host).forEach(function (btn) {
      btn.addEventListener('click', function () {
        $$('.pk-item', host).forEach(function (b) { b.classList.toggle('is-sel', b === btn); });
        var eid = btn.getAttribute('data-eid');
        var el = comp.children.filter(function (x) { return x.id === eid; })[0];
        selectComponent(comp.id, comp.name, el);
        updatePickerFoot(el ? comp.name + ' · ' + el.name : comp.name);
        setTimeout(closePicker, 220);
      });
    });
  }

  function selectComponent(cid, cname, el) {
    PICKER.currentId = cid;
    PICKER.currentName = el ? el.name : cname;
    if (PICKER.anchorBtn) {
      PICKER.anchorBtn.dataset.target = el ? el.id : cid;
      PICKER.anchorBtn.title = el ? cname + ' · ' + el.name : cname;
    }
    updatePickerFoot(el ? cname + ' · ' + el.name : cname);
    renderPickerList($('#pickerSearch') ? $('#pickerSearch').value : '');

    /* 同步画布选中态 */
    var wrap = $('#heroWrap');
    if (wrap) {
      if (cid === 'hero-carousel') wrap.classList.add('is-selected');
      else wrap.classList.remove('is-selected');
      $$('.bnr-slide .is-component-selected', wrap).forEach(function (node) { node.classList.remove('is-component-selected'); });
      if (el && el.slide) {
        goSlide(el.slide - 1);
        var element = document.getElementById(el.id);
        if (element) element.classList.add('is-component-selected');
      }
    }
    var label = el ? el.name : cname;
    var t = el && el.kind === 'text' ? '文本' : '图片';
    UI.toast('已选择「' + label + '」' + (el ? ' · ' + t + '替换目标' : ' · 追加目标'));
  }

  function updatePickerFoot(text) {
    var n = $('#pickerCurrentName');
    if (n) n.textContent = text || PICKER.currentName;
  }

  function setPickerLevel(n) {
    PICKER.level = n;
    $$('.picker__pane').forEach(function (p) {
      p.classList.toggle('is-active', p.getAttribute('data-pane') === (n === 1 ? 'list' : 'elements'));
    });
  }

  function openPicker(btn) {
    PICKER.anchorBtn = btn || null;
    var pop = $('#objPicker');
    if (!pop) return;
    /* 定位到按钮附近 */
    var host = $('.ed-main');
    var pr = pop.parentElement ? pop.parentElement.getBoundingClientRect() : { left: 0, top: 0 };
    var br = (btn || { getBoundingClientRect: function () { return { left: 220, top: 600, bottom: 630 }; } }).getBoundingClientRect();
    var left = br.left - (pop.parentElement ? pr.left : 0) - 6;
    var top = br.top - (pop.parentElement ? pr.top : 0) - 12;
    pop.style.left = Math.max(8, Math.min(left, (host ? host.clientWidth : 400) - 280)) + 'px';
    pop.style.bottom = 'auto';
    pop.style.top = Math.max(8, top - 400 > 8 ? top - 400 : top + 36) + 'px';

    setPickerLevel(1);
    updatePickerFoot(PICKER.currentName);
    renderPickerList('');
    if ($('#pickerSearch')) $('#pickerSearch').value = '';
    pop.classList.add('is-open');
    pop.setAttribute('aria-hidden', 'false');
    PICKER.open = true;
  }

  function closePicker() {
    var pop = $('#objPicker');
    if (!pop) return;
    pop.classList.remove('is-open');
    pop.setAttribute('aria-hidden', 'true');
    PICKER.open = false;
  }

  function bindPicker() {
    var pop = $('#objPicker');
    if (!pop) return;
    if ($('#pickerBack')) {
      $('#pickerBack').addEventListener('click', function () { setPickerLevel(1); });
    }
    if ($('#pickerSearch')) {
      $('#pickerSearch').addEventListener('input', function () { renderPickerList(this.value); });
    }
    if ($('#pickerCurrent')) {
      $('#pickerCurrent').addEventListener('click', function () { setPickerLevel(1); renderPickerList(''); });
    }
    if ($('#pickerPick')) {
      $('#pickerPick').addEventListener('click', function () {
        var wrap = $('#heroWrap');
        if (wrap) {
          wrap.classList.add('is-selected');
          wrap.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
        closePicker();
        UI.toast('已在画布中定位');
      });
    }
    /* 点外部关闭 */
    document.addEventListener('click', function (e) {
      if (!PICKER.open) return;
      if (pop.contains(e.target) || e.target.closest('[data-act="pick"]')) return;
      closePicker();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && PICKER.open) closePicker();
    });
  }

  /* ================= 应用内容到画布轮播 ================= */
  function applyToCanvas(url, copy, meta, button) {
    var box = meta.copyBox.map(function (n) { return n + '%'; });
    var position = box.map(function (value, i) { return '--copy-' + i + ':' + value; }).join(';');
    var slideNumber = slides.length + 1;
    var elements = COMPONENTS.find(function (component) { return component.id === 'hero-carousel'; }).children;
    var imageId = 'c-img-' + slideNumber;
    elements.push({ id: imageId, name: '图片' + slideNumber, kind: 'image', slide: slideNumber });
    var content = '';
    if (copy) {
      var fields = [
        { key: 'title', tag: 'strong', name: '标题', text: copy.title },
        { key: 'subtitle', tag: 'span', name: '副标题', text: copy.subtitle },
        { key: 'desc', tag: 'p', name: '简介', text: copy.desc }
      ];
      content = '<div class="bnr-slide__copy" data-align="' + meta.align + '" style="' + position + '">' + fields.map(function (field) {
        var id = 'c-' + field.key + '-' + slideNumber;
        elements.push({ id: id, name: field.name + slideNumber + ' - ' + field.text, kind: 'text', slide: slideNumber });
        var value = UI.escapeHTML(field.text);
        if (field.key === 'title' && (meta.align === 'left' || meta.align === 'right')) {
          value = value.replace(/ (\S+ \S+)$/, ' <span class="bnr-headline-tail">$1</span>');
        }
        return '<' + field.tag + ' id="' + id + '" data-component="' + field.key + '">' +
          value + '</' + field.tag + '>';
      }).join('') + '</div>';
    }
    pushSlide('<div class="bnr-slide" data-layout="' + meta.id + '">' +
      '<img id="' + imageId + '" src="' + UI.escapeHTML(url) + '" alt="新增轮播图">' +
      '<div class="bnr-slide__overlay" aria-hidden="true"></div>' + content + '</div>', copy ? DEFAULT_OVERLAY_OPACITY : 0);
    $('#heroWrap').classList.add('is-selected');
    UI.toast('已应用到轮播图 · 追加第 ' + slides.length + ' 张（' + meta.name + '）');
    button.textContent = '已应用';
    setTimeout(function () { button.textContent = '应用内容'; }, 1800);
  }

  /* ================= 大图 ================= */
  var lbUrls = [];
  function openLightbox(urls, meta, snap, tpl, idx) {
    lbUrls = urls;
    var headSpan = $('.lightbox__head span');
    if (headSpan) headSpan.textContent = '生成结果 · ' + snap.ratio;
    $('#lbHost').innerHTML = '<img class="lightbox__img" src="' + urls[idx || 0] + '" alt="生成结果">';
    $('#lbCap').innerHTML = meta.full + ' · ' + (snap.copy ? '生成文案' : '不生成文案') +
      ' · ' + snap.ratio + ' · ' + snap.resolution +
      (tpl ? ' · 模版：' + UI.escapeHTML(tpl.name) : '') +
      ' · <a class="lightbox__dl" download="banner.png" href="' + urls[idx || 0] + '">下载图片</a>';
    UI.openModal('lightbox');
  }

  function zoomImage(url, title, caption) {
    if (!url) return;
    var headSpan = $('.lightbox__head span');
    if (headSpan) headSpan.textContent = title || '图片预览';
    $('#lbHost').innerHTML = '<img class="lightbox__img" src="' + url + '" alt="大图预览">';
    $('#lbCap').innerHTML = (caption ? UI.escapeHTML(caption) + ' · ' : '') +
      '<a class="lightbox__dl" download="image.png" href="' + url + '">下载原图</a>';
    UI.openModal('lightbox');
  }

  function capture() {
    var node = routeNode();
    return {
      layout: state.layout,
      copy: state.copy,
      template: state.templateId ? UI.getTemplate(state.templateId) : null,
      prompts: wf.prompts,
      ratio: state.ratio,
      count: state.count,
      resolution: state.resolution,
      textModel: state.textModel,
      imageModel: state.imageModel,
      refImage: state.refImage,
      refImages: state.refImages ? state.refImages.slice() : [],
      node: node
    };
  }

  function runGeneration(prompt, snap) {
    if (isGenerating) return;
    textError = '';
    reviewRisk = false;
    isGenerating = true;
    updateSend();

    var typing = addTyping();
    var t0 = Date.now();
    var tick = setInterval(function () {
      var el = $('#typingText');
      if (!el) return;
      var sec = Math.round((Date.now() - t0) / 1000);
      el.textContent = '正在调用 ' + modelName(snap.imageModel) + ' · ' +
        '生成与审核 ' + sec + 's';
    }, 400);

    var done = function () {
      clearInterval(tick);
      if (typing.parentNode) typing.remove();
      isGenerating = false;
      updateSend();
    };

    addResult(prompt, snap).then(done).catch(done);
  }

  /* ================= 输入 ================= */
  var chat = $('#chat');
  var body = $('#chatBody');
  var input = $('#promptInput');

  function send() {
    var text = input.value.trim();
    var tpl = state.templateId && UI.getTemplate(state.templateId);
    if (state.refImage && text) text = text.replace(/【?\{产品\}】?/g, '上传的产品');
    /* 保留模版提示词里的【图片角色】声明，只有完全没输入时才兜底一句话 */
    if (!text && state.refImage) text = '以我上传的产品为主体，按所选场景制作官网首屏产品图。';
    if (!text && tpl) text = tpl.prompt || '';
    if (!text) { UI.toast('先描述一下你想要的内容', 'warn'); input.focus(); return; }
    if (/\{产品\}/.test(text)) {
      UI.toast('请把【{产品}】替换成你的产品，例如「无线耳机」', 'warn');
      var ph = input.value.indexOf('【{产品}】');
      if (ph > -1) { input.focus(); try { input.setSelectionRange(ph, ph + 6); } catch (e) {} }
      return;
    }
    if (isGenerating) return;
    closeCfg();
    var snap = capture();
    addUser(text, snap);
    input.value = '';
    clearInputTpl();
    clearInputImages();
    updateSend();
    runGeneration(text, snap);
  }

  function updateSend() {
    $('#sendBtn').disabled = isGenerating || !(input.value.trim() || state.refImage || state.templateId);
  }
  input.addEventListener('input', updateSend);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  });
  $('#sendBtn').addEventListener('click', send);
  $('#genBtn').addEventListener('click', function () {
    if (!input.value.trim() && !state.refImage && !state.templateId) input.value = '生成一张耳机新品 banner，深色高级质感';
    updateSend();
    send();
  });

  /* ================= 面板开关 ================= */
  function closeAi() {
    $('#aiPanel').classList.add('is-hidden');
    $('.ed-main').classList.add('ai-closed');
    $('#aiFab').hidden = false;
    $('#aiEntry').hidden = false;
  }
  function openAi() {
    $('#aiPanel').classList.remove('is-hidden');
    $('.ed-main').classList.remove('ai-closed');
    $('#aiFab').hidden = true;
    $('#aiEntry').hidden = true;
    scrollChat();
  }
  $('#closeAi').addEventListener('click', closeAi);
  $('#aiFab').addEventListener('click', openAi);
  $('#aiEntry').addEventListener('click', openAi);

  /* 画布选中 */
  $('#heroWrap').addEventListener('click', function () {
    var on = $('#heroWrap').classList.toggle('is-selected');
    if (on) UI.toast('已选中画布对象：轮播图');
  });
  $('#autoPick').addEventListener('click', function () {
    $('#heroWrap').classList.add('is-selected');
    UI.toast('已识别当前对象：轮播图');
  });
  $('.obj-x').addEventListener('click', function () {
    $('#heroWrap').classList.remove('is-selected');
    UI.toast('已取消选中，可从画布重新选择');
  });
  $('.save-split__main').addEventListener('click', function () { UI.toast('页面已保存'); });
  $('.save-split__more').addEventListener('click', function () { UI.toast('已保存为草稿'); });


  /* ================= 接口配置 ================= */
  function openApi() {
    var a = apiConfig() || {};
    $('#apiBase').value = a.base || '';
    $('#apiKey').value = a.key || '';
    UI.openModal('apiModal');
  }
  $('#cfgApiBtn').addEventListener('click', function (e) {
    e.stopPropagation();
    closeCfg();
    openApi();
  });
  $('#apiSave').addEventListener('click', function () {
    var base = $('#apiBase').value.trim();
    var key = $('#apiKey').value.trim();
    if (!base || !key) {
      window.BannerStore.setApi(null);
      UI.closeModal('apiModal');
      UI.toast('已关闭接口，生成前请重新配置', 'warn');
      return;
    }
    window.BannerStore.setApi({ base: base, key: key, provider: 'modelverse' });
    UI.closeModal('apiModal');
    UI.toast('已接入 AI 底图生成接口');
  });

  /* ================= 发布同步 ================= */
  window.BannerStore.onChange(function (s, reason) {
    if (reason !== 'publish' && reason !== 'storage') return;
    var latest = s.published;
    if (latest.version === published.version && latest.publishedAt === published.publishedAt) return;
    published = latest;
    wf = latest.workflow;
    if (!touched) {
      state.layout = wf.layout;
      state.copy = true;
      state.ratio = wf.ratio;
      state.count = wf.count;
      state.resolution = wf.resolution;
      state.textModel = wf.textModel;
      state.imageModel = wf.imageModel;
      fillModels($('#textModel'), D.textModels, state.textModel);
      fillModels($('#imageModel'), D.imageModels, state.imageModel);
      updateDock();
    }
    if (pop.classList.contains('is-open')) renderTplPop();
    UI.toast('运营后台已发布 v' + latest.version + '，配置已同步');
  });

  /* ================= 启动 ================= */
  bindPicker();
  updateDock();
  setTimeout(function () { if (!qs.get('modal')) input.focus(); }, 300);

  if (qs.get('tpl')) {
    var t0 = UI.getTemplate(qs.get('tpl'));
    if (t0) useTemplate(t0.id);
  }
  if (qs.get('modal') === 'settings') setTimeout(openCfg, 260);
  if (qs.get('modal') === 'templates') setTimeout(openTplPop, 300);
})();
