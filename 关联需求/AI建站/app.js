(() => {
  'use strict';

  const IMG = (name) => `assets/images/${name}`;

  const categories = [
    { id: 'logo', label: 'LOGO', short: 'LOGO', max: 1, images: ['logo.svg'] },
    { id: 'banner', label: 'Banner', short: 'Banner', max: 4, images: ['banner-1.jpg', 'banner-2.jpg'] },
    { id: 'product', label: '产品图', short: '产品图', max: 4, images: ['product-1.jpg', 'product-2.jpg', 'product-3.jpg', 'product-4.jpg'] },
    { id: 'certificate', label: '证书 / 资质', short: '证书', max: 4, images: ['certificate-1.jpg', 'certificate-2.jpg'] },
    { id: 'founder', label: '创始人', short: '创始人', max: 4, images: ['founder-1.jpg'] },
    { id: 'team', label: '团队', short: '团队', max: 4, images: ['team-1.jpg'] },
    { id: 'factory', label: '工厂 / 生产线', short: '工厂', max: 4, images: ['factory-1.jpg'] },
    { id: 'company', label: '公司 / 展厅', short: '公司', max: 4, images: ['company-1.jpg'] },
    { id: 'packaging', label: '包装 / 仓储 / 发货', short: '包装', max: 4, images: ['packaging-1.jpg'] },
    { id: 'case', label: '客户案例 / 现场', short: '案例', max: 4, images: ['case-1.jpg', 'case-2.jpg'] },
    { id: 'scene', label: '应用场景', short: '场景', max: 4, images: ['scene-1.jpg', 'scene-2.jpg'] },
    { id: 'exhibition', label: '展会 / 活动', short: '展会', max: 4, images: ['exhibition-1.jpg'] }
  ];

  const byId = new Map(categories.map((category) => [category.id, category]));

  const presetTemplates = [
    {
      title: '时尚服装品牌官网',
      categories: ['case', 'daily'],
      brand: 'MODA LINE',
      nav: 'New Arrivals · Lookbook · Journal',
      headline: 'Global Style,<br>Effortless Everyday',
      cta: 'Explore Collection',
      image: 'tpl-fashion.jpg',
      uses: 23
    },
    {
      title: '户外露营装备品牌官网',
      categories: ['outdoor'],
      brand: 'TERRA CAMP',
      nav: 'Shop · Camping · Journal',
      headline: 'Lightweight Gear<br>for Slow Outdoor Days',
      cta: 'Explore Gear',
      image: 'tpl-outdoor.jpg',
      uses: 24
    },
    {
      title: '电竞设备品牌官网',
      categories: ['daily'],
      brand: 'NOVA RIG',
      nav: 'Products · Rigs · Support',
      headline: 'Built for Focus,<br>Comfort, and Play',
      cta: 'Explore Gear',
      image: 'tpl-gaming.jpg',
      uses: 17
    },
    {
      title: '工业设备品牌官网',
      categories: ['case', 'machinery'],
      brand: 'AXION TECH',
      nav: 'Products · Solutions · About',
      headline: 'Precision Equipment<br>for Modern Manufacturing',
      cta: 'View Products',
      image: 'tpl-industrial.jpg',
      uses: 14
    },
    {
      title: '宠物用品品牌官网',
      categories: ['daily'],
      brand: 'PAWLY HOME',
      nav: 'Shop · About · Journal',
      headline: 'Everyday Comfort<br>for Happy Pets',
      cta: 'Explore Products',
      image: 'tpl-pet.jpg',
      uses: 19
    },
    {
      title: '欧式家具品牌官网',
      categories: ['case', 'home'],
      brand: 'MAISON VELA',
      nav: 'Collections · About · Journal',
      headline: 'Classic Comfort<br>for Modern Homes',
      cta: 'Explore Collection',
      image: 'tpl-furniture.jpg',
      uses: 21
    },
    {
      title: '精品水产品牌官网',
      categories: ['aquatic'],
      brand: 'BLUE HARVEST',
      nav: 'Products · Sourcing · Story',
      headline: 'Wild Caught,<br>Traceable at Every Step',
      cta: 'Explore Seafood',
      image: 'tpl-aquatic.jpg',
      uses: 12
    },
    {
      title: '现代灯具品牌官网',
      categories: ['lighting'],
      brand: 'LUMA STUDIO',
      nav: 'Collections · Projects · About',
      headline: 'Light,<br>Sculpted for Spaces',
      cta: 'Explore Lighting',
      image: 'tpl-lighting.jpg',
      uses: 9
    },
    {
      title: '高端家纺品牌官网',
      categories: ['textile'],
      brand: 'LINEN HOUSE',
      nav: 'Collections · Materials · Journal',
      headline: 'Softness<br>Woven for Better Sleep',
      cta: 'Explore Bedding',
      image: 'tpl-textile.jpg',
      uses: 16
    },
    {
      title: '功效护肤品牌官网',
      categories: ['beauty'],
      brand: 'AURA SKIN',
      nav: 'Shop · Science · Journal',
      headline: 'Clinically Proven,<br>Quietly Luxurious',
      cta: 'Shop Skincare',
      image: 'tpl-beauty.jpg',
      uses: 11
    }
  ];

  // 面板默认展示示例图；首次上传会替换该分类下的示例。
  const panel = new Map(categories.map((category) => [
    category.id,
    category.images.map((name) => ({ src: IMG(name), name }))
  ]));

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const attachments = $('#attachments');
  const assetList = $('#assetList');
  const prompt = $('#prompt');
  const plusBtn = $('#plusBtn');
  const plusMenu = $('#plusMenu');
  const zipChip = $('#zipChip');
  const zipName = $('#zipName');
  const zipInput = $('#zipInput');
  const siteUrl = $('#siteUrl');
  const urlField = $('#urlField');
  const urlClear = $('#urlClear');
  const templateBtn = $('#templateBtn');
  const templateDialog = $('#templateDialog');
  const templateGrid = $('#templateGrid');
  const applyTemplate = $('#applyTemplate');
  const zipDialog = $('#zipDialog');
  const modeChip = $('#modeChip');
  const modeBtn = $('#modeBtn');
  const modeRemove = $('#modeRemove');
  const speedBtn = $('#speedBtn');
  const modelBtn = $('#modelBtn');
  const modelMenu = $('#modelMenu');
  const modelLabel = $('#modelLabel');
  const modelTier = $('#modelTier');
  const micBtn = $('#micBtn');
  const sendBtn = $('#sendBtn');
  const uploadPanel = $('#uploadPanel');
  const uploadGrid = $('#uploadGrid');
  const imageInput = $('#imageInput');
  const doneBtn = $('#doneBtn');
  const panelModeBtn = $('#panelModeBtn');
  const previewDialog = $('#previewDialog');
  const previewImage = $('#previewImage');
  const previewTitle = $('#previewTitle');
  const previewMeta = $('#previewMeta');
  const previewPrev = $('#previewPrev');
  const previewNext = $('#previewNext');
  const previewDelete = $('#previewDelete');
  const presetTabs = $('#presetTabs');
  const presetGrid = $('#presetGrid');
  const toast = $('#toast');

  let pendingCategory = null;
  let previewState = null;
  let panelFloating = false;
  let toastTimer = 0;
  let micTimer = 0;
  let listening = false;
  let selectedTemplate = '极简工业';
  let selectedPresetTitle = '';

  const icon = (id, size = 16) =>
    `<svg class="icon icon--${size}" aria-hidden="true"><use href="#${id}"></use></svg>`;

  const escapeHtml = (value) => String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function revealUnderComposer(element) {
    const rect = element.getBoundingClientRect();
    if (rect.bottom <= window.innerHeight - 16) return;
    const top = window.scrollY + plusBtn.getBoundingClientRect().top - 24;
    window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function showToast(message, duration = 2200) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('is-visible');
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
    }, duration);
  }

  /* ---------- 预设模板 ---------- */
  function renderPresets(filter = 'all') {
    const list = filter === 'all'
      ? presetTemplates
      : presetTemplates.filter((item) => item.categories.includes(filter));
    const fragment = document.createDocumentFragment();

    list.forEach((item, index) => {
      const card = document.createElement('button');
      card.className = 'preset-card';
      card.type = 'button';
      card.dataset.template = item.title;
      card.style.setProperty('--i', String(index));
      card.setAttribute('aria-label', `使用${item.title}模板`);
      if (item.title === selectedPresetTitle) card.classList.add('is-selected');

      card.innerHTML = `
        <span class="preset-card__thumb">
          <span class="preset-site">
            <span class="preset-site__nav">
              <span class="preset-site__brand">${item.brand}</span>
              <span class="preset-site__links">${item.nav}</span>
            </span>
            <span class="preset-site__hero">
              <img src="${IMG(item.image)}" alt="" loading="lazy" decoding="async">
              <span class="preset-site__shade"></span>
              <span class="preset-site__copy">
                <b>${item.headline}</b>
                <span class="preset-site__cta">${item.cta}</span>
              </span>
            </span>
          </span>
          <span class="preset-card__use">使用此模板</span>
        </span>
        <span class="preset-card__meta">
          <span class="preset-card__title">${item.title}</span>
          <span class="preset-card__uses">${item.uses}人使用</span>
        </span>
      `;

      fragment.append(card);
    });

    presetGrid.replaceChildren(fragment);
  }

  function activatePresetTab(tab, focus = false) {
    if (!tab) return;
    $$('.preset-tab', presetTabs).forEach((item) => {
      const active = item === tab;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
    });
    renderPresets(tab.dataset.filter);
    if (focus) {
      tab.focus({ preventScroll: true });
      tab.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
    }
  }

  /* ---------- 输入框中的图片回显 ---------- */
  function renderAssets() {
    const fragment = document.createDocumentFragment();
    let total = 0;

    categories.forEach((category) => {
      const items = panel.get(category.id) || [];
      items.forEach((item, index) => {
        total += 1;
        const tile = document.createElement('div');
        tile.className = 'asset';
        tile.dataset.category = category.id;
        tile.dataset.index = String(index);
        tile.title = `${category.label} · 第 ${index + 1} 张`;

        const image = document.createElement('img');
        image.className = 'asset__main';
        image.src = item.src;
        image.alt = `${category.label} ${index + 1}`;
        image.decoding = 'async';

        const badge = document.createElement('span');
        badge.className = 'asset__badge';
        badge.textContent = `${category.short} ${index + 1}/${items.length}`;

        const remove = document.createElement('button');
        remove.className = 'asset__remove';
        remove.type = 'button';
        remove.dataset.action = 'remove-asset';
        remove.setAttribute('aria-label', `移除${category.label}第 ${index + 1} 张图片`);
        remove.innerHTML = icon('i-close', 12);

        tile.append(image, badge, remove);
        fragment.append(tile);
      });
    });

    assetList.replaceChildren(fragment);
    attachments.classList.toggle('is-many', total > 6);
  }

  /* ---------- 添加图片面板 ---------- */
  function renderUploadPanel() {
    const fragment = document.createDocumentFragment();

    categories.forEach((category) => {
      const items = panel.get(category.id) || [];
      const canAdd = items.length < category.max;
      const columns = Math.max(1, items.length + (canAdd ? 1 : 0));

      const card = document.createElement('div');
      card.className = 'upload-card';
      card.dataset.category = category.id;
      card.setAttribute('role', 'group');
      card.setAttribute('aria-label', `${category.label}，已添加 ${items.length} 张，最多 ${category.max} 张`);

      const media = document.createElement('div');
      media.className = 'upload-card__media';

      const slots = document.createElement('div');
      slots.className = 'upload-card__slots';
      slots.style.setProperty('--cols', String(columns));

      items.slice(0, category.max).forEach((item, index) => {
        const thumb = document.createElement('div');
        thumb.className = 'upload-thumb';

        const preview = document.createElement('button');
        preview.className = 'upload-thumb__preview';
        preview.type = 'button';
        preview.dataset.action = 'preview-image';
        preview.dataset.index = String(index);
        preview.title = '点击预览';
        preview.setAttribute('aria-label', `预览${category.label}第 ${index + 1} 张图片`);

        const image = document.createElement('img');
        image.src = item.src;
        image.alt = `${category.label} ${index + 1}`;
        image.loading = 'lazy';
        image.decoding = 'async';
        preview.append(image);

        const remove = document.createElement('button');
        remove.className = 'upload-thumb__remove';
        remove.type = 'button';
        remove.dataset.action = 'remove-upload';
        remove.dataset.index = String(index);
        remove.setAttribute('aria-label', `删除${category.label}第 ${index + 1} 张图片`);
        remove.innerHTML = icon('i-close', 12);

        thumb.append(preview, remove);
        slots.append(thumb);
      });

      if (canAdd) {
        const add = document.createElement('button');
        add.className = 'upload-add';
        add.type = 'button';
        add.dataset.action = 'add-image';
        add.dataset.category = category.id;
        add.setAttribute('aria-label', `上传${category.label}图片，还可添加 ${category.max - items.length} 张`);
        add.innerHTML = `${icon('i-plus', 15)}<span>上传</span>`;
        slots.append(add);
      }

      media.append(slots);

      const meta = document.createElement('div');
      meta.className = 'upload-card__meta';
      meta.innerHTML = `<span class="upload-card__name">${escapeHtml(category.label)}</span><span class="upload-card__count">${items.length}/${category.max}</span>`;

      card.append(media, meta);
      fragment.append(card);
    });

    uploadGrid.replaceChildren(fragment);
  }

  function focusCard(categoryId) {
    if (!categoryId) return;
    requestAnimationFrame(() => {
      const card = $(`.upload-card[data-category="${categoryId}"]`, uploadGrid);
      const target = card && (card.querySelector('.upload-add') || card.querySelector('.upload-thumb__preview'));
      if (target) {
        target.focus({ preventScroll: true });
        target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  /* ---------- 面板图片管理 ---------- */
  function removePanelImage(categoryId, index) {
    const category = byId.get(categoryId);
    const items = panel.get(categoryId) || [];
    if (!category || !items[index]) return null;

    const [removed] = items.splice(index, 1);
    return { category, removed, remaining: items.length };
  }

  function syncPreview() {
    if (!previewState) return false;
    const category = byId.get(previewState.categoryId);
    const items = panel.get(previewState.categoryId) || [];
    if (!category || !items.length) return false;

    previewState.index = Math.min(previewState.index, items.length - 1);
    const item = items[previewState.index];
    previewTitle.textContent = category.label;
    previewMeta.textContent = `第 ${previewState.index + 1} 张 / 共 ${items.length} 张`;
    previewImage.src = item.src;
    previewImage.alt = `${category.label}第 ${previewState.index + 1} 张`;
    previewPrev.hidden = items.length < 2;
    previewNext.hidden = items.length < 2;
    return true;
  }

  function openPreview(categoryId, index) {
    previewState = { categoryId, index };
    if (!syncPreview()) {
      previewState = null;
      return;
    }
    if (!previewDialog.open) previewDialog.showModal();
  }

  function stepPreview(direction) {
    if (!previewState) return;
    const items = panel.get(previewState.categoryId) || [];
    if (items.length < 2) return;
    previewState.index = (previewState.index + direction + items.length) % items.length;
    syncPreview();
  }

  function applyPanelMode() {
    uploadPanel.classList.toggle('is-floating', panelFloating);
    panelModeBtn.setAttribute('aria-pressed', String(panelFloating));
    panelModeBtn.textContent = panelFloating ? '内嵌' : '悬浮';
    panelModeBtn.title = panelFloating ? '切换为内嵌布局' : '切换为悬浮层';
    document.body.classList.toggle('panel-floating', panelFloating && !uploadPanel.hidden);
  }

  function openPanel(categoryId = null) {
    closePlusMenu(false);
    closeModelMenu(false);
    uploadPanel.hidden = false;
    applyPanelMode();
    renderUploadPanel();
    requestAnimationFrame(() => {
      revealUnderComposer(uploadPanel);
      if (categoryId) focusCard(categoryId);
      else doneBtn.focus({ preventScroll: true });
    });
  }

  function closePanel(restoreFocus = false) {
    if (uploadPanel.hidden) return;
    uploadPanel.hidden = true;
    document.body.classList.remove('panel-floating');
    pendingCategory = null;
    if (restoreFocus) plusBtn.focus({ preventScroll: true });
  }

  panelModeBtn.addEventListener('click', () => {
    panelFloating = !panelFloating;
    applyPanelMode();
    requestAnimationFrame(() => revealUnderComposer(uploadPanel));
  });

  /* ---------- 加号菜单 ---------- */
  function openPlusMenu() {
    closeModelMenu(false);
    closePanel(false);
    plusMenu.hidden = false;
    plusBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('plus-menu-open');
    requestAnimationFrame(() => {
      const first = $('.menu-item', plusMenu);
      if (first) first.focus({ preventScroll: true });
      revealUnderComposer(plusMenu);
    });
  }

  function closePlusMenu(restoreFocus = false) {
    if (plusMenu.hidden) return;
    plusMenu.hidden = true;
    plusBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('plus-menu-open');
    if (restoreFocus) plusBtn.focus({ preventScroll: true });
  }

  plusBtn.addEventListener('click', () => {
    if (plusMenu.hidden) openPlusMenu();
    else closePlusMenu(true);
  });

  plusMenu.addEventListener('click', (event) => {
    const spec = event.target.closest('#viewSpec');
    if (spec) {
      event.preventDefault();
      event.stopPropagation();
      closePlusMenu(false);
      if (typeof zipDialog.showModal === 'function') zipDialog.showModal();
      return;
    }

    const item = event.target.closest('.menu-item');
    if (!item) return;

    const action = item.dataset.action;
    if (action === 'images') {
      openPanel();
      return;
    }

    if (action === 'zip') {
      closePlusMenu(false);
      zipInput.value = '';
      zipInput.click();
      return;
    }

    if (action === 'link') {
      closePlusMenu(false);
      urlField.hidden = false;
      requestAnimationFrame(() => {
        siteUrl.focus({ preventScroll: true });
        siteUrl.select();
      });
      showToast(siteUrl.value.trim()
        ? '已定位到原站链接，按 Enter 开始采集'
        : '粘贴原站链接后，按 Enter 开始采集');
    }
  });

  /* ---------- 上传 ---------- */
  uploadGrid.addEventListener('click', (event) => {
    const add = event.target.closest('[data-action="add-image"]');
    if (add) {
      pendingCategory = add.dataset.category;
      imageInput.value = '';
      imageInput.click();
      return;
    }

    const remove = event.target.closest('[data-action="remove-upload"]');
    if (remove) {
      const card = remove.closest('.upload-card');
      const categoryId = card.dataset.category;
      const index = Number(remove.dataset.index);
      const result = removePanelImage(categoryId, index);
      if (!result) return;
      renderUploadPanel();
      renderAssets();
      focusCard(categoryId);
      showToast(`已删除${result.category.label} 1 张图片`);
      return;
    }

    const preview = event.target.closest('[data-action="preview-image"]');
    if (preview) {
      const card = preview.closest('.upload-card');
      openPreview(card.dataset.category, Number(preview.dataset.index));
    }
  });

  imageInput.addEventListener('change', () => {
    const allFiles = [...imageInput.files];
    const files = allFiles.filter((file) => (
      file.type.startsWith('image/')
      || /\.(png|jpe?g|webp|gif)$/i.test(file.name)
    ));
    const category = byId.get(pendingCategory);

    if (!category) {
      imageInput.value = '';
      return;
    }

    if (!files.length) {
      showToast('请选择 JPG、PNG、WebP 或 GIF 图片');
      imageInput.value = '';
      return;
    }

    const oversized = files.filter((file) => file.size > 10 * 1024 * 1024);
    if (oversized.length) {
      showToast(`「${oversized[0].name}」超过 10MB，请压缩后重试`);
      imageInput.value = '';
      return;
    }

    const current = panel.get(category.id) || [];
    const room = Math.max(0, category.max - current.length);
    const accepted = files.slice(0, room);

    if (!accepted.length) {
      showToast(`「${category.label}」最多添加 ${category.max} 张图片`);
      imageInput.value = '';
      return;
    }

    const additions = accepted.map((file) => ({
      src: URL.createObjectURL(file),
      name: file.name
    }));

    panel.set(category.id, current.concat(additions));
    renderUploadPanel();
    renderAssets();
    focusCard(category.id);

    if (accepted.length < files.length) {
      showToast(`已添加 ${accepted.length} 张；「${category.label}」最多 ${category.max} 张`);
    } else {
      showToast(`已添加 ${accepted.length} 张${category.label}图片`);
    }

    imageInput.value = '';
  });

  doneBtn.addEventListener('click', () => {
    let total = 0;
    panel.forEach((items) => { total += items.length; });
    closePanel(false);
    showToast(total ? `图片已更新，共 ${total} 张` : '还没有添加图片');
    prompt.focus({ preventScroll: true });
  });

  assetList.addEventListener('click', (event) => {
    const remove = event.target.closest('[data-action="remove-asset"]');
    const tile = event.target.closest('.asset');
    if (!tile) return;

    const category = byId.get(tile.dataset.category);
    const index = Number(tile.dataset.index);

    if (remove) {
      event.stopPropagation();
      const items = panel.get(category.id) || [];
      const [removed] = items.splice(index, 1);
      renderAssets();
      if (!uploadPanel.hidden) renderUploadPanel();
      showToast(`已移除${category.label}${removed ? ` · ${removed.name}` : ''}`);
      return;
    }

    openPanel(category.id);
  });

  /* ---------- 资料包 ---------- */
  zipChip.addEventListener('click', () => {
    zipChip.hidden = true;
    showToast('已移除资料包');
  });

  zipInput.addEventListener('change', () => {
    const file = zipInput.files[0];
    if (!file) return;
    if (!/\.(zip|rar|7z)$/i.test(file.name)) {
      showToast('请上传 .zip、.rar 或 .7z 格式的资料包');
      zipInput.value = '';
      return;
    }
    if (file.size > 200 * 1024 * 1024) {
      showToast('资料包不能超过 200MB');
      zipInput.value = '';
      return;
    }
    zipName.textContent = file.name;
    zipChip.title = `移除资料包 · ${file.name}`;
    zipChip.hidden = false;
    showToast(`已上传资料包「${file.name}」`);
    zipInput.value = '';
  });

  /* ---------- 原站链接 ---------- */
  function syncUrlState() {
    urlField.classList.toggle('is-empty', !siteUrl.value.trim());
  }

  siteUrl.addEventListener('input', syncUrlState);
  siteUrl.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    if (!siteUrl.value.trim()) {
      showToast('请先粘贴原站链接');
      return;
    }
    showToast('已开始采集原站内容与图片');
    siteUrl.blur();
  });

  urlClear.addEventListener('click', () => {
    siteUrl.value = '';
    syncUrlState();
    urlField.hidden = true;
    plusBtn.focus({ preventScroll: true });
    showToast('已移除原站链接');
  });

  /* ---------- 模板 ---------- */
  templateBtn.addEventListener('click', () => {
    closePlusMenu(false);
    closePanel(false);
    if (typeof templateDialog.showModal === 'function') templateDialog.showModal();
  });

  templateGrid.addEventListener('click', (event) => {
    const card = event.target.closest('.template-card');
    if (!card) return;
    $$('.template-card', templateGrid).forEach((item) => {
      item.classList.toggle('is-selected', item === card);
    });
    selectedTemplate = card.dataset.template;
  });

  applyTemplate.addEventListener('click', () => {
    templateDialog.close();
    showToast(`已应用「${selectedTemplate}」模板`);
  });

  $$('dialog').forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    $$('[data-close-dialog]', dialog).forEach((button) => {
      button.addEventListener('click', () => dialog.close());
    });
  });

  /* ---------- 模型 ---------- */
  function openModelMenu() {
    closePlusMenu(false);
    closePanel(false);
    modelMenu.hidden = false;
    modelBtn.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => {
      const current = $('.model-option.is-selected', modelMenu) || $('.model-option', modelMenu);
      if (current) current.focus({ preventScroll: true });
    });
  }

  function closeModelMenu(restoreFocus = false) {
    if (modelMenu.hidden) return;
    modelMenu.hidden = true;
    modelBtn.setAttribute('aria-expanded', 'false');
    if (restoreFocus) modelBtn.focus({ preventScroll: true });
  }

  modelBtn.addEventListener('click', () => {
    if (modelMenu.hidden) openModelMenu();
    else closeModelMenu(true);
  });

  modelMenu.addEventListener('click', (event) => {
    const option = event.target.closest('.model-option');
    if (!option) return;
    $$('.model-option', modelMenu).forEach((item) => {
      const isSelected = item === option;
      item.classList.toggle('is-selected', isSelected);
      item.setAttribute('aria-selected', String(isSelected));
    });
    modelLabel.textContent = option.dataset.model;
    modelTier.textContent = option.dataset.tier;
    closeModelMenu(false);
    showToast(`已切换至 ${option.dataset.model} · ${option.dataset.tier}`);
  });

  /* ---------- 其他操作 ---------- */
  modeBtn.addEventListener('click', () => {
    showToast('当前为智能建站模式，将自动规划网站结构');
  });

  modeRemove.addEventListener('click', () => {
    modeChip.classList.add('is-off');
    showToast('已移除智能建站模式，可继续补充需求');
    plusBtn.focus({ preventScroll: true });
  });

  speedBtn.addEventListener('click', () => {
    const next = speedBtn.getAttribute('aria-pressed') !== 'true';
    speedBtn.setAttribute('aria-pressed', String(next));
    showToast(next ? '秒建模式已开启：将直接生成首版结构' : '已关闭秒建模式');
  });

  function stopListening(notify = true) {
    window.clearTimeout(micTimer);
    listening = false;
    micBtn.setAttribute('aria-pressed', 'false');
    micBtn.classList.remove('is-listening');
    if (notify) showToast('语音输入已结束');
  }

  micBtn.addEventListener('click', () => {
    if (listening) {
      stopListening();
      return;
    }
    listening = true;
    micBtn.setAttribute('aria-pressed', 'true');
    micBtn.classList.add('is-listening');
    showToast('正在聆听，请开始说话', 1600);
    micTimer = window.setTimeout(() => stopListening(), 4000);
  });

  sendBtn.addEventListener('click', () => {
    const value = prompt.innerText.replace(/\u200b/g, '').trim();
    if (!value) {
      showToast('请先描述您的建站需求');
      prompt.focus({ preventScroll: true });
      return;
    }
    if (sendBtn.classList.contains('is-loading')) return;

    sendBtn.classList.add('is-loading');
    sendBtn.setAttribute('aria-busy', 'true');
    window.setTimeout(() => {
      sendBtn.classList.remove('is-loading');
      sendBtn.removeAttribute('aria-busy');
      showToast('已生成 4 个模块，正在进入内容编辑', 1400);
      window.setTimeout(() => {
        window.location.href = 'editor.html';
      }, 650);
    }, 1200);
  });

  /* ---------- 预览 ---------- */
  previewPrev.addEventListener('click', () => stepPreview(-1));
  previewNext.addEventListener('click', () => stepPreview(1));

  previewDelete.addEventListener('click', () => {
    if (!previewState) return;
    const { categoryId, index } = previewState;
    const result = removePanelImage(categoryId, index);
    if (!result) return;

    renderUploadPanel();
    renderAssets();
    showToast(`已删除${result.category.label} 1 张图片`);

    if (result.remaining === 0) {
      previewDialog.close();
      return;
    }

    previewState.index = Math.min(index, result.remaining - 1);
    syncPreview();
  });

  previewDialog.addEventListener('close', () => {
    const categoryId = previewState?.categoryId;
    previewState = null;
    if (categoryId && !uploadPanel.hidden) focusCard(categoryId);
  });

  /* ---------- 模板筛选与使用 ---------- */
  presetTabs.addEventListener('click', (event) => {
    const tab = event.target.closest('.preset-tab');
    if (tab) activatePresetTab(tab, false);
  });

  presetTabs.addEventListener('keydown', (event) => {
    const tabs = $$('.preset-tab', presetTabs);
    const current = tabs.indexOf(document.activeElement);
    if (current < 0) return;

    let next = -1;
    if (event.key === 'ArrowRight') next = (current + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;

    if (next >= 0) {
      event.preventDefault();
      activatePresetTab(tabs[next], true);
    }
  });

  presetGrid.addEventListener('click', (event) => {
    const card = event.target.closest('.preset-card');
    if (!card) return;
    selectedPresetTitle = card.dataset.template;
    $$('.preset-card', presetGrid).forEach((item) => {
      item.classList.toggle('is-selected', item === card);
    });
    templateBtn.title = `当前模板：${selectedPresetTitle}`;
    showToast(`已应用「${selectedPresetTitle}」模板`);
  });

  /* ---------- 全局收起 ---------- */
  document.addEventListener('pointerdown', (event) => {
    if (!plusMenu.hidden && !event.target.closest('.plus-wrap')) closePlusMenu(false);
    if (!modelMenu.hidden && !event.target.closest('.model-wrap')) closeModelMenu(false);
    if (!uploadPanel.hidden
      && !event.target.closest('#uploadPanel')
      && !event.target.closest('#composer')
      && !event.target.closest('dialog')) {
      closePanel(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (previewDialog.open && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault();
      stepPreview(event.key === 'ArrowLeft' ? -1 : 1);
      return;
    }
    if (event.key !== 'Escape') return;
    if (document.querySelector('dialog[open]')) return;

    if (!plusMenu.hidden) {
      closePlusMenu(true);
      return;
    }
    if (!modelMenu.hidden) {
      closeModelMenu(true);
      return;
    }
    if (!uploadPanel.hidden) closePanel(true);
  });

  /* ---------- 编辑区 ---------- */
  prompt.addEventListener('paste', (event) => {
    event.preventDefault();
    const text = (event.clipboardData || window.clipboardData).getData('text/plain');
    document.execCommand('insertText', false, text);
  });

  prompt.addEventListener('input', () => {
    if (prompt.innerHTML === '<br>' || prompt.innerHTML === '<div><br></div>') {
      prompt.innerHTML = '';
    }
  });

  /* ---------- 初始化 ---------- */
  syncUrlState();
  applyPanelMode();
  renderAssets();
  renderUploadPanel();
  renderPresets('all');
})();
