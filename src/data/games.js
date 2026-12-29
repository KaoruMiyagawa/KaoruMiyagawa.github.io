/**
 * Extensible Exhibition Catalogue
 * - Add any new Web game here with `status: 'live'` and its built folder under `dist/<slug>/`.
 * - Upcoming desktop / in-progress experiments stay in the archival studio ledger with `status: 'studio'`.
 */
export const EXHIBITIONS = [
  {
    id: 'tactilelab',
    no: '01',
    year: '2026',
    status: 'live',
    href: './tactilelab/',
    title: {
      zh: '指尖解压盒',
      en: 'TactileLab',
    },
    subtitle: {
      zh: '67 件日常物理解压手作全图鉴',
      en: '67 Handcrafted Everyday Tactile Objects',
    },
    description: {
      zh: '用纯代码与程序化声学手搓的 67 件日常触感小物——墙壁翘板开关、麻将音机械轴体、清脆冰块玻璃杯、雨夜刮水板、磁吸耳机盒与液压阻尼抽屉。无开屏弹窗，点开即玩。',
      en: 'Sixty-seven everyday tactile objects built in code with procedural Web Audio acoustics—wall rocker switches, thocky mechanical keycaps, clinking ice glass, a rainy window squeegee, magnetic earbud cases, and soft-close drawers. Zero popups, instant play.',
    },
    cta: {
      zh: '开始体验',
      en: 'Play Now',
    },
    medium: {
      zh: 'Web 原生 · 程序化声学',
      en: 'Native Web · Procedural Audio',
    },
    specs: [
      {
        label: { zh: '收录手作', en: 'Objects' },
        value: { zh: '67 件', en: '67 Pieces' },
      },
      {
        label: { zh: '声学引擎', en: 'Acoustics' },
        value: { zh: '实时物理合成', en: 'Procedural Web Audio' },
      },
      {
        label: { zh: '体验方式', en: 'Access' },
        value: { zh: '网页即玩 · 零弹窗', en: 'Instant Browser Play' },
      },
    ],
    plates: [
      {
        id: 'promo',
        type: 'video',
        src: './assets/videos/tactilelab-promo.mp4',
        poster: './assets/plates/tactilelab-video-poster.jpg',
        duration: '0:30',
        badge: { zh: '30s 宣传片 · 建议开声', en: '30s Film · Sound On' },
        label: { zh: '01 宣传片', en: '01 Promo Film' },
        caption: {
          zh: '30 秒实机宣传片 · 墙壁开关、雨窗刮水板、冰杯与液压阻尼抽屉',
          en: '30s promo film — wall switch, rainy squeegee, ice glass & walnut drawer',
        },
      },
      {
        id: 'board',
        type: 'image',
        toyId: 'board',
        src: './assets/plates/tactilelab-board.png',
        label: { zh: '02 解压桌面', en: '02 Desk Board' },
        caption: {
          zh: '六件招牌实物同屏直玩，支持多指触控与键盘热键',
          en: 'Six signature objects on one responsive tactile workbench',
        },
      },
      {
        id: 'iceglass',
        type: 'image',
        toyId: 'iceglass',
        src: './assets/plates/tactilelab-iceglass.png',
        label: { zh: '03 冰块玻璃杯', en: '03 Ice Glass' },
        caption: {
          zh: '高分屏透明晶体冰块与实时水面晃动碰撞声学',
          en: 'Hi-DPI faceted crystal ice with buoyant water physics & clinks',
        },
      },
      {
        id: 'squeegee',
        type: 'image',
        toyId: 'squeegee',
        src: './assets/plates/tactilelab-squeegee.png',
        label: { zh: '04 雨窗刮水板', en: '04 Rain Squeegee' },
        caption: {
          zh: '拖过薄雾与雨珠，擦出通透暮色城市光斑',
          en: 'Sweep rubber across condensation mist into dusk city bokeh',
        },
      },
    ],
  },
  {
    id: 'fruitpress',
    no: '02',
    year: '2026',
    status: 'live',
    href: './fruitpress/',
    title: {
      zh: '切果解压室',
      en: 'FruitPress',
    },
    subtitle: {
      zh: '写实 3D 体积切水果 · 三武器与暴走巨果雨',
      en: 'Photoreal 3D Fruit Slicing · 3 Weapons & Rampage Fever',
    },
    description: {
      zh: '11 种独立三维截面与真实分水果拟音的写实 3D 切果实验台——从手工片刀精准斜劈、厨神双刃刀连斩、实木大肉槌 360° 砸爆，到攒满怒气触发金色暴走巨果雨，最后还能一刀刮净木案板清爽归零。',
      en: 'Eleven photorealistic volumetric 3D fruits with real per-fruit ASMR foley—switch seamlessly between a forged cleaver, rapid-fire twin blades, and a 360° shattering oak mallet, trigger golden Fever Time giant fruit rain, and sweep the board spotless in one stroke.',
    },
    cta: {
      zh: '开始切果',
      en: 'Slice Now',
    },
    medium: {
      zh: 'WebGL 2 · 实时 3D 切果 ASMR',
      en: 'WebGL 2 · Real-Time 3D ASMR',
    },
    specs: [
      {
        label: { zh: '写实水果', en: '3D Fruits' },
        value: { zh: '11 种独立截面', en: '11 Volumetric Cuts' },
      },
      {
        label: { zh: '反差武器', en: 'Arsenal' },
        value: { zh: '片刀 / 肉槌 / 双刃', en: 'Cleaver · Mallet · Twins' },
      },
      {
        label: { zh: '网页运行', en: 'Runtime' },
        value: { zh: 'WebGL 2 点开即切', en: 'Instant WebGL 2 Play' },
      },
    ],
    plates: [
      {
        id: 'promo',
        type: 'video',
        src: './assets/videos/fruitpress-promo.mp4',
        poster: './assets/plates/fruitpress-hero.jpg',
        duration: '0:26',
        badge: { zh: '26s 纯 ASMR · 建议开声', en: '26s Pure ASMR · Sound On' },
        label: { zh: '01 纯 ASMR 宣传片', en: '01 Pure ASMR Film' },
        caption: {
          zh: '26 秒零配乐纯原声实机宣传片 · 西瓜飙汁、青椰爆水、三武器与暴走巨果雨',
          en: '26s zero-BGM pure ASMR trailer — watermelon split, coconut gush, 3 weapons & Fever',
        },
      },
      {
        id: 'watermelon',
        type: 'image',
        src: './assets/plates/fruitpress-hero.jpg',
        label: { zh: '02 任意面真切', en: '02 True 3D Slicing' },
        caption: {
          zh: '任意角度真实三维剖切，刀面挂汁与木板刀痕实时呈现',
          en: 'Arbitrary-plane 3D mesh slicing with live blade juice and board cut marks',
        },
      },
      {
        id: 'mallet',
        type: 'image',
        src: './assets/plates/fruitpress-mallet.jpg',
        label: { zh: '03 实木大肉槌', en: '03 Solid Oak Mallet' },
        caption: {
          zh: '重锤砸下 360° 径向爆裂，汁水四溅与木桌微震反馈',
          en: '360° radial multi-plane fruit shatter with splash physics & board recoil',
        },
      },
      {
        id: 'fever',
        type: 'image',
        src: './assets/plates/fruitpress-fever.jpg',
        label: { zh: '04 暴走巨果雨', en: '04 Rampage Fever' },
        caption: {
          zh: '切果攒满怒气点燃金色聚光灯，按住拖扫狂切天降巨果',
          en: 'Fill the rage meter to ignite golden Fever Time & hold-to-auto-slice giant fruits',
        },
      },
    ],
  },
  {
    id: 'nightmarket',
    no: '03',
    year: '2026',
    status: 'studio',
    title: {
      zh: '旧夏夜市',
      en: 'Old Summer Night Market',
    },
    medium: {
      zh: 'Web Canvas · 氛围互动',
      en: 'Web Canvas · Interactive Vignette',
    },
    summary: {
      zh: '捞金鱼、套圈、打气球与旧夏摊位收藏架，正在做网页端画质与手感精修。',
      en: 'Goldfish scooping, ring toss, and a nostalgic summer shelf—undergoing visual & touch polish for web.',
    },
  },
  {
    id: 'chickentrap',
    no: '04',
    year: '2026',
    status: 'studio',
    title: {
      zh: '斗智抓鸡',
      en: 'Chicken Yard',
    },
    medium: {
      zh: '3D 粘土风格原型',
      en: '3D Clay-Style Prototype',
    },
    summary: {
      zh: '在农家竹篓与麦粒之间和机灵的土鸡斗智斗勇，桌面 3D 渲染原型打磨中。',
      en: 'Outsmart a watchful yard hen with grain and bamboo baskets—desktop 3D prototype in craft.',
    },
  },
  {
    id: 'pocketkitchen',
    no: '05',
    year: '2026',
    status: 'studio',
    title: {
      zh: '掌上厨房',
      en: 'Pocket Kitchen',
    },
    medium: {
      zh: '3D 物理烹饪实验',
      en: '3D Tactile Cooking Study',
    },
    summary: {
      zh: '胡桃木砧板切配、热锅煎蛋与细腻火候声学实验，保持高画质基准持续创作。',
      en: 'Walnut-board chopping, sizzling cast-iron acoustics, and tactile stovetop physics in progress.',
    },
  },
];
