/* =========================================================
   store.js — 运营后台 ↔ 小鱼AI 的共享配置中心
   草稿（draft）在后台编辑，发布（published）后前台才读取到。
   存储：localStorage；同源页面通过 storage 事件实时感知发布。
   ========================================================= */
(function () {
  'use strict';

  var KEY = 'banner-agent:v16';
  var API_KEY = 'banner-agent:api:v1';

  var PREVIOUS_PROMPTS = {
    role: '你是资深电商 banner 文案专家。请根据【用户输入】【风格提示词】【参考图】信息，为这张 banner 输出标题、副标题、标签与简介。\n\n' +
      '输出标准：\n' +
      '1. 标题：不超过 14 个汉字（英文不超过 6 个词），可用「主标题\\n副标题行」两行表达，直指主体与利益点，结尾不加标点。\n' +
      '2. 副标题：不超过 24 个汉字，补一句具体卖点或使用场景，不要重复标题。\n' +
      '3. 标签：3 个，每个不超过 6 个字，不带 # 号。\n' +
      '4. 简介：不超过 50 个汉字，说清是什么、适合谁；不要堆砌形容词与感叹号。\n' +
      '5. 语言跟随【用户输入】：用户写中文就全中文，写英文就全英文。\n' +
      '6. 风格贴合【风格提示词】的调性，不要编造不存在的参数或承诺。\n\n' +
      '只输出 JSON，不要任何解释：\n' +
      '{"title":"","subtitle":"","desc":"","tags":["","",""]}',
    enhance: '你是一名 AI 绘画提示词生成大师，擅长使用 FLUX、Seedream 等模型。\n\n' +
      '请根据用户输入与所选图文布局，补充构图、留白与光影描述，确保文案区不被主体侵占。',
    image: '中远景，产品完整入镜、不被裁切，产品约占画面的 30%–40%，不要顶满画面；' +
      '产品四周由同一场景自然延伸，有环境、有地面、有背景纵深。\n' +
      '一张完整的商业摄影原片，画面从边缘到边缘都填满真实场景，主体与背景自然融合，光影真实，高清。\n' +
      '画面只有摄影内容本身。'
  };


  var PREVIOUS_HERO_PROMPTS = {
    role: [
      'Write polished English hero copy for a premium product website. Use the user request and supplied product image as the sources of product facts. Use the style prompt only to guide tone.',
      'Return all copy in natural English, even when the input is in another language. Keep official Latin-script brand and model names. Use sentence or title case instead of an all-caps headline.',
      'Title: a clear 3–9 word headline, up to 64 characters, suitable for one or two lines. Subtitle: one distinct benefit or use case, up to 76 characters. Description: one concise sentence, up to 120 characters. Tags: up to three short English labels, up to 20 characters each.',
      'Use only supplied or clearly observable facts. Do not invent numbers, materials, certifications, warranties or benefits. Avoid hype and repetitive wording.',
      'Return only a JSON object with this schema: {"title":"","subtitle":"","desc":"","tags":[]}.'
    ].join('\n'),
    enhance: '高端品牌官网主视觉摄影。使用一束清晰的主光、自然接触阴影与受控的轮廓高光。色调克制，材质可信，兼顾空间纵深和清晰轮廓。',
    image6: [
      '根据输入图像的角色说明完成产品换景。第一张用户图定义唯一主商品，其余用户图只确认细节。完整保留可见的形状、结构、比例、原色和材质。原有印字改为同材质的无字表面。禁止用模版示例商品替换或复制主体。',
      '适配模版参考图的场景、色调、光源、背景材质和透视，把用户产品自然融入其中。接触阴影、反射和景深与新环境一致。产品完整入镜，尺寸随所选构图指令调整。',
      '输出一张连续铺满画幅的摄影图。文字承载区是同一场景的低细节区域。选定主体的位置和占比参照构图指令。整幅底图禁止出现文字、字母、数字、印字、水印和文字标识，包括商品与包装表面。文案由装修端的独立文字组件展示。'
    ].join('\n'),
    image8: [
      '从用户输入确定唯一主商品、场景与视角。没有具体要求时沿用模版的示例商品。若提供场景参考图，仅借用环境、光线、色调和材质；不要继承参考图中的商品或版式。',
      '以首屏广告摄影呈现清晰完整的商品，轮廓可辨，材质可信，尺度与透视自然。依据构图指令确定主体方位和占比。',
      '输出一张连续铺满画幅的摄影图。文字承载区是同一场景的低细节区域。整幅底图禁止出现文字、字母、数字、印字、水印和文字标识，包括商品与包装表面。文案由装修端的独立文字组件展示。'
    ].join('\n')
  };

  var DEFAULT_PROMPTS = {
    role: [
      'Write natural English homepage copy for the specific product and audience. Use the user request and any uploaded product photo as sources of product facts. Use the template style only for tone.',
      'Lead with the product name or category. Let the subtitle describe one concrete use or observable detail, and let the description add distinct context. Avoid generic slogans and unverified claims about materials, performance, certifications or guarantees.',
      'Use title or sentence case and natural spaces for wrapping. Keep official Latin-script names. Follow the current layout’s title limit. Subtitle up to 76 characters, description up to 120, and up to three English tags of 20 characters each.',
      'Return only JSON: {"title":"","subtitle":"","desc":"","tags":[]}.'
    ].join('\n'),
    enhance: PREVIOUS_HERO_PROMPTS.enhance,
    image6: [
      '第一张用户图确定商品身份。保持其形状、比例、结构、原色与材质；其他用户图仅用于确认同一商品的细节。将印字还原为同材质的干净表面。',
      '为该商品重新拍摄一张官网主视觉。参考素材提供色调、材质和光线方向。新建场景结构和道具关系，按本次图文布局安排机位、摆放和留白。禁止替换用户商品，禁止照搬模版商品、背景或整图平移。',
      '真实接触影与反射，商品完整入镜。交付全幅无字摄影底图；商品、包装和环境均无字样、数字、文字商标或水印。'
    ].join('\n'),
    image8: [
      '根据用户需求从零拍摄一张原创主视觉。若用户使用模版示例，只沿用商品类别；设计新的具体款式、配件和摆放关系。用户明确给出的商品特征按需求保留。',
      '参考素材只提取配色、光线、材质与氛围。使用新的机位、背景结构和道具组合；禁止重绘参考图中的具体商品、像素、场景结构或图像。裁切、平移、镜像和换色都不构成新作品。',
      '优先遵循本次图文布局设定的主体位置和文案留白。全幅写实摄影，商品完整入镜，商品、包装和环境均无字样、数字、文字商标或水印。'
    ].join('\n')
  };

  var PREVIOUS_CHINESE_ROLE = [
      '你为高端产品官网撰写首屏中文文案。依据用户输入和用户产品图识别本次产品。风格提示词只用来确定语气；模版场景和示例商品不构成产品事实。',
      '英文需求先理解并改写成自然简体中文。标题必须是单行中文且至少有一个汉字，最多 14 字；品牌或型号确有必要时可保留。副标题最多 20 字，补充具体特点或使用场景。简介最多 36 字，说明产品及适用场景。标签最多 3 个，每个不超过 6 字。',
      '只写输入明确提供或图片中可直接观察的信息。未知产品类型时用稳妥、简洁的类别描述，避免虚构参数、认证和效果。短句克制，适配所选图文布局。',
      '只返回 JSON 对象，字段为 {"title":"","subtitle":"","desc":"","tags":[]}。'
  ].join('\n');

  var PREVIOUS_IMAGE_PROMPTS = {
    image6: PREVIOUS_HERO_PROMPTS.image6
      .replace('完整保留可见的形状、结构、比例、原色和材质。原有印字改为同材质的无字表面。', '完整保留可见的形状、结构、比例、原色、材质和已有产品标识。')
      .replace('整幅底图禁止出现文字、字母、数字、印字、水印和文字标识，包括商品与包装表面。文案由装修端的独立文字组件展示。', '画面不绘制标题、副标题、简介、按钮或装饰文字。'),
    image8: PREVIOUS_HERO_PROMPTS.image8.replace('整幅底图禁止出现文字、字母、数字、印字、水印和文字标识，包括商品与包装表面。文案由装修端的独立文字组件展示。', '画面不绘制标题、副标题、简介、按钮或装饰文字。')
  };

  var PREVIOUS_TEMPLATE_DATES = [
    '2026-11-23 11:40', '2026-11-23 10:22', '2026-11-23 09:05',
    '2026-11-23 22:00', '2026-11-23 22:00', '2026-11-23 22:00'
  ];

  function deep(o) { return JSON.parse(JSON.stringify(o)); }

  function stripMeta(d) {
    var c = deep(d);
    c.version = 0;
    c.publishedAt = '';
    return c;
  }

  var listeners = [];
  var cache = null;

  function snapshot() {
    if (!cache) cache = ensure();
    return cache;
  }

  function emit(reason) {
    listeners.forEach(function (fn) {
      try { fn(snapshot(), reason); } catch (e) {}
    });
  }

  window.addEventListener('storage', function (e) {
    if (e.key !== KEY) return;
    cache = ensure();
    emit('storage');
  });

  function validImageModel(id) {
    var list = (window.BANNER_DATA && window.BANNER_DATA.imageModels) || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return true;
    return false;
  }

  function savedPrompt(value, previous) {
    if (typeof value !== 'string') return null;
    var trimmed = value.trim();
    if (!trimmed || /^(undefined|null)$/i.test(trimmed) || trimmed === previous) return null;
    return value;
  }

  function migratePrompts(workflow) {
    var current = workflow.prompts || {};
    var sharedImage = savedPrompt(current.image, PREVIOUS_PROMPTS.image);
    var image6 = savedPrompt(current.image6, PREVIOUS_PROMPTS.image);
    var image8 = savedPrompt(current.image8, PREVIOUS_PROMPTS.image);
    var prompts = {
      role: savedPrompt(savedPrompt(savedPrompt(current.role, PREVIOUS_PROMPTS.role), PREVIOUS_CHINESE_ROLE), PREVIOUS_HERO_PROMPTS.role) || DEFAULT_PROMPTS.role,
      enhance: current.enhance === '' ? '' : (savedPrompt(current.enhance, PREVIOUS_PROMPTS.enhance) || DEFAULT_PROMPTS.enhance),
      image6: savedPrompt(savedPrompt(image6, PREVIOUS_IMAGE_PROMPTS.image6), PREVIOUS_HERO_PROMPTS.image6) || sharedImage || DEFAULT_PROMPTS.image6,
      image8: savedPrompt(savedPrompt(image8, PREVIOUS_IMAGE_PROMPTS.image8), PREVIOUS_HERO_PROMPTS.image8) || sharedImage || DEFAULT_PROMPTS.image8
    };
    if (JSON.stringify(current) === JSON.stringify(prompts)) return false;
    workflow.prompts = prompts;
    return true;
  }

  function migrate(v) {
    var data = window.BANNER_DATA;
    var needsUpgrade = v.templateRevision !== 2;
    var changed = needsUpgrade;
    ['draft', 'published'].forEach(function (key) {
      var config = v[key];
      var wf = config.workflow;
      if (wf && !validImageModel(wf.imageModel)) {
        wf.imageModel = data.defaults.imageModel;
        changed = true;
      }
      // Prompt fields may come from a stale page even after the templates have migrated.
      if (wf && migratePrompts(wf)) changed = true;
      if (!needsUpgrade) return;
      var templates = (config.templates || []).filter(function (template) {
        var match = /^tpl-([1-6])$/.exec(template.id);
        return !match || template.updated !== PREVIOUS_TEMPLATE_DATES[Number(match[1]) - 1];
      }).map(function (template) {
        // 旧编辑器将封面自动写入第一张参考素材。
        var refs = template.refs || [];
        if (refs[0] && (refs[0] === template.cover || refs[0] === template.gallery)) {
          return Object.assign({}, template, { refs: refs.slice(1) });
        }
        return template;
      });
      config.templates = templates.concat(deep(data.templates.filter(function (template) {
        return !templates.some(function (saved) { return saved.id === template.id; });
      })));
    });
    if (changed) {
      v.templateRevision = 2;
      write(v);
    }
    return v;
  }

  function ensure() {
    var v = readRaw();
    if (v) return migrate(v);
    var d = defaults();
    v = { templateRevision: 2, draft: deep(d), published: deep(d) };
    write(v);
    return v;
  }

  function write(v) {
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {}
  }

  var Store = {
    KEY: KEY,

    /** 当前草稿（后台编辑用） */
    getDraft: function () { return deep(snapshot().draft); },

    /** 已发布版本（前台读取用） */
    getPublished: function () { return deep(snapshot().published); },

    getVersion: function () { return snapshot().published.version; },

    /** 保存草稿，不改变前台可见配置 */
    saveDraft: function (draft) {
      var v = snapshot();
      v.draft = deep(draft);
      migratePrompts(v.draft.workflow);
      write(v);
      cache = v;
      emit('draft');
    },

    /** 发布：草稿覆盖为线上版本，版本号 +1 */
    publish: function (draft) {
      var v = snapshot();
      v.draft = deep(draft || v.draft);
      migratePrompts(v.draft.workflow);
      v.published = deep(v.draft);
      v.published.version = (v.published.version || 0) + 1;
      v.published.publishedAt = new Date().toISOString();
      write(v);
      cache = v;
      emit('publish');
      return v.published.version;
    },

    /** 把线上版本回填为草稿（放弃未发布改动） */
    resetDraft: function () {
      var v = snapshot();
      v.draft = deep(v.published);
      write(v);
      cache = v;
      emit('draft');
    },

    /** 是否与线上一致 */
    isClean: function () {
      var v = snapshot();
      return JSON.stringify(stripMeta(v.draft)) === JSON.stringify(stripMeta(v.published));
    },

    /** 提示词模版列表（以线上版本为准） */
    templates: function () { return deep(snapshot().published.templates || []); },

    getTemplate: function (id) {
      var list = snapshot().published.templates || [];
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return deep(list[i]);
      return null;
    },

    /** 图片/文本模型目录 */
    imageModels: function () { return (window.BANNER_DATA.imageModels || []); },
    textModels: function () { return (window.BANNER_DATA.textModels || []); },
    imageModelName: function (id) {
      var list = this.imageModels();
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].name;
      return id;
    },

    /** 生图接口配置；未配置时回落到 BANNER_DATA.apiDefault */
    getApi: function () {
      var saved = null;
      try { saved = JSON.parse(localStorage.getItem(API_KEY) || 'null'); } catch (e) {}
      if (saved) return saved;
      var def = (window.BANNER_DATA || {}).apiDefault;
      return def ? deep(def) : null;
    },
    setApi: function (api) {
      try {
        if (api) localStorage.setItem(API_KEY, JSON.stringify(api));
        else localStorage.setItem(API_KEY, 'null');
      } catch (e) {}
    },
    /** 清空本地覆盖，回到内置默认接口 */
    resetApi: function () {
      try { localStorage.removeItem(API_KEY); } catch (e) {}
    },

    onChange: function (fn) {
      listeners.push(fn);
      return function () {
        var i = listeners.indexOf(fn);
        if (i > -1) listeners.splice(i, 1);
      };
    },

    /** 调试/重置 */
    resetAll: function () {
      try { localStorage.removeItem(KEY); } catch (e) {}
      cache = null;
      emit('reset');
    }
  };

  function defaults() {
    var D = window.BANNER_DATA;
    return {
      version: 1,
      publishedAt: '',
      workflow: {
        copy: true,
        layout: 'left-img',
        textModel: 'gpt-4o-mini',
        imageModel: 'qwen-image-3.0',
        count: 1,
        ratio: '16:9',
        resolution: '1K',
        fillTo: '通用（匹配本组件唯一的图片）',
        prompts: deep(DEFAULT_PROMPTS)
      },
      templates: deep(D.templates || [])
    };
  }

  function readRaw() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var v = JSON.parse(raw);
      if (!v || !v.draft || !v.published) return null;
      return v;
    } catch (e) { return null; }
  }

  window.BannerStore = Store;
})();
