(() => {
  'use strict';

  const IMG = (name) => `assets/images/${name}`;
  const MAX_IMAGES = 6;

  const modules = [
    {
      id: 'hero',
      name: '轮播图',
      collapsed: false,
      current: 0,
      title: '让收纳，回归秩序',
      subtitle: '为现代家居提供安静、耐用的五金系统',
      intro: '从抽屉滑轨到隐藏式铰链，我们以精密结构回应每一次开合，让收纳成为空间里不被察觉的秩序。',
      images: [
        {
          src: IMG('product-1.jpg'),
          name: 'product-1.jpg',
          title: '隐藏式滑轨，安静收纳',
          subtitle: '缓冲闭合 · 承重 45kg',
          intro: '内置阻尼缓冲结构，抽屉在最后一厘米轻柔收束，适合高频使用的厨房与衣帽间。'
        },
        {
          src: IMG('scene-1.jpg'),
          name: 'scene-1.jpg',
          title: '模块化衣帽间系统',
          subtitle: '统一孔位，自由组合',
          intro: '以标准化五金连接不同柜体，层板、抽屉与挂衣区可以按生活习惯持续扩展。'
        },
        {
          src: IMG('product-2.jpg'),
          name: 'product-2.jpg',
          title: '厨房抽屉的秩序感',
          subtitle: '分区收纳，一触即达',
          intro: '顺滑导轨与精细分区让常用器具各归其位，烹饪动线更短，台面更从容。'
        }
      ]
    },
    {
      id: 'features',
      name: '产品特性',
      collapsed: false,
      current: 0,
      title: '产品特性',
      subtitle: '细节之处，见真章',
      intro: 'Talsen SL4720 同步联锁隐藏式滑轨，在承重、静音与顺滑手感之间取得平衡，适配高端家具的长期使用。',
      images: [
        {
          src: IMG('product-3.jpg'),
          name: 'product-3.jpg',
          title: 'SL4720 同步联锁滑轨',
          subtitle: '一推即合，轻柔收束',
          intro: '左右同步联锁结构避免抽屉偏摆，隐藏式安装让家具正面保持干净利落。'
        },
        {
          src: IMG('product-4.jpg'),
          name: 'product-4.jpg',
          title: '三维可调隐藏铰链',
          subtitle: '门板齐平，长期不下沉',
          intro: '上下、左右与进深三维微调，适配不同门板厚度，安装后缝隙均匀自然。'
        },
        {
          src: IMG('case-1.jpg'),
          name: 'case-1.jpg',
          title: '全屋五金配套方案',
          subtitle: '一套逻辑，贯通全屋',
          intro: '从厨房到衣帽间，统一的五金规格与安装标准，让设计与交付都更可控。'
        }
      ]
    },
    {
      id: 'factory',
      name: '工厂实力',
      collapsed: false,
      current: 0,
      title: '18 年制造经验',
      subtitle: '从工厂到全球 56 个国家',
      intro: '36000m² 生产基地，460 人专业团队，为全球家具品牌与工程客户提供稳定的五金系统与交付支持。',
      images: [
        {
          src: IMG('factory-1.jpg'),
          name: 'factory-1.jpg',
          title: '36000m² 智能制造基地',
          subtitle: '从原料到成品的完整链路',
          intro: '自动化产线与全检流程覆盖每个生产环节，保证批量交付下的稳定品质。'
        },
        {
          src: IMG('team-1.jpg'),
          name: 'team-1.jpg',
          title: '460 人专业团队',
          subtitle: '研发、制造与交付协同',
          intro: '工程、品控与外贸团队协同工作，从打样到量产保持信息透明与响应速度。'
        },
        {
          src: IMG('packaging-1.jpg'),
          name: 'packaging-1.jpg',
          title: '全球 56 国交付',
          subtitle: '标准包装，稳定交付',
          intro: '针对不同运输场景优化包装与标识，降低损耗，让跨洋交付更可预期。'
        }
      ]
    },
    {
      id: 'scenes',
      name: '应用场景',
      collapsed: true,
      current: 0,
      title: '适配每一种生活场景',
      subtitle: '厨房、衣帽间、办公与商业空间',
      intro: '以模块化五金系统，为不同空间提供稳定、耐用的收纳解决方案。',
      images: [
        {
          src: IMG('scene-2.jpg'),
          name: 'scene-2.jpg',
          title: '厨房收纳',
          subtitle: '高频使用，依然顺滑',
          intro: '针对厨房重载与高频开合场景，提供更高承重与更安静的闭合体验。'
        },
        {
          src: IMG('exhibition-1.jpg'),
          name: 'exhibition-1.jpg',
          title: '商业展示空间',
          subtitle: '简洁结构，突出产品',
          intro: '隐藏式五金让展示柜体保持纯净线条，把视觉焦点留给陈列内容。'
        },
        {
          src: IMG('case-2.jpg'),
          name: 'case-2.jpg',
          title: '办公与酒店',
          subtitle: '耐用，是对公共空间的基本尊重',
          intro: '在高频公共使用环境中保持稳定手感，降低维护频率与长期成本。'
        },
        {
          src: IMG('company-1.jpg'),
          name: 'company-1.jpg',
          title: '全屋定制',
          subtitle: '同一套标准，适配不同空间',
          intro: '从衣柜到书柜，统一五金逻辑让全屋定制更高效，也让后期维护更简单。'
        }
      ]
    }
  ];

  const detailTemplates = {
    tpl1: {
      hero: {
        title: '让每一次开合，都安静有序',
        subtitle: '以精密五金，回应日常生活的细节',
        intro: '从隐藏式滑轨到缓冲铰链，TALLSEN 用稳定、顺滑的结构，让收纳在无声中完成。'
      },
      features: {
        title: '在细节里，看见制造的标准',
        subtitle: '承重、静音与顺滑，缺一不可',
        intro: 'Talsen SL4720 同步联锁滑轨经过多轮开合测试，在高频使用中保持稳定与安静。'
      },
      factory: {
        title: '从一座工厂，走向全球 56 国',
        subtitle: '18 年制造经验，稳定交付每一个订单',
        intro: '36000m² 智能制造基地与 460 人专业团队，为全球家具品牌提供可靠的五金系统。'
      },
      scenes: {
        title: '让五金，适配每一种生活场景',
        subtitle: '厨房、衣帽间、办公与商业空间',
        intro: '模块化五金系统根据不同空间自由组合，在耐用与美感之间取得平衡。'
      }
    },
    tpl2: {
      hero: {
        title: '把秩序，藏进每一寸空间',
        subtitle: '为现代家居提供更从容的收纳方式',
        intro: '统一孔位与模块化设计，让抽屉、层板与柜体自由组合，长期使用依然稳定如初。'
      },
      features: {
        title: '精密结构，成就日常手感',
        subtitle: '每一次推拉，都恰到好处',
        intro: '从阻尼缓冲到三维微调，五金不再只是配件，而是家具体验的一部分。'
      },
      factory: {
        title: '把制造能力，变成交付确定性',
        subtitle: '研发、生产与品控协同',
        intro: '从原料到成品，全流程质检与标准化包装，让跨洋交付更可控。'
      },
      scenes: {
        title: '从厨房到衣帽间，始终顺手',
        subtitle: '为真实使用场景而设计',
        intro: '高频开合、重载收纳与长期使用，都在同一套结构逻辑里被妥善回应。'
      }
    },
    tpl3: {
      hero: {
        title: '以精密结构，承托日常的重量',
        subtitle: '隐藏式五金系统 · 稳定与手感并重',
        intro: '从承重测试到十万次开合验证，TALLSEN 用可量化的标准，确保每一次使用都稳定顺滑。'
      },
      features: {
        title: '把每一项参数，做到可感知',
        subtitle: '承重 45kg · 静音闭合 · 十万次开合',
        intro: 'SL4720 同步联锁滑轨通过多轮耐久测试，在高频使用场景下依然保持稳定、安静与顺滑。'
      },
      factory: {
        title: '18 年制造沉淀，服务全球客户',
        subtitle: '36000m² 基地 · 460 人团队 · 56 国交付',
        intro: '从研发、制造到品控与交付，完整链路让每一批订单都可追溯、可预期。'
      },
      scenes: {
        title: '为不同空间，提供同一套稳定逻辑',
        subtitle: '厨房 · 衣帽间 · 办公 · 商业空间',
        intro: '模块化五金系统按场景自由组合，让收纳、展示与长期使用都保持从容。'
      }
    }
  };

  const moduleList = document.getElementById('moduleList');
  const moduleImageInput = document.getElementById('moduleImageInput');
  const publishBtn = document.getElementById('publishBtn');
  const detailTemplate = document.getElementById('detailTemplate');
  const aiPolishBtn = document.getElementById('aiPolishBtn');
  const aiPolishLabel = aiPolishBtn.querySelector('[data-ai-label]');
  const convertDetailBtn = document.getElementById('convertDetailBtn');
  const globalHistory = document.getElementById('globalHistory');
  const undoAll = document.getElementById('undoAll');
  const redoAll = document.getElementById('redoAll');
  const toast = document.getElementById('toast');

  const copyDialog = document.getElementById('copyDialog');
  const copyDialogTitle = document.getElementById('copyDialogTitle');
  const copyDialogMeta = document.getElementById('copyDialogMeta');
  const copyImage = document.getElementById('copyImage');
  const copyThumbs = document.getElementById('copyThumbs');
  const copyTitle = document.getElementById('copyTitle');
  const copySubtitle = document.getElementById('copySubtitle');
  const copyIntro = document.getElementById('copyIntro');

  let pendingModuleId = null;
  let copyState = null;
  let uploadFromCopy = false;
  let globalPolish = null;
  let polishBusy = false;
  let toastTimer = 0;
  let uploadNotice = '';

  const escapeHtml = (value) => String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

  const pad = (value) => String(value).padStart(2, '0');

  function showToast(message, duration = 2200) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('is-visible');
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
    }, duration);
  }

  function moduleById(id) {
    return modules.find((module) => module.id === id);
  }

  function currentImage(module) {
    return module.images[module.current] || null;
  }

  function thumbsMarkup(module) {
    const items = module.images.map((image, index) => `
      <div class="media-thumb${index === module.current ? ' is-active' : ''}">
        <button class="media-thumb__select" type="button" data-action="select-image" data-index="${index}" aria-label="选择第 ${index + 1} 张图片" aria-pressed="${index === module.current}">
          <img src="${image.src}" alt="" loading="lazy" decoding="async">
        </button>
        <button class="media-thumb__remove" type="button" data-action="remove-image" data-index="${index}" aria-label="删除第 ${index + 1} 张图片">
          <svg class="icon icon--12" aria-hidden="true"><use href="#i-close"></use></svg>
        </button>
      </div>
    `).join('');

    const add = module.images.length < MAX_IMAGES
      ? `<button class="media-add" type="button" data-action="add-image" aria-label="上传更多图片" title="上传图片">
           <svg class="icon icon--18" aria-hidden="true"><use href="#i-plus"></use></svg>
         </button>`
      : '';

    return items + add;
  }

  function moduleMarkup(module, index) {
    const image = currentImage(module);

    return `
      <article class="module${module.collapsed ? ' is-collapsed' : ''}" data-id="${module.id}">
        <header class="module-head">
          <button class="module-toggle" type="button" data-action="toggle-module" aria-expanded="${!module.collapsed}" aria-controls="module-body-${module.id}" aria-label="${module.collapsed ? '展开' : '收起'}${module.name}模块">
            <svg class="icon icon--18" aria-hidden="true"><use href="#i-chevron"></use></svg>
          </button>
          <div class="module-name">
            <span class="module-num">${pad(index + 1)}</span>
            <h2>${module.name}</h2>
          </div>
        </header>

        <div class="module-body" id="module-body-${module.id}" ${module.collapsed ? 'hidden' : ''}>
          <div class="module-grid">
            <aside class="module-media" aria-label="${module.name}图片组件">
              <div class="media-stage">
                <img src="${image ? image.src : ''}" alt="${image ? escapeHtml(image.title || module.name) : ''}">
                <button class="copy-entry" type="button" data-action="open-copy" title="编辑图片文案与图片列表">
                  <svg class="icon icon--13" aria-hidden="true"><use href="#i-edit"></use></svg>
                  <span>编辑更多</span>
                </button>
              </div>

              <div class="media-thumbs">
                ${thumbsMarkup(module)}
              </div>
            </aside>

            <div class="module-form">
              <label class="field">
                <span>模块标题</span>
                <input data-module-field="title" value="${escapeHtml(module.title)}" placeholder="请输入模块标题">
              </label>
              <label class="field">
                <span>模块副标题</span>
                <input data-module-field="subtitle" value="${escapeHtml(module.subtitle)}" placeholder="请输入模块副标题">
              </label>
              <label class="field">
                <span>模块简介</span>
                <textarea data-module-field="intro" placeholder="请输入模块简介">${escapeHtml(module.intro)}</textarea>
              </label>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderModules() {
    moduleList.innerHTML = modules.map(moduleMarkup).join('');
    if (uploadNotice) {
      showToast(uploadNotice);
      uploadNotice = '';
    }
  }

  function syncMedia(card, module) {
    const image = currentImage(module);
    const stage = card.querySelector('.media-stage img');
    if (stage && image) {
      stage.src = image.src;
      stage.alt = image.title || module.name;
    }

    card.querySelectorAll('.media-thumb').forEach((thumb, index) => {
      const active = index === module.current;
      thumb.classList.toggle('is-active', active);
      const button = thumb.querySelector('.media-thumb__select');
      if (button) button.setAttribute('aria-pressed', String(active));
    });
  }

  function selectImage(card, module, index) {
    if (!module.images[index]) return;
    module.current = index;
    syncMedia(card, module);
  }

  function toggleModule(card, module, button) {
    const body = card.querySelector('.module-body');
    const collapsed = !body.hidden;
    body.hidden = collapsed;
    module.collapsed = collapsed;
    card.classList.toggle('is-collapsed', collapsed);
    button.setAttribute('aria-expanded', String(!collapsed));
    button.setAttribute('aria-label', `${collapsed ? '展开' : '收起'}${module.name}模块`);
  }

  /* ---------- 图片文案弹窗 ---------- */
  function renderCopyThumbs() {
    if (!copyState) return;
    const module = moduleById(copyState.moduleId);
    if (!module) return;

    const fragment = document.createDocumentFragment();

    module.images.forEach((image, index) => {
      const thumb = document.createElement('div');
      thumb.className = 'copy-thumb' + (index === copyState.index ? ' is-active' : '');

      const select = document.createElement('button');
      select.className = 'copy-thumb__select';
      select.type = 'button';
      select.dataset.action = 'copy-select';
      select.dataset.index = String(index);
      select.setAttribute('aria-label', `选择第 ${index + 1} 张图片`);
      select.setAttribute('aria-pressed', String(index === copyState.index));

      const img = document.createElement('img');
      img.src = image.src;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      select.append(img);

      const remove = document.createElement('button');
      remove.className = 'copy-thumb__remove';
      remove.type = 'button';
      remove.dataset.action = 'copy-remove';
      remove.dataset.index = String(index);
      remove.setAttribute('aria-label', `删除第 ${index + 1} 张图片`);
      remove.innerHTML = '<svg class="icon icon--12" aria-hidden="true"><use href="#i-close"></use></svg>';

      thumb.append(select, remove);
      fragment.append(thumb);
    });

    if (module.images.length < MAX_IMAGES) {
      const add = document.createElement('button');
      add.className = 'copy-thumb__add';
      add.type = 'button';
      add.dataset.action = 'copy-add';
      add.setAttribute('aria-label', '上传更多图片');
      add.title = '上传图片';
      add.innerHTML = '<svg class="icon icon--18" aria-hidden="true"><use href="#i-plus"></use></svg>';
      fragment.append(add);
    }

    copyThumbs.replaceChildren(fragment);
  }

  function syncCopy() {
    if (!copyState) return;
    const module = moduleById(copyState.moduleId);
    if (!module) return;
    const image = module.images[copyState.index];
    if (!image) return;

    copyDialogTitle.textContent = '编辑更多';
    copyDialogMeta.textContent = `${module.name} · 共 ${module.images.length} 张图片`;
    copyImage.src = image.src;
    copyImage.alt = image.title || module.name;
    copyTitle.value = image.title || '';
    copySubtitle.value = image.subtitle || '';
    copyIntro.value = image.intro || '';

    copyThumbs.querySelectorAll('.copy-thumb').forEach((thumb, index) => {
      const active = index === copyState.index;
      thumb.classList.toggle('is-active', active);
      const button = thumb.querySelector('.copy-thumb__select');
      if (button) button.setAttribute('aria-pressed', String(active));
    });
  }

  function syncModuleCard(module) {
    const card = moduleList.querySelector(`.module[data-id="${module.id}"]`);
    if (card) syncMedia(card, module);
  }

  function openCopy(moduleId, index) {
    const module = moduleById(moduleId);
    if (!module || !module.images[index]) return;
    copyState = { moduleId, index };
    renderCopyThumbs();
    syncCopy();
    if (!copyDialog.open) copyDialog.showModal();
  }

  function selectCopy(index) {
    if (!copyState) return;
    const module = moduleById(copyState.moduleId);
    if (!module || !module.images[index]) return;
    copyState.index = index;
    module.current = index;
    syncCopy();
    syncModuleCard(module);
  }

  function removeCopy(index) {
    if (!copyState) return;
    const module = moduleById(copyState.moduleId);
    if (!module) return;
    if (module.images.length <= 1) {
      showToast('每个模块至少保留一张图片');
      return;
    }

    const [removed] = module.images.splice(index, 1);
    if (copyState.index === index) {
      copyState.index = Math.min(index, module.images.length - 1);
    } else if (copyState.index > index) {
      copyState.index -= 1;
    }
    module.current = copyState.index;

    renderCopyThumbs();
    syncCopy();
    renderModules();
    showToast(`已删除「${removed.name}」`);
  }

  function addCopyImage() {
    if (!copyState) return;
    const module = moduleById(copyState.moduleId);
    if (!module) return;
    if (module.images.length >= MAX_IMAGES) {
      showToast(`每个模块最多 ${MAX_IMAGES} 张图片`);
      return;
    }
    pendingModuleId = copyState.moduleId;
    uploadFromCopy = true;
    moduleImageInput.value = '';
    moduleImageInput.click();
  }

  /* ---------- AI 润色（全局） ---------- */
  function snapshotModules() {
    return modules.map((module) => ({
      id: module.id,
      title: module.title,
      subtitle: module.subtitle,
      intro: module.intro
    }));
  }

  function applySnapshot(snapshot) {
    snapshot.forEach((item) => {
      const module = moduleById(item.id);
      if (!module) return;
      module.title = item.title;
      module.subtitle = item.subtitle;
      module.intro = item.intro;
      const card = moduleList.querySelector(`.module[data-id="${module.id}"]`);
      if (!card) return;
      ['title', 'subtitle', 'intro'].forEach((field) => {
        const input = card.querySelector(`[data-module-field="${field}"]`);
        if (input) input.value = item[field];
      });
    });
  }

  function applyTemplateContent(templateKey) {
    const set = detailTemplates[templateKey] || detailTemplates.tpl1;
    modules.forEach((module) => {
      const content = set[module.id];
      if (!content) return;
      module.title = content.title;
      module.subtitle = content.subtitle;
      module.intro = content.intro;
      const card = moduleList.querySelector(`.module[data-id="${module.id}"]`);
      if (!card) return;
      ['title', 'subtitle', 'intro'].forEach((field) => {
        const input = card.querySelector(`[data-module-field="${field}"]`);
        if (input) input.value = content[field];
      });
    });
  }

  function syncGlobalHistory() {
    if (!globalPolish) {
      globalHistory.hidden = true;
      return;
    }
    globalHistory.hidden = false;
    undoAll.disabled = !globalPolish.canUndo;
    redoAll.disabled = !globalPolish.canRedo;
  }

  function runGlobalPolish() {
    if (polishBusy) return;
    polishBusy = true;
    aiPolishBtn.disabled = true;
    aiPolishBtn.classList.add('is-loading');
    aiPolishLabel.textContent = 'AI润色中…';
    globalHistory.hidden = true;

    window.setTimeout(() => {
      const key = detailTemplate.value;
      const templateName = detailTemplate.selectedOptions[0]?.textContent || '详情模版';
      const previous = snapshotModules();
      applyTemplateContent(key);
      const generated = snapshotModules();

      globalPolish = {
        previous,
        generated,
        canUndo: true,
        canRedo: false,
        undoUsed: false,
        redoUsed: false
      };

      syncGlobalHistory();
      polishBusy = false;
      aiPolishBtn.disabled = false;
      aiPolishBtn.classList.remove('is-loading');
      aiPolishLabel.textContent = 'AI润色';
      showToast(`已使用「${templateName}」覆盖 4 个模块内容`);
    }, 700);
  }

  function undoGlobalPolish() {
    if (!globalPolish || !globalPolish.canUndo || globalPolish.undoUsed) return;
    applySnapshot(globalPolish.previous);
    globalPolish.undoUsed = true;
    globalPolish.canUndo = false;
    globalPolish.canRedo = !globalPolish.redoUsed;
    syncGlobalHistory();
    showToast('已撤回 AI 润色内容');
  }

  function redoGlobalPolish() {
    if (!globalPolish || !globalPolish.canRedo || globalPolish.redoUsed) return;
    applySnapshot(globalPolish.generated);
    globalPolish.redoUsed = true;
    globalPolish.canRedo = false;
    globalPolish.canUndo = !globalPolish.undoUsed;
    syncGlobalHistory();
    showToast('已恢复 AI 润色内容');
  }

  /* ---------- 事件 ---------- */
  moduleList.addEventListener('click', (event) => {
    const card = event.target.closest('.module');
    if (!card) return;
    const module = moduleById(card.dataset.id);
    if (!module) return;

    const actionTarget = event.target.closest('[data-action]');
    if (!actionTarget) return;
    const action = actionTarget.dataset.action;

    if (action === 'toggle-module') {
      toggleModule(card, module, actionTarget);
      return;
    }

    if (action === 'open-copy') {
      openCopy(module.id, module.current);
      return;
    }

    if (action === 'select-image') {
      selectImage(card, module, Number(actionTarget.dataset.index));
      return;
    }

    if (action === 'remove-image') {
      if (module.images.length <= 1) {
        showToast('每个模块至少保留一张图片');
        return;
      }
      const index = Number(actionTarget.dataset.index);
      const [removed] = module.images.splice(index, 1);
      if (module.current === index) {
        module.current = Math.min(index, module.images.length - 1);
      } else if (module.current > index) {
        module.current -= 1;
      }
      uploadNotice = `已删除「${removed.name}」`;
      renderModules();
      return;
    }

    if (action === 'add-image') {
      pendingModuleId = module.id;
      moduleImageInput.value = '';
      moduleImageInput.click();
    }
  });

  moduleList.addEventListener('input', (event) => {
    const card = event.target.closest('.module');
    if (!card) return;
    const module = moduleById(card.dataset.id);
    if (!module) return;

    const moduleField = event.target.dataset.moduleField;
    if (moduleField) {
      module[moduleField] = event.target.value;
    }
  });

  moduleImageInput.addEventListener('change', () => {
    const module = moduleById(pendingModuleId);
    if (!module) {
      moduleImageInput.value = '';
      return;
    }

    const files = [...moduleImageInput.files].filter((file) => (
      file.type.startsWith('image/')
      || /\.(png|jpe?g|webp)$/i.test(file.name)
    ));

    if (!files.length) {
      showToast('请选择 JPG、PNG 或 WebP 图片');
      moduleImageInput.value = '';
      return;
    }

    const oversized = files.filter((file) => file.size > 10 * 1024 * 1024);
    if (oversized.length) {
      showToast(`「${oversized[0].name}」超过 10MB，请压缩后重试`);
      moduleImageInput.value = '';
      return;
    }

    const room = MAX_IMAGES - module.images.length;
    if (room <= 0) {
      showToast(`每个模块最多 ${MAX_IMAGES} 张图片`);
      moduleImageInput.value = '';
      return;
    }

    const accepted = files.slice(0, room);
    const additions = accepted.map((file) => ({
      src: URL.createObjectURL(file),
      name: file.name,
      title: '',
      subtitle: '',
      intro: ''
    }));

    module.images.push(...additions);
    module.current = module.images.length - 1;

    if (uploadFromCopy && copyState && copyState.moduleId === module.id) {
      copyState.index = module.current;
      renderCopyThumbs();
      syncCopy();
    }

    uploadNotice = `已添加 ${accepted.length} 张图片，可继续编辑图片文案`;
    renderModules();
    uploadFromCopy = false;
    moduleImageInput.value = '';
  });

  copyThumbs.addEventListener('click', (event) => {
    if (!copyState) return;
    const target = event.target.closest('[data-action]');
    if (!target) return;

    if (target.dataset.action === 'copy-select') {
      selectCopy(Number(target.dataset.index));
    } else if (target.dataset.action === 'copy-remove') {
      removeCopy(Number(target.dataset.index));
    } else if (target.dataset.action === 'copy-add') {
      addCopyImage();
    }
  });

  copyDialog.addEventListener('input', (event) => {
    const map = {
      copyTitle: 'title',
      copySubtitle: 'subtitle',
      copyIntro: 'intro'
    };
    const field = map[event.target.id];
    if (!field || !copyState) return;
    const module = moduleById(copyState.moduleId);
    const image = module && module.images[copyState.index];
    if (image) image[field] = event.target.value;
  });

  copyDialog.addEventListener('keydown', (event) => {
    if (!copyState || event.target.closest('input,textarea')) return;
    const module = moduleById(copyState.moduleId);
    if (!module || module.images.length < 2) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const direction = event.key === 'ArrowLeft' ? -1 : 1;
      const next = (copyState.index + direction + module.images.length) % module.images.length;
      selectCopy(next);
    }
  });

  copyDialog.addEventListener('close', () => {
    copyState = null;
  });

  document.querySelectorAll('[data-close-copy]').forEach((button) => {
    button.addEventListener('click', () => copyDialog.close());
  });

  publishBtn.addEventListener('click', () => {
    showToast('页面已发布，内容已同步到线上草稿');
  });

  aiPolishBtn.addEventListener('click', runGlobalPolish);
  undoAll.addEventListener('click', undoGlobalPolish);
  redoAll.addEventListener('click', redoGlobalPolish);
  convertDetailBtn.addEventListener('click', () => {
    showToast('已转换为详情模块');
  });

  syncGlobalHistory();
  renderModules();
})();
