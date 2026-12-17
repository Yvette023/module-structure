/* =========================================================
   data.js — banner 智能体原型演示数据
   图片来自项目内参考图裁切，本地加载、离线可用
   ========================================================= */
(function () {
  /* 画布生成需要同源图片，优先使用内嵌 data URL（img-data.js），预览仍用本地文件 */
  var EMB = window.BANNER_IMG || {};
  var PHOTOS = {
    headphone: EMB.headphone || 'assets/img/headphones.jpg',
    interiorA: EMB.interiorA || 'assets/img/interior-a.jpg',
    interiorB: EMB.interiorB || 'assets/img/interior-b.jpg',
    product: EMB.product || 'assets/img/product.jpg'
  };
  var PHOTO_FILES = {
    headphone: 'assets/img/headphones.jpg',
    interiorA: 'assets/img/interior-a.jpg',
    interiorB: 'assets/img/interior-b.jpg',
    product: 'assets/img/product.jpg'
  };
  var GALLERY = {
    red: 'assets/img/g-red.jpg',
    bread: 'assets/img/g-bread.jpg',
    build: 'assets/img/g-build.jpg',
    kitchen: 'assets/img/g-kitchen.jpg',
    cert: 'assets/img/g-cert.jpg',
    board: 'assets/img/g-board.jpg'
  };

  var COVERS = {
    headphone: 'assets/img/cover-headphones.jpg',
    interiorA: 'assets/img/cover-interior-a.jpg',
    interiorB: 'assets/img/cover-interior-b.jpg',
    product: 'assets/img/cover-product.jpg'
  };

  var LAYOUTS = [
    {
      id: 'left-img',
      name: '左图右文',
      full: '左图右文',
      select: '左图右文',
      isDefault: true,
      align: 'right',
      copyBox: [54,0,46,100],
      composition: '主体位于左半部，约占全宽 34%–44%，位于横向 6%–50%；右侧 46% 为低细节背景。',
      desc: '主体与低细节文案区按所选方向排布。'
    },
    {
      id: 'right-img',
      name: '右图左文',
      full: '右图左文',
      select: '右图左文',
      align: 'left',
      copyBox: [0,0,46,100],
      composition: '主体位于右半部，约占全宽 34%–44%，位于横向 50%–94%；左侧 46% 为低细节背景。',
      desc: '主体与低细节文案区按所选方向排布。'
    },
    {
      id: 'top-img',
      name: '上图下文',
      full: '上图下文',
      select: '上图下文',
      align: 'bottom',
      copyBox: [0,56,100,44],
      composition: '主体或整组商品的视觉中心对齐画面水平中轴（横向 50%，可偏差 8%），整体位于纵向 6%–50%，约占全高 34%–44%；下方 44% 为低细节背景。',
      desc: '主体与低细节文案区按所选方向排布。'
    },
    {
      id: 'bottom-img',
      name: '下图上文',
      full: '下图上文',
      select: '下图上文',
      align: 'top',
      copyBox: [0,0,100,44],
      composition: '主体位于下半部，约占全高 34%–44%，位于纵向 50%–94%；上方 44% 为低细节背景。',
      desc: '主体与低细节文案区按所选方向排布。'
    },
    {
      id: 'center',
      name: '文字居中',
      full: '文字居中',
      select: '文字居中',
      align: 'center',
      copyBox: [22,31,56,38],
      composition: '中央横向 22%–78%、纵向 31%–69% 为低细节背景；主体放于侧翼，窄主体宽约 16%–22%；宽主体可置于下缘，高约 23%–27%。',
      desc: '主体与低细节文案区按所选方向排布。'
    }
  ];

  /* 图片角色声明：参考图固定在图1，用户产品图从图2起。随模版提示词一起预填到输入框，
     让图像节点不必猜「哪张是产品图、哪张是风格图」。 */
  var ROLE_DECL = '【图片角色】图1是模版风格参考图，图2及以后是用户上传的产品图；没有上传产品图时，本次输入只有图1。';

  /* 参考图提供场景，公开提示词提供无上传图时的示例主体。 */
  var TEMPLATES = [
    {
      id: "showcase-camera",
      name: "蓝橙光监控",
      layout: "right-img",
      desc: "午夜蓝影棚与青蓝、琥珀灯带，适合安防与电子产品。",
      stylePrompt: "深蓝墙面与深色反光地面，以细竖向蓝橙灯带勾出轮廓，真实镜片、金属壳体和接触影。主体紧凑并完整入镜，文案区域保留低对比度深蓝。",
      prompt: "以两台监控摄像头，一台白色枪机和一台石墨色半球机为主体，制作一张写实的官网首屏产品摄影图。",
      weight: 100
    },
    {
      id: "showcase-brakes",
      name: "铜橙汽车工坊",
      layout: "bottom-img",
      desc: "深色车间与铜橙背光，突出汽车零部件的材质。",
      stylePrompt: "炭黑工坊、低位铜橙灯、磨砂金属台面，呈现摩擦材料颗粒与车削纹理。配件集中摆放，文案区保留低对比的暗棕阴影。",
      prompt: "以陶瓷刹车片与通风制动盘为主体，制作一张写实的官网首屏产品摄影图。",
      weight: 95
    },
    {
      id: "showcase-medals",
      name: "深蓝定制奖牌",
      layout: "top-img",
      desc: "深蓝织物与古铜、哑银工艺，适合奖牌和徽章。",
      stylePrompt: "深靛蓝细纹织物，柔和斜侧光照出压铸浮雕与短织带，细节真实，反光克制。文案区域延伸同一深蓝台面。",
      prompt: "以四枚古铜及哑银定制奖牌为主体，制作一张写实的官网首屏产品摄影图。",
      weight: 90
    },
    {
      id: "showcase-fashion",
      name: "暖棕编织配饰",
      layout: "left-img",
      desc: "暖棕灰泥、陶土展台与斜阳，适合编织配饰。",
      stylePrompt: "焦糖棕灰泥、哑光陶土台、暖调侧窗光。表现真实编织纤维、皮革接缝和丝巾纹理。低对比暖棕墙面自然延伸到本次布局的文案区。",
      prompt: "以拉菲草编织包、宽檐草帽和叠放的丝巾为主体，制作一张写实的官网首屏产品摄影图。",
      weight: 85
    },
    {
      id: "showcase-automation",
      name: "冷蓝精密制造",
      layout: "bottom-img",
      desc: "冷蓝车间与局部暖光，适合精密制造设备。",
      stylePrompt: "冷蓝钢灰的真实车间，机台内部有小范围暖色工作光。突出加工金属、透明防护罩与紧固件，文案区保持低对比的车间纵深。",
      prompt: "以带透明防护罩的台式转子检测设备为主体，制作一张写实的官网首屏产品摄影图。",
      weight: 80
    },
    {
      id: "showcase-gas-analysis",
      name: "冷蓝气体分析",
      layout: "right-img",
      desc: "蓝灰玻璃实验室，适合气体检测设备与技术服务。",
      stylePrompt: "冷蓝灰玻璃隔断与柔和自然光，设备金属、管路和手部姿势写实。人物仅辅助演示，设备是主体。文案区采用低对比磨砂玻璃和柔和反射。",
      prompt: "以气体采样探头与便携检测模块，可由两名工程师示范操作为主体，制作一张写实的官网首屏产品摄影图。",
      weight: 75
    },
    {
      id: "showcase-furniture",
      name: "暖调现代家居",
      layout: "center",
      desc: "沙色灰泥、亚麻和橄榄绿家具，中央留出整面安静墙面。",
      stylePrompt: "沙色灰泥、亚麻、深木与洞石的真实室内摄影，柔和午后侧窗光。家具低矮，中央墙面保留连续、低对比的文案空间。",
      prompt: "以低靠背亚麻沙发、橄榄绿休闲椅与深木茶几为主体，制作一张写实的官网首屏产品摄影图。",
      weight: 70
    }
  ].map(function (template) {
    var asset = 'assets/img/banner-templates/' + template.id.slice('showcase-'.length);
    var cover = asset + '-cover.jpg';
    var merged = Object.assign({
      sub: 'banner模块',
      category: 'banner模块',
      status: '已发布',
      copy: true,
      theme: 'dark',
      photo: cover,
      gallery: cover,
      cover: cover,
      refs: [asset + '-reference.jpg'],
      created: '2026-12-14 00:00:00',
      updated: '2026-12-14 00:00',
      usage: 0,
      favorite: 0
    }, template);
    merged.prompt = ROLE_DECL + '\n\n' + merged.prompt;
    return merged;
  });

  /* 图像模型：ModelVerse 网关（Qwen Image 3.0 系列，实测可用） */
  var IMAGE_MODELS = [
    { id: 'qwen-image-3.0',     name: 'Qwen Image 3.0',      provider: 'ModelVerse', note: '标准版 · 支持文生图 / 图生图' },
    { id: 'qwen-image-3.0-pro', name: 'Qwen Image 3.0 Pro',  provider: 'ModelVerse', note: 'Pro 版 · 细节与文字更强' }
  ];

  var TEXT_MODELS = [
    { id: 'gpt-4o-mini',   name: 'GPT-4o mini',        provider: 'ModelVerse' },
    { id: 'gpt-4.1-mini',  name: 'GPT-4.1 mini',       provider: 'ModelVerse' }
  ];

  window.BANNER_DATA = {
    photos: PHOTOS,
    photoFiles: PHOTO_FILES,
    covers: COVERS,
    gallery: GALLERY,
    layouts: LAYOUTS,
    templates: TEMPLATES,
    defaults: {
      layout: 'left-img',
      copy: true,
      templateId: null,
      ratio: '16:9',
      count: 1,
      resolution: '1K',
      textModel: 'gpt-4o-mini',
      imageModel: 'qwen-image-3.0'
    },
    ratioMap: { '1:1': '1x1', '4:3': '4x3', '16:9': '16x9' },
    imageModels: IMAGE_MODELS,
    textModels: TEXT_MODELS,
    apiDefault: {
      base: 'https://api.modelverse.cn/v1',
      key: 'dAHUvg9QIPFm7DHBC6F37cB3-4CbA-49De-8F43-9b92B031',
      provider: 'modelverse',
      mode: 'compose'
    }
  };
})();
