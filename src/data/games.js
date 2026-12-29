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
      zh: '用纯代码与程序化声学手搓的 67 件日常触感小物——墙壁翘板开关、麻将音机械轴体、清脆冰块玻璃杯、雨夜刮水板、磁吸耳机盒与响尾蛇磁铁。无开屏弹窗，点开即玩。',
      en: 'Sixty-seven everyday tactile objects built in code with procedural Web Audio acoustics—wall rocker switches, thocky mechanical keycaps, clinking ice glass, a rainy window squeegee, magnetic earbud cases, and singing magnets. Zero popups, instant play.',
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
        value: { zh: '20 免费 + 每日 3 限免', en: '20 Free + 3 Daily' },
      },
    ],
    plates: [
      {
        id: 'board',
        toyId: 'board',
        src: './assets/plates/tactilelab-board.png',
        label: { zh: '01 解压桌面', en: '01 Desk Board' },
        caption: {
          zh: '六件招牌实物同屏直玩，支持多指触控与键盘热键',
          en: 'Six signature objects on one responsive tactile workbench',
        },
      },
      {
        id: 'iceglass',
        toyId: 'iceglass',
        src: './assets/plates/tactilelab-iceglass.png',
        label: { zh: '02 冰块玻璃杯', en: '02 Ice Glass' },
        caption: {
          zh: '高分屏透明晶体冰块与实时水面晃动碰撞声学',
          en: 'Hi-DPI faceted crystal ice with buoyant water physics & clinks',
        },
      },
      {
        id: 'squeegee',
        toyId: 'squeegee',
        src: './assets/plates/tactilelab-squeegee.png',
        label: { zh: '03 雨窗刮水板', en: '03 Rain Squeegee' },
        caption: {
          zh: '拖过薄雾与雨珠，擦出通透暮色城市光斑',
          en: 'Sweep rubber across condensation mist into dusk city bokeh',
        },
      },
    ],
  },
  {
    id: 'nightmarket',
    no: '02',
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
    no: '03',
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
    no: '04',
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
