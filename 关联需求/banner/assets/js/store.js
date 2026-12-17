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
      '【任务】为本次产品撰写英文官网 Banner 文案。',
      '【输入用途】以用户需求和上传的产品图为事实来源。模版风格只影响语气。按当次布局与标题上限写作。',
      '【写作规则】标题写清具体产品或品类，按自然短语组织，让文字在空格处自动换行。副标题补充一个使用场景或可确认的特点，最多 76 字符。简介补充一条不同的信息，最多 120 字符。最多 3 个标签，每个最多 20 字符。所有字段使用自然英文。',
      '【事实限制】规格、材质、认证和性能只写用户明确提供或可从其产品图直接确认的内容。',
      '【输出】只返回 JSON 对象：{"title":"","subtitle":"","desc":"","tags":[]}。'
    ].join('\n'),
    /* id:5 提示词增强：只处理「没有任何上传图片」的纯文生图场景 */
    enhance: [
      '你负责把用户的中文需求和模版风格提示词，写成一条可直接用于文生图的英文画面指令。',
      '',
      '【本次输入】',
      '用户需求：{{用户输入}}',
      '风格提示词：{{风格提示词}}',
      '图文布局：{{图文布局}}',
      '',
      '本次没有任何用户上传的图片。严禁出现「上传图片」「参考图」「图1」「保留产品外观」等任何与输入图片有关的表述。',
      '',
      '【写什么】',
      '1. 主体：从用户需求中确定唯一一个产品（或一组产品），写清品类、外形、材质、颜色和摆放方式；需求只给了品类时，自行设计一个具体、合理的款式。',
      '2. 场景：依据风格提示词重建一个真实摄影场景，写清环境、背景材质、道具、气氛、机位、镜头和景深。',
      '3. 光线：写清主光方向、软硬、色温，以及接触阴影、反射和轮廓光。',
      '4. 构图：按图文布局摆放主体与留白，主体完整入镜，四周留出安全边距；留白一侧写明是同一场景里自然延伸过去的干净表面，表面平整、不摆放任何物体和图案。',
      '5. 画面：真实商业摄影质感，全幅连续场景，低细节背景区与主体区属于同一空间；禁止纯色块、横向硬切、拼接背景和独立面板。',
      '6. 收尾：整幅画面只有摄影内容本身，是一次全新的拍摄，不复制任何现成图片。',
      '',
      '【图文布局】',
      '本次使用「{{图文布局}}」：{{图文布局规则}}。整幅画面只有一个构图，禁止重复主体、禁止把画面分割成多个画面。',
      '',
      '【输出】',
      '只输出一条英文提示词，150–220 个英文单词。不要标题、不要 JSON、不要 Markdown、不要分点、不要解释、不要给多个方案。只描述画面，不写「用户上传」「参考图」等字样。'
    ].join('\n'),
    /* id:6 图生图（对应真实工作流 id:9）：参考图固定在图1，产品图在图2及以后 */
    image6: [
      '拍摄一张完整的产品商业摄影作品。',
      '',
      '【图片角色】',
      '以用户输入中的【图片角色】说明为准，图片数量按实际输入执行：',
      '- 图1是模版风格参考图：只提取色调、光线方向、材质质感、景深、摄影距离和空间氛围；不沿用其中的商品、品牌、人物、道具组合和画面结构，必须在新机位、新背景结构下重新布置。',
      '- 标为「用户产品图」的图片中，第一张（即图2）是主产品：保留真实的外形、结构、比例、颜色和材质，完整入镜、不被裁切；其后的图片只用于确认同一产品的细节。',
      '- 用户输入没有【图片角色】说明时：本次没有参考图，全部图片按产品图处理，第一张是主产品。',
      '- 本次只有参考图、没有产品图时：按参考图的品类另行设计一个不同的产品，不复制参考图主体。',
      '- 整幅画面重新拍摄：不返回、也不近似复刻任何一张输入图片；不出现分屏、拼贴、双联画。',
      '',
      '【本次输入】',
      '用户需求：{{用户输入}}',
      '风格提示词：{{风格提示词}}',
      '图文布局：{{图文布局}}',
      '画幅比例：{{画幅比例}}',
      '',
      '【构图】',
      '本次使用「{{图文布局}}」：{{图文布局规则}}。留白一侧是同一场景里自然延伸过去的干净表面，表面平整、不摆放任何物体、图案或装饰。整幅画面只有一个连续构图。',
      '',
      '【画面要求】',
      '真实商业摄影，全幅连续，真实材质、接触阴影、反射和景深。主体完整入镜，四周留出安全边距，低细节背景区与主体区属于同一个空间、光影连续延伸。整幅画面只有摄影内容本身。',
      '',
      '【输出】',
      '只输出一张按「画幅比例」的画面。'
    ].join('\n'),
    /* id:8 文生图：正常情况下用 id:5 的增强结果，这里只作为兜底 */
    image8: [
      'A photorealistic, full-bleed hero banner photograph for a premium product website.',
      'Put the product from the user request in frame, complete and uncropped, around 30%–42% of the frame, placed per the selected layout.',
      'One continuous real scene edge to edge, with a low-detail, low-contrast area inside the same scene for the layout.',
      'Real materials, contact shadows, reflections and depth of field. A brand-new photograph: pure photographic content only, never a copy of an existing image and never a split panel or collage.'
    ].join('\n')
  };

  var DEFAULT_PROMPTS = {
    role: [
      '【任务】为本次产品撰写英文官网 Banner 文案。',
      '【输入用途】以用户需求和上传的产品图为事实来源。模版风格只影响语气。按当次布局与标题上限写作。',
      '【写作规则】标题写清具体产品或品类，按自然短语组织，让文字在空格处自动换行。副标题补充一个使用场景或可确认的特点，最多 76 字符。简介补充一条不同的信息，最多 120 字符。最多 3 个标签，每个最多 20 字符。所有字段使用自然英文。',
      '【事实限制】规格、材质、认证和性能只写用户明确提供或可从其产品图直接确认的内容。',
      '【输出】只返回 JSON 对象：{"title":"","subtitle":"","desc":"","tags":[]}。'
    ].join('\n'),
    /* id:5 提示词增强：只处理「没有任何上传图片」的纯文生图场景 */
    enhance: [
      '你负责把用户的中文需求和模版风格提示词，写成一条可直接用于文生图的英文画面指令。',
      '',
      '【硬性禁止 · 最高优先级 · 违反即视为失败】',
      '1. 画面中绝对不出现任何文字与界面元素：汉字、英文字母、数字、百分比、标点符号、logo、品牌标识、产品铭牌、包装文字、标签、水印、签名、字幕、按钮、图标、菜单、弹窗、界面、屏幕内容、墙面或地面字样；装饰性的伪文字、乱码和仿字笔画同样禁止。',
      '2. 不要绘制任何数字、百分比或尺寸标注；不要把本提示词里的数值、比例和字段名写进画面。',
      '3. 产品表面原有的印字、logo 和铭牌，一律写成同材质的干净无字表面。',
      '4. 必须是全新设计并拍摄的一张画面，不能照抄任何现成图片；不得出现分屏、拼贴、双联画或独立文字面板。',
      '',
      '【本次输入】',
      '用户需求：{{用户输入}}',
      '风格提示词：{{风格提示词}}',
      '图文布局：{{图文布局}}',
      '',
      '本次没有任何用户上传的图片。严禁出现「上传图片」「参考图」「图1」「保留产品外观」等任何与输入图片有关的表述。',
      '',
      '【写什么】',
      '1. 主体：从用户需求中确定唯一一个产品（或一组产品），写清品类、外形、材质、颜色和摆放方式；需求只给了品类时，自行设计一个具体、合理的款式。',
      '2. 场景：依据风格提示词重建一个真实摄影场景，写清环境、背景材质、道具、气氛、机位、镜头和景深。',
      '3. 光线：写清主光方向、软硬、色温，以及接触阴影、反射和轮廓光。',
      '4. 构图：按图文布局摆放主体与留白，主体完整入镜，四周留出安全边距；留白一侧写明是同一场景里自然延伸过去的干净表面，表面平整、不摆放任何物体和图案。',
      '5. 画面：真实商业摄影质感，全幅连续场景，低细节背景区与主体区属于同一空间；禁止纯色块、横向硬切、拼接背景和独立文字面板。',
      '6. 清洁：整幅画面只有摄影内容，没有任何文字、图标、按钮、界面或水印。',
      '',
      '【图文布局】',
      '本次使用「{{图文布局}}」：{{图文布局规则}}。整幅画面只有一个构图，禁止重复主体、禁止把画面分割成多个画面、禁止独立背景板。',
      '',
      '【输出】',
      '只输出一条英文提示词，150–220 个英文单词。不要标题、不要 JSON、不要 Markdown、不要分点、不要解释、不要给多个方案。只描述画面，不写「用户上传」「参考图」等字样。提示词里必须带上“no text, no letters, no numbers, no logos, no watermarks, no UI”这类清洁约束。'
    ].join('\n'),
    /* id:6 图生图（对应真实工作流 id:9）：参考图固定在图1，产品图在图2及以后 */
    image6: [
      '你为高端产品官网生成一张首屏 Banner 底图。只输出一张无字的完整摄影画面。',
      '',
      '【硬性禁止 · 最高优先级 · 违反即视为失败】',
      '1. 画面中绝对不出现任何文字与界面元素：汉字、英文字母、数字、百分比、标点符号、logo、品牌标识、产品铭牌、包装文字、标签、水印、签名、字幕、按钮、图标、菜单、弹窗、界面、屏幕内容、墙面或地面字样；装饰性伪文字、乱码和仿字笔画同样禁止。',
      '2. 不要绘制任何数字、百分比或尺寸标注；不要把本提示词里的数值、比例和字段名写进画面。',
      '3. 输出不得与任何输入图片相同或近似：不能把图1参考图原样返回，也不能把产品图直接贴到背景上或原样返回；必须在新机位、新背景结构下重新拍摄整张画面。如果结果与任一输入图几乎一样，视为失败。',
      '4. 不得出现分屏、拼贴、双联画、上下或左右分栏；一张图只有一个连续画面。',
      '',
      '【图片角色】',
      '以用户输入中的【图片角色】说明为准，图片数量按实际输入执行：',
      '- 说明中标为「风格参考图」的图片：只用于提取色调、光线方向、材质质感、景深、摄影距离和空间氛围；不得复用其中的具体商品、品牌、人物、文字、道具组合和画面结构；必须重新设计机位、背景结构、道具摆放和光线层次；裁切、平移、镜像、放大、缩小、换色或只调整布局，都不算重新设计。',
      '- 说明中标为「用户产品图」的图片：第 1 张是主产品，必须保留真实的外形、结构、比例、颜色和材质；其余只用于确认同一产品的细节。',
      '- 用户输入没有【图片角色】说明时：本次没有参考图，全部图片按产品图处理，第 1 张是主产品。',
      '- 本次只有参考图、没有产品图时：按参考图的品类另行设计一个不同的产品，不得复制参考图主体。',
      '- 如果某张输入图是空白占位图，忽略它。',
      '',
      '【本次输入】',
      '用户需求：{{用户输入}}',
      '风格提示词：{{风格提示词}}',
      '图文布局：{{图文布局}}',
      '画幅比例：{{画幅比例}}',
      '',
      '标题、副标题、简介只用于理解产品主题和语义，禁止作为文字绘制到画面中。',
      '',
      '【图文布局】',
      '本次使用「{{图文布局}}」：{{图文布局规则}}。整幅画面只有一个构图，禁止重复主体、禁止把画面分割成多个画面、禁止独立背景板。',
      '',
      '【画面要求】',
      '真实商业摄影，全幅连续，材质、接触阴影、反射和景深真实。主体完整入镜，不贴边、不裁切，四周留出安全边距。低细节背景区与主体区属于同一个空间，背景材质与光影连续延伸。不得出现纯色块、横向色带、硬切分栏、拼接背景和独立文字面板。',
      '',
      '【禁止内容】',
      '画面中不得出现任何可辨认的文字、字母、数字、百分比、汉字、logo、品牌标识、产品铭牌、包装字样、水印、签名、按钮、菜单、UI、图标、字幕、屏幕内容或伪文字。产品表面原有的印字、logo 和铭牌，改为同材质的干净表面。不得复制参考图的完整场景、独特建筑轮廓、展台形状、灯具排列和产品组合；不得直接返回或近似复刻任何输入图片。',
      '',
      '【输出】',
      '只输出一张按「画幅比例」的无字底图。画面里没有任何文字和界面元素，也没有任何一张输入图片的影子。'
    ].join('\n'),
    /* id:8 文生图：正常情况下用 id:5 的增强结果，这里只作为兜底 */
    image8: [
      'Create one photorealistic, full-bleed hero banner photograph for a premium product website.',
      'HARD RULE: absolutely no text of any kind — no letters, numbers, percentages, symbols, logos, brand marks, product labels, packaging copy, watermarks, signatures, captions, subtitles, buttons, icons, menus, screens, UI or pseudo-text anywhere in the frame.',
      'Show the product described by the user, complete in frame, occupying roughly 30%–42% of the frame and placed per the layout.',
      'One continuous real scene from edge to edge; low-detail, low-contrast copy area inside the same scene.',
      'A brand-new photograph, never a copy of an existing image. No split panels, collage, diptych or framed picture-in-picture.',
      'Realistic materials, contact shadows, reflections and depth of field.'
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
    var needsPromptUpdate = v.promptRevision !== 1;
    var changed = needsUpgrade || needsPromptUpdate;
    ['draft', 'published'].forEach(function (key) {
      var config = v[key];
      var wf = config.workflow;
      if (wf && !validImageModel(wf.imageModel)) {
        wf.imageModel = data.defaults.imageModel;
        changed = true;
      }
      // Prompt fields may come from a stale page even after the templates have migrated.
      if (wf && migratePrompts(wf)) changed = true;
      if (wf && needsPromptUpdate) {
        ['role', 'image6', 'image8'].forEach(function (node) {
          wf.prompts[node] = DEFAULT_PROMPTS[node];
        });
      }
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
      v.promptRevision = 1;
      write(v);
    }
    return v;
  }

  function ensure() {
    var v = readRaw();
    if (v) return migrate(v);
    var d = defaults();
    v = { templateRevision: 2, promptRevision: 1, draft: deep(d), published: deep(d) };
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
