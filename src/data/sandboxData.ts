import { CHARACTER_ROSTER, type Band, type CharacterId, type HexColor, type SandboxCharacter } from './characters';

export interface Point {
  readonly x: number;
  readonly y: number;
}

export type MapPair = readonly [x: number, y: number];

export interface Landmark extends Point {
  readonly id: string;
  readonly name: string;
  readonly icon: string;
  readonly color: HexColor;
  readonly desc: string;
}

export interface ExtendedSpot {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly episodes: string;
  readonly quote: string;
  readonly desc: string;
  readonly chars: readonly string[];
}

export interface Bond {
  readonly from: CharacterId;
  readonly to: CharacterId;
  readonly label: string;
  readonly color: HexColor;
}

export interface District {
  readonly code: string;
  readonly name: string;
  readonly sub: string;
  readonly pts: readonly MapPair[];
  readonly fill: string;
  readonly border: HexColor;
  readonly textColor: HexColor;
}

export type DioramaRoomId = 'ring' | 'haneoka' | 'tsukinomori' | 'stellar' | 'mejiro';

export interface RoutineEntry {
  readonly ox: number;
  readonly oy: number;
  readonly loc: string;
  readonly act: string;
  readonly quote: string;
  /** Indoor observatory camera for this scheduled stop, when the site has one. */
  readonly room?: DioramaRoomId;
}

export type ScenarioKey = 'weekday_school' | 'twilight_ring' | 'night_quiet' | 'late_night_sleep' | 'weekend_live';
export type ClockMode = 'realtime' | ScenarioKey;
export type DayType = 'weekday' | 'weekend' | 'holiday';

// Source: quartz/static/sandbox/index.html in the legacy repository.
// All positions use its schematic Canvas coordinates.
export const KEY_LANDMARKS = [
  { id: 'lm_ring', name: 'Livehouse RiNG', x: 480, y: 390, icon: '🎸', color: '#5b9bd5', desc: 'MyGO!!!!! 当前正在集结排练的核心Live舞台' },
  { id: 'lm_haneoka', name: '羽丘女子学园', x: 740, y: 260, icon: '🏫', color: '#38bdf8', desc: '都立学园；高松灯、千早爱音、丰川祥子就读之地。教学楼长阶梯与天台承载着无数迷茫、挣扎与最初的呐喊。' },
  { id: 'lm_station', name: '电车转乘站台', x: 1080, y: 390, icon: '🚉', color: '#d4af37', desc: '傍晚初华与祥子会面的站台' },
  { id: 'lm_callcenter', name: '客服呼叫中心 (夜班)', x: 940, y: 290, icon: '🎧', color: '#653e9b', desc: '丰川祥子当前正在就座值夜班与校对乐谱的工位' },
  { id: 'lm_train', name: '环状铁道 (山手线)', x: 820, y: 560, icon: '🚊', color: '#38598b', desc: '海铃背着贝斯乘车前往池袋中' },
  { id: 'lm_greenhouse', name: '若叶家温室花园', x: 300, y: 800, icon: '🌿', color: '#7fa97e', desc: '若叶睦当前正在修剪绿植花草处' },
  { id: 'lm_hanasakigawa', name: '花咲川女子学园', x: 570, y: 780, icon: '🌸', color: '#ff8cb2', desc: '传统历史名校；椎名立希、八幡海铃、三角初华（高一B班）与要乐奈（初三A组）就读之地。校舍坐落于陡峭斜坡之上，校门前盛开樱花，见证了赶往RiNG打工与随性翘课的日常。' },
  { id: 'lm_tsukinomori', name: '月之森女子学园', x: 910, y: 810, icon: '🏛️', color: '#a78bfa', desc: '私立名门大小姐学园；长崎素世与若叶睦就读之地。校风典雅克制，林荫幽深静谧，亦是旧 CRYCHIC 最初的缘起之所与沉重回忆断点。' },
  { id: 'lm_studio', name: '喵梦短视频工作室', x: 1260, y: 250, icon: '📹', color: '#e2789f', desc: '祐天寺喵梦正在剪辑视频的工作间' },
  { id: 'lm_station_stage', name: '电视台艺能演播大楼', x: 1260, y: 770, icon: '🎤', color: '#ff7675', desc: 'sumimi 偶像休息室与通告摄影棚' },
  { id: 'lm_stellar_hall', name: '涩谷商业展演殿堂 Stellar Hall', x: 300, y: 620, icon: '🏛️', color: '#d4af37', desc: 'Ave Mujica 千人级假面商业大舞台与演出据点' },
  { id: 'lm_studio_alta', name: '新宿都市演播中心 Studio Alta', x: 1100, y: 120, icon: '📺', color: '#ff7675', desc: 'sumimi 主流偶像打歌演播厅与商业路演据点' },
  { id: 'lm_rehearsal_generic', name: '都内弹性通用演出与排练空间', x: 500, y: 590, icon: '🎙️', color: '#a29bfe', desc: '都内地下小型Livehouse与排练室通用兜底锚点' },
] as const satisfies readonly Landmark[];

export const EXTENDED_SPOTS = [
  {
    id: 'ext_chitose',
    name: '千登世步道桥',
    role: '灵魂呐喊天桥',
    episodes: '第3话, 第8话, 第12话',
    quote: '「私、人間になりたい」——千登世桥上呐喊的迷途少女。',
    desc: '高松灯在这里捡拾小石子与创口贴，向爱音喊出“想成为人类”的灵魂觉醒之地；亦是祥子撑伞决然离开的裂痕断点。',
    chars: ['高松灯', '千早爱音', '丰川祥子']
  },
  {
    id: 'ext_omokage',
    name: '都电面影之川 (荒川线)',
    role: '神田川落樱电车步道',
    episodes: '第2话, 第4话',
    quote: '沿着神田川河畔散步，落樱与电车声交织的放学归途。',
    desc: '灯与爱音放学后沿着神田川漫步的长谈之地，樱花电车弯道见证了迷途少女们小心翼翼靠近的心灵。',
    chars: ['高松灯', '千早爱音']
  },
  {
    id: 'ext_planetarium',
    name: '柯尼卡满天星象馆',
    role: '初华观星穹顶',
    episodes: '第10话',
    quote: '「在浩瀚的群星面前，人类的烦恼究竟算什么呢？」',
    desc: '初华沉淀自我仰望星空的圣域。第10话中初华在此遇到低落绝望的祥子，两人的对话埋下了 Ave Mujica 复仇与重生的火种。',
    chars: ['三角初华', '丰川祥子']
  },
  {
    id: 'ext_asukayama',
    name: '飞鸟山公园 · 跨线天桥',
    role: '俯瞰人间与电车据点',
    episodes: '第8话, 第11话',
    quote: '初华站在天桥上俯瞰电车穿行，祥子冷峻地注视着命运远方。',
    desc: '跨越铁道俯瞰电车飞驰的弧形天桥，初华与祥子多次秘密交谈、谋划成立新乐队的绝密会合点。',
    chars: ['三角初华', '丰川祥子']
  },
  {
    id: 'ext_noah',
    name: 'Studio NOAH 池袋排练室',
    role: '激烈合练琴房',
    episodes: '第4话, 第6话',
    quote: '立希愤怒摔下鼓槌：「爱音，你到底有没有认真在练？！」',
    desc: '全员租用专业琴房争分夺秒排练的基地，弥漫着乐器线材味、立希的严苛与爱音手指起茧的倔强。',
    chars: ['椎名立希', '千早爱音', '长崎素世']
  },
  {
    id: 'ext_tsukimizaka',
    name: '目白月见坂 · 坡道',
    role: '绝决与断绝长坡',
    episodes: '第3话, 第9话',
    quote: '「祥子，你真的不肯再看我一眼了吗？」',
    desc: '连接月森的幽静坡道。CRYCHIC解散后，爽世无数次在此苦苦等待挽留祥子，却只能目睹对方冰冷决绝的背影。',
    chars: ['长崎素世', '丰川祥子', '若叶睦']
  },
  {
    id: 'ext_akabane',
    name: '赤羽一番街与铁道下',
    role: '祥子生存与打工战场',
    episodes: '第6话, Ave Mujica 序章',
    quote: '「请回吧。这才是我的容身之处。」',
    desc: '祥子家道中落后的底层居所，深夜电话客服兼职与清晨送报维持生计的写照，爽世在此撞破了残酷的现实。',
    chars: ['丰川祥子', '长崎素世']
  },
  {
    id: 'ext_aquarium',
    name: '阳光水族馆 (天空企鹅)',
    role: '爱音自尊治愈之境',
    episodes: '第5话',
    quote: '「是你跟我说只要重新努力就好了…就算迷茫，我也要前进。」',
    desc: '爱音在伦敦挫败后的自尊崩溃时刻，灯带她仰望头顶飞掠的企鹅，两人互诉心声结下不可解断的羁绊。',
    chars: ['高松灯', '千早爱音']
  },
  {
    id: 'ext_mansion',
    name: '港区云端大平层 (爽世豪宅)',
    role: '昔日茶会与情感修罗场',
    episodes: '第8话, 第9话',
    quote: '「如果解散的话，我…连死的心都有了。」',
    desc: '俯瞰东京夜景的云端大平层。CRYCHIC曾经开茶话会吃红茶曲奇、以及后来爱音撞破爽世冷酷面具的心理修罗场。',
    chars: ['长崎素世', '若叶睦', '千早爱音', '丰川祥子']
  },
  {
    id: 'ext_ginza',
    name: '银座地下秘密录音棚 (待收录)',
    role: 'Ave Mujica 首发多轨基地',
    episodes: 'Ave Mujica 筹备期',
    quote: '「这里与外界彻底隔绝，是属于我们假面的隐秘工坊。」',
    desc: '祥子运筹帷幄、海铃与初华秘密录制 Ave Mujica 首张EP重金属音轨的高保真绝密录音室。',
    chars: ['丰川祥子', '八幡海铃']
  }
] as const satisfies readonly ExtendedSpot[];

export const BONDS = [
  { from: 'sakiko', to: 'tomori', label: '昔日白月光 · 创痛心结', color: '#ff7675' },
  { from: 'soyo', to: 'sakiko', label: '沉重执念 · 卑微下跪', color: '#fdcb6e' },
  { from: 'sakiko', to: 'mutsumi', label: '青梅竹马 · 伤痕共谋', color: '#55efc4' },
  { from: 'tomori', to: 'anon', label: '互为拯救 · 迷星伴侣', color: '#74b9ff' },
  { from: 'taki', to: 'tomori', label: '全力守护 · 绝对偏心', color: '#a29bfe' },
  { from: 'anon', to: 'soyo', label: '虚假闺蜜 -> 真正同伴', color: '#fab1a0' },
  { from: 'sakiko', to: 'uika', label: '命运合谋 · 假面誓约', color: '#ffeaa7' },
  { from: 'uika', to: 'mana', label: 'sumimi 现役偶像搭档', color: '#ff7675' },
  { from: 'umiri', to: 'taki', label: '同班同桌 · 互相照应', color: '#81ecec' },
  { from: 'nyamu', to: 'sakiko', label: '流量交易 · 假面同伙', color: '#e84393' }
] as const satisfies readonly Bond[];

export const DISTRICTS = [
  {
    code: 'SECTOR 01 // IKEBUKURO WEST',
    name: '西池袋 · RiNG 排练街区',
    sub: 'MyGO!!!!! 五人合流合练之地',
    pts: [[205, 215], [645, 195], [685, 380], [655, 545], [225, 535], [185, 370]],
    fill: 'rgba(24, 42, 74, 0.44)',
    border: '#5b9bd5',
    textColor: '#8ac8ff'
  },
  {
    code: 'SECTOR 02 // ZOSHIGAYA HILLS',
    name: '杂司谷 · 羽丘学园文教丘陵',
    sub: '灯 / 爱音 / 祥子 求学与天台见证之地',
    pts: [[675, 165], [875, 155], [900, 265], [865, 365], [685, 355], [660, 255]],
    fill: 'rgba(20, 44, 68, 0.44)',
    border: '#38bdf8',
    textColor: '#7dd3fc'
  },
  {
    code: 'SECTOR 03 // YAMANOTE HUB',
    name: '交通枢纽 · 电车转乘站台',
    sub: '祥子与初华分食热包子处',
    pts: [[945, 255], [1205, 245], [1235, 375], [1205, 485], [960, 475], [925, 365]],
    fill: 'rgba(46, 36, 22, 0.44)',
    border: '#d4af37',
    textColor: '#ffe28a'
  },
  {
    code: 'SECTOR 04 // WASEDA TERRACE',
    name: '早稻田 · 花咲川学园坡道',
    sub: '立希 / 海铃 / 初华 / 乐奈 就读之坡上传统名校',
    pts: [[470, 680], [675, 675], [700, 800], [665, 925], [475, 920], [445, 795]],
    fill: 'rgba(52, 26, 44, 0.44)',
    border: '#ff8cb2',
    textColor: '#ffb3cd'
  },
  {
    code: 'SECTOR 05 // SHIROKANEDAI',
    name: '白金台 · 月之森千金名门林荫区',
    sub: '素世与睦就读之私立贵族校舍',
    pts: [[775, 685], [1045, 680], [1075, 810], [1035, 935], [775, 930], [745, 805]],
    fill: 'rgba(36, 24, 60, 0.44)',
    border: '#a78bfa',
    textColor: '#d8b4fe'
  },
  {
    code: 'SECTOR 06 // WAKABA CONSERVATORY',
    name: '密林温室 · 若叶家庭园',
    sub: '若叶睦修剪绿植花草处',
    pts: [[155, 680], [410, 675], [430, 805], [395, 925], [150, 920], [125, 795]],
    fill: 'rgba(20, 42, 32, 0.44)',
    border: '#7fa97e',
    textColor: '#a7f3d0'
  },
  {
    code: 'SECTOR 07 // MINATO & SHIBUYA MEDIA',
    name: '传媒中心 · sumimi & 喵梦工坊',
    sub: '商业偶像舞台与短视频剪辑据点',
    pts: [[1195, 145], [1475, 145], [1500, 500], [1475, 860], [1195, 860], [1175, 500]],
    fill: 'rgba(48, 24, 38, 0.44)',
    border: '#ff7675',
    textColor: '#fda4af'
  }
] as const satisfies readonly District[];

export const BRIDGES = [
  { x: 460, y: 610, label: '千登世桥 · CHITOSE' },
  { x: 740, y: 618, label: '面影桥 · OMOKAGE' },
  { x: 1080, y: 616, label: '神田川栈桥 · KANDA' }
] as const satisfies readonly (Point & { readonly label: string })[];

export const STREET_LIGHTS = [
  { x: 420, y: 280 }, { x: 500, y: 280 }, { x: 580, y: 280 },
  { x: 380, y: 380 }, { x: 600, y: 380 },
  { x: 450, y: 480 }, { x: 530, y: 480 },
  { x: 980, y: 360 }, { x: 1080, y: 320 }, { x: 1180, y: 360 },
  { x: 780, y: 520 }, { x: 860, y: 550 },
  { x: 320, y: 720 }, { x: 380, y: 840 },
  { x: 1200, y: 220 }, { x: 1200, y: 740 }
] as const satisfies readonly Point[];

export const ISO_BUILDINGS = [
  // RiNG Ikebukuro Cluster (Framing outer edges away from title banner)
  { x: 605, y: 270, w: 36, d: 28, h: 72, color: '#5b9bd5' },
  { x: 642, y: 295, w: 28, d: 24, h: 52, color: '#38bdf8' },
  { x: 235, y: 495, w: 38, d: 30, h: 64, color: '#5b9bd5' },
  { x: 280, y: 515, w: 30, d: 24, h: 46, color: '#5b9bd5' },
  // Haneoka Academy Cluster
  { x: 845, y: 295, w: 42, d: 30, h: 62, color: '#38bdf8' },
  { x: 875, y: 325, w: 32, d: 24, h: 48, color: '#38bdf8' },
  // Station Hub Cluster
  { x: 1175, y: 325, w: 42, d: 32, h: 88, color: '#d4af37' },
  { x: 1155, y: 455, w: 36, d: 28, h: 58, color: '#d4af37' },
  // Hanasakigawa Cluster
  { x: 645, y: 885, w: 42, d: 30, h: 56, color: '#ff8cb2' },
  { x: 485, y: 895, w: 36, d: 28, h: 46, color: '#ff8cb2' },
  // Tsukinomori Gothic Spires
  { x: 1015, y: 785, w: 38, d: 30, h: 86, color: '#a78bfa' },
  { x: 995, y: 905, w: 44, d: 32, h: 68, color: '#a78bfa' },
  { x: 795, y: 905, w: 42, d: 30, h: 60, color: '#a78bfa' },
  // Wakaba Greenhouse Conservatory
  { x: 375, y: 885, w: 46, d: 34, h: 50, color: '#7fa97e' },
  { x: 175, y: 895, w: 48, d: 34, h: 42, color: '#7fa97e' },
  // Media Tower Cluster (sumimi & Nyamu)
  { x: 1435, y: 265, w: 42, d: 34, h: 105, color: '#ff7675' },
  { x: 1455, y: 315, w: 34, d: 28, h: 76, color: '#e2789f' },
  { x: 1425, y: 735, w: 46, d: 34, h: 96, color: '#ff7675' },
  { x: 1385, y: 835, w: 38, d: 30, h: 68, color: '#ff7675' }
] as const satisfies readonly (Point & { readonly w: number; readonly d: number; readonly h: number; readonly color: HexColor })[];

export const CONSTELLATION_LINES = [
  [[180, 90], [260, 65], [340, 110], [410, 85]],
  [[620, 55], [710, 95], [790, 60], [860, 105], [710, 95]],
  [[1120, 75], [1210, 45], [1290, 90], [1370, 65]]
] as const satisfies readonly (readonly MapPair[])[];

export const SHOOTING_STARS = [
  { x: 300, y: 80, vx: 9.5, vy: 3.4, len: 95, alpha: 0, cooldown: 25 },
  { x: 1150, y: 50, vx: -9.0, vy: 3.6, len: 105, alpha: 0, cooldown: 110 }
] as const;

export const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'] as const;

export const ROUTINE_PROFILES = {
  // 1. 平日学园授课 (08:30 - 15:30)
  weekday_school: {
    tomori: { ox: 710, oy: 230, room: 'haneoka', loc: '羽丘女子学园 (高一理科教室)', act: '在窗边翻开笔记本，看着走廊外银杏树叶与晨光', quote: '「就算迷茫……哪怕只能收集一片完整的落叶，我也想继续唱下去。」' },
    anon: { ox: 760, oy: 230, room: 'haneoka', loc: '羽丘女子学园 (高一走廊)', act: '课间拉着同班同学热络闲聊，悄悄揉着昨晚被吉他新弦磨红的手指', quote: '「今天的晨光自然光线超棒！午休一定要叫上小灯去天台！」' },
    sakiko: { ox: 710, oy: 280, room: 'haneoka', loc: '羽丘女子学园 (中庭石阶)', act: '避风阶梯处清点课业便签与乐谱小样，神情沉静克制', quote: '「在课堂与兼职的间隙，时间容不得半分浪费。」' },
    umiri: { ox: 575, oy: 742, loc: '花咲川女子学园 (高一B班·立希邻座)', act: '课桌前核对今日涉谷试音与晚间交接的时间表，指尖轻点确认没有重叠', quote: '「两场助演，下午四点与六点十五分，时间精确到分钟。」' },
    nyamu: { ox: 1245, oy: 235, loc: '喵梦短视频工作室 (午休剪辑时段)', act: '趴在工位上补觉养神，闹钟定好下午剪片与直播的时间', quote: '「下课后还得赶回工作室看昨晚视频的完播率与点赞曲线呢……」' },
    soyo: { ox: 880, oy: 780, room: 'tsukinomori', loc: '月之森女子学园 (高一文学部走廊)', act: '端坐于高挑欧式回廊窗侧阅读文库本，神情温婉端庄而带着一丝疏离', quote: '「月之森的走廊一直很安静……安静得让人偶尔会有些恍惚。」' },
    mutsumi: { ox: 930, oy: 830, room: 'tsukinomori', loc: '月之森女子学园 (园艺部温室角)', act: '晨间上课前照料校园角落的微型盆栽，指尖轻触带着朝露的绿叶', quote: '「……植物，在安静地呼吸。」' },
    taki: { ox: 540, oy: 760, loc: '花咲川女子学园 (高一B班教室)', act: '伏在课桌前演算课后练习题，草稿纸边缘密密麻麻标着鼓点切分拍', quote: '「下课之后必须在三点半前赶到RiNG，今天的吧台进料不能耽误。」' },
    rana: { ox: 600, oy: 800, loc: '花咲川女子学园 (初三A组·中庭草坪)', act: '蜷在中庭草坪的树荫长椅上打哈欠，抱着吉他包等待放学铃', quote: '「……困。想吃抹茶面包。」' },
    uika: { ox: 612, oy: 764, loc: '花咲川女子学园 (高一B班·海铃邻座)', act: '课间轻声哼着新曲的段落，指尖在桌沿打着拍子', quote: '「无论在多早的晨曦中，歌声都会传递到注视着它的人心里。」' },
    mana: { ox: 1280, oy: 780, loc: '电视台艺能演播大楼 (化妆更衣间)', act: '元气满满地核对晨间主持台本，为初华准备好温热的蜂蜜水', quote: '「今天的sumimi也是活力满格！初华酱，我们一起加油～！」' }
  },

  // 2. 放学黄昏集结 (15:30 - 18:30) - 经典 17:30 JST 剧情切片
  twilight_ring: {
    tomori: { ox: 440, oy: 410, room: 'ring', loc: 'Livehouse RiNG (地下排练室)', act: '放学后步行抵达RiNG，安静喝着温水温习歌词笔记本，与素世分食热红薯', quote: '「一生……就算只是一生中的今天，我也想把胸口的心跳唱给大家听。」' },
    anon: { ox: 470, oy: 360, room: 'ring', loc: 'Livehouse RiNG (更衣区与调音台)', act: '从包里掏出新买的日产琴弦，一边揉着酸痛的左肩一边准备换弦', quote: '「今天的英语随堂考太折磨啦！不过等会儿排练我可绝不会掉链子！」' },
    soyo: { ox: 510, oy: 420, room: 'ring', loc: 'Livehouse RiNG (休息区沙发)', act: '从地下百货顺路购买了刚出炉的烤红薯分给大家，拿斜口钳帮爱音剪去多余吉他弦头', quote: '「天冷了大家多吃点热乎的。爱音酱，换弦要小心手哦。」' },
    taki: { ox: 430, oy: 370, room: 'ring', loc: 'Livehouse RiNG (架子鼓与吧台)', act: '系着围裙清点吧台咖啡豆，调试底排麦克风线路与反送音箱', quote: '「爱音你弦换快点，乐奈别睡了，五分钟后开始过今天的第一段主歌！」' },
    rana: { ox: 480, oy: 430, room: 'ring', loc: 'Livehouse RiNG (沙发角落)', act: '蜷在沙发上揉眼睛等音箱通电，手边放着空抹茶芭菲玻璃杯', quote: '「……抹茶，吃饱了。吉他，想弹了。」' },
    sakiko: { ox: 1040, oy: 390, loc: '电车转乘站台 (山手线与西武线)', act: '结束羽丘打扫后在站台与初华会面，分食刚出炉的热肉包并核对乐谱小样', quote: '「初华，给。第二版的管弦配器总谱我已经改好了，周末排练务必到位。」' },
    uika: { ox: 1080, oy: 390, loc: '电车转乘站台 (候车处)', act: '结束电台通告乘车前来，将便利店买好的肉包递给祥子，并递上一罐热茶', quote: '「祥酱，不要总是在电车上看谱子……身体才是最重要的。」' },
    mutsumi: { ox: 300, oy: 800, loc: '若叶家温室花园', act: '放学后独自一人在温室中为黄瓜秧苗修剪老叶，给花草细致浇水', quote: '「……黄瓜，长得很好。安静的声音，在发芽。」' },
    umiri: { ox: 820, oy: 560, loc: '环状铁道 (山手线电车车厢内)', act: '结束涩谷商业吉他助演，手提五弦贝斯立在车厢门边，核算晚间交接时间', quote: '「第一场收工。山手线内环四站，距离晚间交接还有十四分钟。」' },
    nyamu: { ox: 1260, oy: 250, loc: '喵梦短视频工作室', act: '在环形补光灯前调试手机画质，规划今晚短视频发布文案', quote: '「今天的打光质感简直无敌！今晚八点发布，播放量绝对要破十万！」' },
    mana: { ox: 1260, oy: 770, loc: 'sumimi 经纪公司休息室', act: '结束电台连轴录制，为初华准备好明日通告的服装与备用润喉糖', quote: '「初华酱路上小心哦！明天上午还有电视台直播，今晚要好好睡个饱觉～！」' }
  },

  // 3. 深夜值班与归宿 (21:00 - 24:00)
  night_quiet: {
    tomori: { ox: 460, oy: 580, loc: '神田川天桥与归家阶梯', act: '排练结束步行返家，在天桥台阶上短暂停步感受深秋夜风', quote: '「风吹过来的时候，感觉心里的声音变得更清晰了。」' },
    anon: { ox: 500, oy: 330, loc: '池袋西口归家步道', act: '背着吉他哼着歌快步走过亮着霓虹灯的商业街，给小灯发晚安信息', quote: '「今天大家都练得很顺！回家敷个面膜早点睡咯～」' },
    soyo: { ox: 880, oy: 780, loc: '高层公寓客餐厅 · 红茶角', act: '洗去一身疲惫，用精致骨瓷杯抿了一口热红茶，望着窗外万家灯火', quote: '「能像这样坐在一起吃个热红薯，其实……就已经很好了呢。」' },
    taki: { ox: 440, oy: 380, room: 'ring', loc: 'Livehouse RiNG (打烊后吧台)', act: '冲洗干净浓缩咖啡机手柄，拔掉所有调音台总电源并反锁侧门', quote: '「今天吧台盘点无误。大家都平安回去了就好。」' },
    rana: { ox: 490, oy: 470, loc: '归途都电荒川线长椅', act: '抱着沉重的琴盒靠在车窗边打着轻微的呼噜，嘴角带着满足的浅笑', quote: '「……呼噜……弦很亮……」' },
    sakiko: { ox: 940, oy: 290, loc: '客服呼叫中心 (夜班工位)', act: '戴着耳麦端坐工位接听热线，趁轮休间隙借着屏幕微光校对第三乐章总谱', quote: '「您好，这里是客服中心……即使身处暗夜，指尖敲下的也是通往未来的符杠。」' },
    uika: { ox: 1250, oy: 760, loc: 'sumimi 艺能寓所卧室', act: '在窗前静静熨烫好明日的演出礼服，合拢日程本关灯备战', quote: '「祥酱，愿今夜的星光能够穿透玻璃，照亮你手里的琴谱。」' },
    mutsumi: { ox: 300, oy: 800, loc: '若叶家主卧外庭院', act: '洗漱完毕坐在窗沿前看着月色下的庭院温室，床头放着静默的吉他', quote: '「……我和Mortis，明天也会继续把声音弹下去。」' },
    umiri: { ox: 790, oy: 540, loc: '涩谷站外地下通道', act: '与最后一位乐队队长利落签收劳务收据，将五弦贝斯平稳背在肩上乘车', quote: '「今日第三十支乐队支援完毕。耗时七小时十二分，收工。」' },
    nyamu: { ox: 1260, oy: 250, loc: '工作室剪辑台', act: '紧盯屏幕时间线完成调色与字幕压制，点击上传并长舒一口气', quote: '「搞定收工！敷一片最贵的熬夜修护面膜，明天起来直接看播放榜！」' },
    mana: { ox: 1270, oy: 770, loc: '寓所起居室', act: '躺在沙发上敷着热眼罩，听着初华录制的声音demo安稳入睡', quote: '「初华酱的声音真的好治愈呀……明天也要元气满满地奔跑！」' }
  },

  // 4. 深夜全员安寝深睡 (23:30 - 06:30) - 彻底回归各自家中卧室！
  late_night_sleep: {
    tomori: { ox: 520, oy: 550, loc: '高松家宅邸 · 二楼卧室', act: '裹在温暖的被窝中安睡，床头亮着柔和微弱的暖黄小夜灯，桌角整齐码放着今天收集的灰白小石头', quote: '「……呼……就算在很黑很黑的夜里……也一直有心跳的声音……」' },
    anon: { ox: 480, oy: 150, loc: '千早家公寓 · 卧室床榻', act: '整个人陷在粉色蓬松羽绒被深处沉睡，床头柜手机插着快充线并开启免打扰夜间模式', quote: '「……呼噜……今天换的吉他新弦……明天一定会发出超棒的声音……」' },
    soyo: { ox: 980, oy: 760, loc: '白金台高层豪华公寓 · 私人主卧', act: '宽幅遮光落地窗帘拉得严严实实，整洁优雅的大床上一片静谧安睡，手边留有空骨瓷茶杯', quote: '「……大家……都能平安睡个好觉……真是太好了……」' },
    taki: { ox: 380, oy: 630, loc: '椎名家住宅 · 卧室床铺', act: '戴着隔音耳塞在单人床上深度沉睡，床头柜散落着修改工整的切分音四连音鼓谱草稿', quote: '「……呼……明天三点半前……进料……绝对不能迟到……」' },
    rana: { ox: 160, oy: 380, loc: '宇川家日式老宅 · 榻榻米被褥', act: '像一只小猫一样把整个人蜷缩在软绵绵的棉被深处酣睡，嘴角带着微微的满足笑意', quote: '「……呼喵……抹茶芭菲……双倍红豆……大满足……」' },
    sakiko: { ox: 820, oy: 440, room: 'mejiro', loc: '目白平民单间公寓 · 简易单人床', act: '总谱笔记本与铅笔端正合拢置于桌角，关掉台灯静静沉睡，让疲惫的指尖得到彻底休整，为周六白天的钢琴家教储备充沛精力', quote: '「……休息吧……双手的指尖需要休息……明天的琴音不能有一丝颤抖……」' },
    mutsumi: { ox: 150, oy: 750, loc: '若叶家大宅 · 主卧二楼卧室', act: '居室熄灯静卧安睡，窗外庭院里整齐排列的温室与花木在微凉的秋夜月光下无声呼吸', quote: '「……安静的根系……在黑夜里……也会慢慢向下伸展……」' },
    umiri: { ox: 640, oy: 610, loc: '八幡家公寓 · 极简卧室', act: '闹钟分秒不差设定为早晨六点三十分，被褥铺得平整端正，双手置于身侧标准平躺深睡', quote: '「……距离晨起六点三十分……尚余五小时十六分……休眠中……」' },
    nyamu: { ox: 1220, oy: 180, loc: '池袋公寓 · 卧房大床', act: '紧绷一整天的自媒体博主终于拔掉电脑电源与补光灯，脸上贴着晚安修护贴，倒在床上呼呼大睡', quote: '「……呼呼……明天醒来……播放量一定要冲上全站热搜……」' },
    uika: { ox: 1140, oy: 680, loc: '都心艺能寓所 · 私密卧房', act: '拉好遮光帘，将明日电视台直播演出的服装熨烫悬挂妥当，彻底关灯进入完全静止的深度睡眠', quote: '「……愿今夜的星辰……能给沉睡的东京带去宁静安详的梦……」' },
    mana: { ox: 1280, oy: 700, loc: 'sumimi 宿舍居室 · 卧室床榻', act: '戴着温热蒸汽眼罩平躺在床上沉睡，耳边循环播放着舒缓的无损白噪音助眠音频', quote: '「……呼……初华酱晚安……明天也要元气满满地跳舞……」' }
  },

  // 5. 周末与法定节假日白天 (10:00 - 18:00) - 祥子生计多元拓展版！
  weekend_live: {
    tomori: { ox: 460, oy: 580, loc: '神田川天桥与水岸步道', act: '沿着清凉河岸漫步，俯身捡拾被水流冲刷平整的灰白鹅卵石与完整银杏叶', quote: '「周末的河岸边，水流的声音很清脆……小石头也安安静静的。」' },
    anon: { ox: 820, oy: 420, loc: '涩谷乐器商圈 · 乐器行', act: '在乐器行试弹新款粉色效果器，认真挑选适合下场演出的吉他背带', quote: '「周末的涉谷果然最热闹啦！今天一定要挑到最称心如意的吉他背带！」' },
    soyo: { ox: 910, oy: 850, loc: '高层公寓起居室 · 茶仓角', act: '周末午后慢条斯理冲泡当季大吉岭红茶，用专用软布细致擦拭五弦贝斯琴体', quote: '「不用去学校的下午，慢条斯理地把琴擦拭干净，心里总会安定一些。」' },
    taki: { ox: 480, oy: 390, room: 'ring', loc: 'Livehouse RiNG (周末午间排演场)', act: '在吧台与调音师一起调试周末地下演出的地排线与反送音箱抗阻', quote: '「周末的排期全满，音箱音量都给我稳住，别在开场前出岔子。」' },
    rana: { ox: 430, oy: 360, loc: '宇宙堂甜品屋 / RiNG休息长椅', act: '大口品尝双倍抹茶芭菲与红豆糯米团，琴盒随意靠在旁边长椅上', quote: '「……抹茶，好吃。下午，还要弹琴。」' },
    sakiko: { ox: 880, oy: 680, loc: '目黑区学龄琴童家教寓所 / 录音配器工坊', act: '指导名门学龄琴童肖邦夜曲与贝多芬奏鸣曲指法；工位边放着初华介绍的商业弦乐总谱，以扎实音乐素养换取体面报酬', quote: '「触键要更加果决沉稳……音乐不会背叛投入的专注。——这是以自己双手的琴音换取自立的尊严。」' },
    uika: { ox: 1260, oy: 770, loc: '电视台艺能演播大楼 (周末特别专场)', act: '录制周末音乐黄金档双人合唱，趁候场间隙在顶楼天台仰望东京云层', quote: '「站在聚光灯下，只要闭上眼睛，就能听见属于我们的那份旋律。」' },
    mana: { ox: 1220, oy: 740, loc: 'sumimi 舞蹈排练厅', act: '与伴舞团队挥汗如雨地排练新单曲主打舞步，大声为初华打气', quote: '「一二三四、二二三四！sumimi 的周末现场绝对要燃炸全场～！」' },
    mutsumi: { ox: 300, oy: 800, loc: '若叶家温室花园', act: '周末全天在温室中为花木浇水、换盆并修剪黄瓜枯叶，神情安宁专注', quote: '「……今天阳光很好，黄瓜的新藤又抽出了两寸。」' },
    umiri: { ox: 1040, oy: 440, loc: '涉谷专业地下排练棚', act: '一天内奔波于三支不同风格的商业地下乐队之间，精准完成贝斯助演', quote: '「第二场曲目结束，十分钟后转场第三个棚，契约如约履行。」' },
    nyamu: { ox: 1260, oy: 250, loc: '喵梦短视频工作室', act: '架设环形补光灯录制美妆测评与穿搭视频，争分夺秒剪辑周末爆款流量片', quote: '「周末黄金流量档期绝不能错过！今天的点赞量一定要冲上新高！」' }
  }
} as const satisfies Readonly<Record<ScenarioKey, Readonly<Record<CharacterId, RoutineEntry>>>>;

/** Coordinate space of the legacy Canvas, in world units (x right, y down). */
export const MAP_COORDINATES = {
  resetCenter: { x: 820, y: 500 },
  initialScale: 0.90,
  resetScale: 0.88,
  pinchZoom: { minScale: 0.35, maxScale: 2.8 },
  wheelZoom: { minScale: 0.4, maxScale: 2.5, inFactor: 1.09, outFactor: 0.91 },
  astrolabeCenter: { x: 760, y: 530 },
  characterHitRadius: 36,
  landmarkHitRadius: 28,
  touchMoveThreshold: 6,
} as const;

export interface MapView extends Point {
  readonly scale: number;
}

export function resetMapView(width: number, height: number): MapView {
  return centerMapView(MAP_COORDINATES.resetCenter, width, height, MAP_COORDINATES.resetScale);
}

export function centerMapView(center: Point, width: number, height: number, scale: number): MapView {
  return {
    x: width / 2 - center.x * scale,
    y: height / 2 - center.y * scale,
    scale,
  };
}

/** The screen point is local to the canvas, in CSS pixels. */
export function screenToMap(point: Point, view: MapView): Point {
  return { x: (point.x - view.x) / view.scale, y: (point.y - view.y) / view.scale };
}

export function zoomMapView(view: MapView, focus: Point, requestedScale: number, input: 'pinch' | 'wheel' = 'pinch'): MapView {
  const { minScale, maxScale } = input === 'wheel' ? MAP_COORDINATES.wheelZoom : MAP_COORDINATES.pinchZoom;
  const scale = Math.max(minScale, Math.min(maxScale, requestedScale));
  const ratio = scale / view.scale;
  return { x: focus.x - (focus.x - view.x) * ratio, y: focus.y - (focus.y - view.y) * ratio, scale };
}

export const KANDA_RIVER = {
  name: '神田川星河水岸',
  curve: [[60, 620], [450, 588], [750, 642], [1640, 608]],
  strokes: [
    { width: 64, color: 'rgba(56, 189, 248, 0.14)' },
    { width: 42, color: '#102038' },
    { width: 18, color: 'rgba(56, 189, 248, 0.38)' },
  ],
  currents: [
    { offsetY: -4, width: 2, color: 'rgba(255, 255, 255, 0.38)', dash: [12, 20], speed: -0.55 },
    { offsetY: 5, width: 1.6, color: 'rgba(212, 175, 55, 0.35)', dash: [6, 24], speed: 0.4 },
  ],
  bridges: BRIDGES,
} as const;

interface TrainCar {
  readonly offset: number;
  readonly length: number;
  readonly width: number;
  readonly cornerRadius: number;
  readonly bodyColor: HexColor;
}

export interface RailRoute {
  readonly stationPoints: readonly [MapPair, MapPair, ...MapPair[]];
  readonly label: string;
  readonly nightLabel: string;
  readonly cycleSeconds: number;
  readonly phaseSeconds: number;
  readonly reverse: boolean;
  readonly tram: boolean;
  readonly track: { readonly width: number; readonly color: string; readonly glow: string; readonly accent: HexColor };
  readonly stripe: HexColor;
  readonly window: HexColor;
  readonly nightWindow: string;
  readonly cars: readonly TrainCar[];
}

// The original draws a platform ring at each vertex and supplies no individual platform names.
export const RAIL_ROUTES = {
  todenArakawa: {
    stationPoints: [[260, 520], [480, 480], [760, 420], [1020, 340]],
    label: '🚋 都電荒川線', nightLabel: '🚋 都電·終電後',
    cycleSeconds: 54, phaseSeconds: 0, reverse: false, tram: true,
    track: { width: 5, color: '#eda583', glow: '#ff8cba42', accent: '#ffd09a' },
    stripe: '#dd809c', window: '#ffe4ac', nightWindow: '#d3a778',
    cars: [{ offset: 0, length: 30, width: 12, cornerRadius: 4, bodyColor: '#402333' }],
  },
  jrYamanote: {
    stationPoints: [[600, 680], [820, 530], [1060, 390], [1200, 200], [980, 155], [680, 167], [425, 270], [365, 455], [410, 635], [600, 680]],
    label: '🚆 JR山手線', nightLabel: '🚆 JR線·終電後',
    cycleSeconds: 44, phaseSeconds: 11, reverse: true, tram: false,
    track: { width: 6.4, color: '#7fdfb0', glow: '#64e8ad42', accent: '#ffe5a4' },
    stripe: '#7fdfb0', window: '#fff0b5', nightWindow: '#afbc94',
    cars: [
      { offset: 0, length: 29, width: 12, cornerRadius: 3, bodyColor: '#173a37' },
      { offset: 0.014, length: 27, width: 12, cornerRadius: 3, bodyColor: '#1e3936' },
    ],
  },
} as const satisfies Record<string, RailRoute>;

export function getTrainProgress(route: RailRoute, elapsedSeconds: number, scenario: ScenarioKey = 'twilight_ring'): number {
  const { cycleSeconds, phaseSeconds, reverse, stationPoints } = route;
  if (scenario === 'late_night_sleep') return reverse ? 0.98 : 0.02;
  const segmentCount = stationPoints.length - 1;
  const segmentPosition = ((elapsedSeconds + phaseSeconds) % cycleSeconds) / cycleSeconds * segmentCount;
  const segment = Math.min(segmentCount - 1, Math.floor(segmentPosition));
  const localT = segmentPosition - segment;
  const norm = (localT - 0.08) / 0.84;
  const eased = localT < 0.08 ? 0
    : localT > 0.92 ? 1
    : 0.30 * norm + 0.70 * (0.5 - 0.5 * Math.cos(Math.PI * norm));
  const progress = (segment + eased) / segmentCount;
  return reverse ? 1 - progress : progress;
}

export interface RailPosition extends Point {
  readonly angle: number;
}

type RailCurve = readonly [MapPair, MapPair, MapPair, MapPair];
const RAIL_LENGTH_SAMPLES = 24;
const railTracks = new WeakMap<RailRoute, ReturnType<typeof buildRailTrack>>();
const railDistance = (a: MapPair, b: MapPair) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const railLerp = (a: MapPair, b: MapPair, t: number): MapPair =>
  [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function sampleRail([start, controlA, controlB, end]: RailCurve, t: number): RailPosition {
  const a = railLerp(start, controlA, t);
  const b = railLerp(controlA, controlB, t);
  const c = railLerp(controlB, end, t);
  const before = railLerp(a, b, t);
  const after = railLerp(b, c, t);
  const [x, y] = railLerp(before, after, t);
  return { x, y, angle: Math.atan2(after[1] - before[1], after[0] - before[0]) };
}

function buildRailTrack({ stationPoints, tram }: RailRoute) {
  const stations = tram ? stationPoints : stationPoints.slice(0, -1);
  // Adjacent Béziers share each station tangent, including the loop seam. Cap handles by the
  // shorter neighboring leg so the curve stays close to the original transit corridor.
  const handles = stations.map(([x, y], i) => {
    const here = stations[i]!;
    const before = stations[i - 1] ?? (tram ? here : stations.at(-1)!);
    const after = stations[i + 1] ?? (tram ? here : stations[0]!);
    const incoming = railDistance(before, here);
    const outgoing = railDistance(here, after);
    const dx = (x - before[0]) / (incoming || 1) + (after[0] - x) / (outgoing || 1);
    const dy = (y - before[1]) / (incoming || 1) + (after[1] - y) / (outgoing || 1);
    const reach = Math.min(incoming || outgoing, outgoing || incoming) / 3 / (Math.hypot(dx, dy) || 1);
    return { in: [x - dx * reach, y - dy * reach] as MapPair, out: [x + dx * reach, y + dy * reach] as MapPair };
  });
  let length = 0;
  const segments = stationPoints.slice(1).map((end, i) => {
    const start = stationPoints[i]!;
    const curve: RailCurve = [start, handles[i]!.out, handles[(i + 1) % stations.length]!.in, end];
    const distances = [0];
    let previous = start;
    for (let step = 1; step <= RAIL_LENGTH_SAMPLES; step++) {
      const { x, y } = sampleRail(curve, step / RAIL_LENGTH_SAMPLES);
      const point: MapPair = [x, y];
      distances.push(distances.at(-1)! + railDistance(previous, point));
      previous = point;
    }
    const offset = length;
    const segmentLength = distances.at(-1)!;
    length += segmentLength;
    return { curve, distances, offset, length: segmentLength };
  });
  return { stations, segments, length };
}

export function getRailTrack(route: RailRoute) {
  let track = railTracks.get(route);
  if (!track) {
    track = buildRailTrack(route);
    railTracks.set(route, track);
  }
  return track;
}

export function getTrainPositions(
  route: RailRoute, elapsedSeconds: number, scenario: ScenarioKey = 'twilight_ring',
): readonly RailPosition[] {
  const { segments, length } = getRailTrack(route);
  const progress = getTrainProgress(route, elapsedSeconds, scenario);
  const station = progress * segments.length;
  const index = Math.min(segments.length - 1, Math.floor(station));
  const lead = segments[index]!;
  // Preserve station dwell timing and measure carriage spacing along the curve.
  const leadDistance = lead.offset + lead.length * (station - index);
  return route.cars.map(({ offset }) => {
    const distance = leadDistance + (route.reverse ? offset : -offset) * length;
    const alongTrack = route.tram ? Math.max(0, Math.min(length, distance)) : (distance + length) % length;
    const segment = segments.find(part => alongTrack <= part.offset + part.length) ?? segments.at(-1)!;
    const local = Math.min(segment.length, Math.max(0, alongTrack - segment.offset));
    const step = Math.max(1, segment.distances.findIndex(distance => distance >= local));
    const lower = segment.distances[step - 1]!;
    const fraction = (local - lower) / (segment.distances[step]! - lower);
    const position = sampleRail(segment.curve, (step - 1 + fraction) / RAIL_LENGTH_SAMPLES);
    return { ...position, angle: position.angle + (route.reverse ? Math.PI : 0) };
  });
}

export const TOKYO_TIME_ZONE = 'Asia/Tokyo';

export const FIXED_HOLIDAYS: readonly (readonly [month: number, day: number])[] = [
  [1, 1], [1, 2], [1, 3],
  [2, 11], [2, 23],
  [3, 20], [3, 21],
  [4, 29], [5, 3], [5, 4], [5, 5],
  [8, 11], [8, 12], [8, 13], [8, 14], [8, 15],
  [9, 21], [9, 22], [9, 23],
  [11, 3], [11, 23],
  [12, 28], [12, 29], [12, 30], [12, 31],
];

export const MONDAY_HOLIDAYS = [
  { month: 1, firstDay: 8, lastDay: 14, label: '成人之日' },
  { month: 7, firstDay: 15, lastDay: 21, label: '海之日' },
  { month: 9, firstDay: 15, lastDay: 21, label: '敬老日' },
  { month: 10, firstDay: 8, lastDay: 14, label: '体育之日' },
] as const;

const tokyoDate = new Intl.DateTimeFormat('en-US', {
  timeZone: TOKYO_TIME_ZONE, year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short',
});
const tokyoHour = new Intl.DateTimeFormat('en-US', {
  timeZone: TOKYO_TIME_ZONE, hour: 'numeric', hour12: false,
});
const tokyoClock = new Intl.DateTimeFormat('zh-CN', {
  timeZone: TOKYO_TIME_ZONE, weekday: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
});

/** Holiday convention used by the sandbox, including seasonal breaks. */
export function isJapaneseHoliday(date: Date): boolean {
  const parts = tokyoDate.formatToParts(date);
  const month = Number(parts.find(part => part.type === 'month')?.value);
  const day = Number(parts.find(part => part.type === 'day')?.value);
  const weekday = parts.find(part => part.type === 'weekday')?.value;
  return FIXED_HOLIDAYS.some(([m, d]) => m === month && d === day)
    || (weekday === 'Mon' && MONDAY_HOLIDAYS.some(holiday =>
      holiday.month === month && day >= holiday.firstDay && day <= holiday.lastDay));
}

export interface SchedulePeriod {
  readonly from: number;
  readonly until: number;
  readonly scenario: ScenarioKey;
  readonly label: string;
}

const weekdayPeriods = [
  { from: 0, until: 7, scenario: 'late_night_sleep', label: '深夜静谧 · 全员卧室深睡安息' },
  { from: 7, until: 9, scenario: 'weekday_school', label: '晨间通勤 · 电车通学' },
  { from: 9, until: 15, scenario: 'weekday_school', label: '平日学园 · 课业授课中' },
  { from: 15, until: 19, scenario: 'twilight_ring', label: '放学黄昏 · RiNG排练换弦集结' },
  { from: 19, until: 23, scenario: 'night_quiet', label: '晚间时段 · 合练收尾与末班电车' },
  { from: 23, until: 24, scenario: 'late_night_sleep', label: '深夜熄灯 · 陆续就寝' },
] as const satisfies readonly SchedulePeriod[];

const weekendPeriods = [
  { from: 0, until: 7, scenario: 'late_night_sleep', label: '周末深夜 · 全员寝室深睡安歇' },
  { from: 7, until: 18, scenario: 'weekend_live', label: '周末假期 · 外出漫游与祥子家教配器' },
  { from: 18, until: 23, scenario: 'night_quiet', label: '周末夜晚 · 排练集结与归家' },
  { from: 23, until: 24, scenario: 'late_night_sleep', label: '周末深夜 · 准备就寝' },
] as const satisfies readonly SchedulePeriod[];

export const SCHEDULES: Readonly<Record<DayType, readonly SchedulePeriod[]>> = {
  weekday: weekdayPeriods,
  weekend: weekendPeriods,
  holiday: weekendPeriods,
};

export const CLOCK_PREVIEWS = {
  weekday_school: { minuteOfDay: 630, displayText: '平日 10:30 JST (学园授课与晨间工作)', label: '清晨校园' },
  twilight_ring: { minuteOfDay: 1050, displayText: '放学 17:30 JST (黄昏集结·RiNG换弦)', label: '黄昏 RiNG' },
  night_quiet: { minuteOfDay: 1320, displayText: '深夜 22:00 JST (静谧归宿·夜班客服)', label: '深夜静谧' },
  late_night_sleep: { minuteOfDay: 120, displayText: '凌晨 02:00 JST (全员卧室安寝休眠)', label: '凌晨安睡' },
  weekend_live: { minuteOfDay: 840, displayText: '周末 14:00 JST (假期休闲·祥子家教配器)', label: '周末演出' },
} as const satisfies Record<ScenarioKey, { minuteOfDay: number; displayText: string; label: string }>;

export const CLOCK_PREVIEW_CYCLE = ['realtime', 'weekday_school', 'twilight_ring', 'weekend_live'] as const;

export function getSchedulePeriod(dayType: DayType, hour: number): SchedulePeriod {
  const period = SCHEDULES[dayType].find(({ from, until }) => from <= hour && hour < until);
  if (!period) throw new RangeError('Tokyo clock hour must be in [0, 24).');
  return period;
}

export function getSandboxClock(date: Date, mode: ClockMode = 'realtime') {
  const day = tokyoDate.formatToParts(date).find(part => part.type === 'weekday')?.value;
  const dayType: DayType = isJapaneseHoliday(date) ? 'holiday' : day === 'Sat' || day === 'Sun' ? 'weekend' : 'weekday';
  if (mode !== 'realtime') {
    return { dayType, scenario: mode, displayText: CLOCK_PREVIEWS[mode].displayText };
  }
  const rawHour = Number.parseInt(tokyoHour.format(date), 10);
  // Some Intl versions format midnight as 24. That takes the legacy final branch.
  const { scenario, label } = getSchedulePeriod(dayType, rawHour === 24 ? 23 : rawHour);
  return { dayType, scenario, displayText: tokyoClock.format(date) + ' JST (' + label + ')' };
}

/** Fresh positions and text after the legacy five-pass cluster separation. */
export function getRoutineAnchors(scenario: ScenarioKey): Readonly<Record<CharacterId, RoutineEntry>> {
  const profile = ROUTINE_PROFILES[scenario];
  const anchors = CHARACTER_ROSTER.map<{ id: CharacterId; ox: number; oy: number }>(({ id }) => {
    const { ox, oy } = profile[id];
    return { id, ox, oy };
  });
  const minX = 98;
  const minY = 68;
  for (let pass = 0; pass < 5; pass++) {
    for (const [i, a] of anchors.entries()) {
      for (let j = i + 1; j < anchors.length; j++) {
        const b = anchors[j]!;
        const dx = b.ox - a.ox;
        const dy = b.oy - a.oy;
        if (Math.abs(dx) < minX && Math.abs(dy) < minY) {
          const pushX = (minX - Math.abs(dx)) * 0.32 * (dx >= 0 ? 1 : -1);
          const pushY = (minY - Math.abs(dy)) * 0.32 * (dy >= 0 ? 1 : -1);
          a.ox = Math.round(a.ox - pushX);
          a.oy = Math.round(a.oy - pushY);
          b.ox = Math.round(b.ox + pushX);
          b.oy = Math.round(b.oy + pushY);
        }
      }
    }
  }
  return Object.fromEntries(anchors.map(({ id, ox, oy }) => [id, { ...profile[id], ox, oy }])) as Record<CharacterId, RoutineEntry>;
}

export interface RoutineTransition {
  readonly previousScenario: ScenarioKey;
  readonly frame: number;
  readonly draggedId?: CharacterId;
}

/** Apply a profile without storing state or touching the caller's character objects. */
export function applySandboxRoutine(
  characters: readonly SandboxCharacter[], scenario: ScenarioKey, transition: RoutineTransition,
): readonly SandboxCharacter[] {
  const anchors = getRoutineAnchors(scenario);
  const reset = transition.previousScenario !== scenario || transition.frame < 2;
  return characters.map(character => {
    const { ox, oy, loc, act, quote } = anchors[character.id];
    const position = reset && transition.draggedId !== character.id ? { x: ox, y: oy, vx: 0, vy: 0 } : {};
    return { ...character, ...position, ox, oy, currentLocation: loc, currentAction: act, quote: quote || character.quote };
  });
}

type PositionState = Pick<SandboxCharacter, 'x' | 'y' | 'ox' | 'oy' | 'vx' | 'vy'>;

export const SNAP_PHYSICS = { springTension: 0.085, damping: 0.78, positionEpsilon: 0.1, velocityEpsilon: 0.05 } as const;

export function stepSnapBack(state: PositionState): PositionState {
  const { x, y, ox, oy } = state;
  const dx = ox - x;
  const dy = oy - y;
  const { springTension, damping, positionEpsilon, velocityEpsilon } = SNAP_PHYSICS;
  const vx = (state.vx + dx * springTension) * damping;
  const vy = (state.vy + dy * springTension) * damping;
  if (Math.abs(dx) < positionEpsilon && Math.abs(dy) < positionEpsilon &&
      Math.abs(vx) < velocityEpsilon && Math.abs(vy) < velocityEpsilon) {
    return { x: ox, y: oy, ox, oy, vx: 0, vy: 0 };
  }
  return { x: x + vx, y: y + vy, ox, oy, vx, vy };
}

export const BAND_FILTERS = {
  mygo: 'MyGO!!!!!', mujica: 'Ave Mujica', sumimi: 'sumimi',
} as const satisfies Record<string, Band>;

export type MapFilter = keyof typeof BAND_FILTERS | 'all' | 'other_spots';

export function matchesSandboxSearch(
  character: Pick<SandboxCharacter, 'band' | 'name' | 'currentLocation' | 'role'>,
  filter: MapFilter,
  query: string,
): boolean {
  if (filter !== 'all' && filter !== 'other_spots' && character.band !== BAND_FILTERS[filter]) return false;
  const needle = query.trim().toLowerCase();
  return [character.name, character.currentLocation, character.role].some(value => value.toLowerCase().includes(needle));
}

export function isSleeping(action: string, scenario: ScenarioKey, mode: ClockMode = 'realtime'): boolean {
  return mode === 'late_night_sleep' || scenario === 'late_night_sleep' || action.includes('睡') || action.includes('休眠');
}

export function getCharacterMapLabel(
  character: Pick<SandboxCharacter, 'name' | 'role' | 'currentLocation' | 'currentAction'>,
  scenario: ScenarioKey,
  mode: ClockMode = 'realtime',
): string {
  if (isSleeping(character.currentAction, scenario, mode)) {
    const home = character.currentLocation.split('·', 1)[0]!.replace('（', '').replace('）', '').replace('住宅', '宅').trim();
    return `🏠 ${character.name} · ${home}`;
  }
  return `${character.name} · ${character.role.split('/', 1)[0]!.trim()}`;
}

export function getLandmarkResidents<T extends Pick<SandboxCharacter, 'school' | 'currentLocation'>>(
  landmark: Pick<Landmark, 'name'>,
  characters: readonly T[],
): readonly T[] {
  const firstWord = landmark.name.split(' ', 1)[0]!;
  const schoolKey = landmark.name.includes('学园') ? landmark.name.replace('女子学园', '').replace('学园', '') : '';
  return characters.filter(character => character.currentLocation.includes(firstWord)
    || (schoolKey !== '' && character.school.includes(schoolKey)));
}

export function getCharacterBonds(id: CharacterId): readonly Bond[] {
  return BONDS.filter(bond => bond.from === id || bond.to === id);
}

export const MUSIC_LANDMARK_IDS = [
  'lm_ring', 'lm_stellar_hall', 'lm_studio_alta', 'lm_station_stage', 'lm_rehearsal_generic',
] as const satisfies readonly (typeof KEY_LANDMARKS[number]['id'])[];

export const OFF_MAP = {
  keywords: /都外|关西|大阪|静冈|镰仓|巡回|外地|新大阪/,
  initialCheckMs: 500,
  refreshMs: 30_000,
  label: '都外·远征中',
  title: '✈️ 都外漫游与远征动态',
  emptyLabel: '当前全员均在东京主城区活动',
} as const;

export function isOffMap(location: string, action: string): boolean {
  return OFF_MAP.keywords.test(location) || OFF_MAP.keywords.test(action);
}

export const SAKIKO_AUDIO = {
  path: 'audio/yidong_vocals.wav',
  locationStorageKey: 'bangdream_sakiko_last_known_location',
  debounceMs: 1600,
  initialCheckMs: 800,
  feedbackTitle: '🔊 「さき、移動」',
  triggerLabels: { location_change: '祥子时空位移', test: '语音测试', drag: '手动拖拽祥子', manual_drag: '手动拖拽祥子' },
  fallback: { notesHz: [659.25, 987.77], wave: 'sine', noteSpacingSeconds: 0.12,
    initialGain: 0.2, endGain: 0.001, decaySeconds: 0.55, noteLengthSeconds: 0.6 },
} as const;

export const SANDBOX_DEFAULTS = {
  clockMode: 'realtime',
  clockRefreshMs: 1000,
  activeScenario: 'twilight_ring',
  filter: 'all',
  showBonds: true,
  showTerrain: true,
  snapBackEnabled: true,
  sakikoAudioEnabled: true,
} as const;

export const WEATHER_PRESETS = {
  stars: { icon: '✨', temperature: '17°C', label: '澄澈星原' },
  rain: { icon: '🌧️', temperature: '16°C', label: '神田川微雨' },
  clear: { icon: '☀️', temperature: '21°C', label: '初秋晴朗' },
  cloudy: { icon: '☁️', temperature: '18°C', label: '暮色浮云' },
} as const;

export type WeatherType = keyof typeof WEATHER_PRESETS;

export interface SandboxWeather {
  readonly type: WeatherType;
  readonly icon: string;
  readonly temperature: string;
  readonly label: string;
}

export const TOKYO_WEATHER = {
  latitude: 35.73,
  longitude: 139.71,
  endpoint: 'https://api.open-meteo.com/v1/forecast?latitude=35.73&longitude=139.71&current_weather=true',
  rainCodes: [51, 53, 55, 61, 63, 65, 80, 81, 82] as readonly number[],
  cloudyCodes: [1, 2, 3] as readonly number[],
  fallbackNightStartHour: 18,
  fallbackNightEndHour: 6,
  initialPreset: 'stars',
} as const;

export interface LiveWeatherReading {
  readonly temperature: number;
  readonly weathercode: number;
  readonly is_day: number;
}

export function interpretLiveWeather(reading: LiveWeatherReading): SandboxWeather {
  const codes = TOKYO_WEATHER;
  const type = codes.rainCodes.includes(reading.weathercode) ? 'rain'
    : codes.cloudyCodes.includes(reading.weathercode) ? 'cloudy'
    : reading.is_day === 1 ? 'clear' : 'stars';
  const labels = { rain: '神田川微雨', cloudy: '池袋暮云', clear: '秋阳晴朗', stars: '澄澈星原' } as const;
  return { type, icon: WEATHER_PRESETS[type].icon, temperature: Math.round(reading.temperature) + '°C', label: labels[type] };
}

/** The legacy weather fallback uses the browser's local civil hour. */
export function getWeatherFallback(localHour: number): SandboxWeather {
  const { fallbackNightStartHour, fallbackNightEndHour } = TOKYO_WEATHER;
  if (localHour >= fallbackNightStartHour || localHour < fallbackNightEndHour) {
    return { type: 'stars', ...WEATHER_PRESETS.stars };
  }
  return { type: 'clear', icon: WEATHER_PRESETS.clear.icon, temperature: '22°C', label: '初秋暖阳' };
}

export const ATMOSPHERE = {
  sky: {
    day: [[0, '#0a1124'], [0.45, '#132242'], [0.8, '#1e2f52'], [1, '#12192e']],
    twilight: [[0, '#0b091a'], [0.38, '#19132c'], [0.72, '#2a1830'], [1, '#110d1e']],
    night: [[0, '#04060e'], [0.4, '#090d1e'], [0.78, '#11152c'], [1, '#070914']],
  },
  skyByScenario: {
    weekday_school: 'day', weekend_live: 'day', twilight_ring: 'twilight', night_quiet: 'night', late_night_sleep: 'night',
  },
  astrolabeRings: [
    { radius: 165, color: 'rgba(91, 155, 213, 0.14)', dash: [4, 8], width: 1.2 },
    { radius: 295, color: 'rgba(212, 175, 55, 0.16)', dash: [], width: 1.5 },
    { radius: 430, color: 'rgba(91, 155, 213, 0.13)', dash: [10, 6, 2, 6], width: 1.2 },
    { radius: 560, color: 'rgba(212, 175, 55, 0.18)', dash: [], width: 1.8 },
    { radius: 690, color: 'rgba(167, 139, 250, 0.10)', dash: [8, 14], width: 1.2 },
  ],
  layersByWeather: { rain: ['rainDrops', 'riverRipples'], stars: ['starPoints', 'shootingStars'], clear: ['sunLeaves'], cloudy: [] },
  particleCounts: { rainDrops: 100, riverRipples: 24, starPoints: 110, ambientMotes: 52, sunLeaves: 30 },
} as const;

/** Particle state is owned by each renderer. Supplying a random source makes previews reproducible. */
export function createSandboxParticles(random: () => number = Math.random) {
  const count = ATMOSPHERE.particleCounts;
  const rainDrops = Array.from({ length: count.rainDrops }, () => ({
    x: random() * 2000 - 200,
    y: random() * 1200,
    len: 15 + random() * 12,
    speed: 15 + random() * 8,
    alpha: 0.28 + random() * 0.35,
  }));
  const riverRipples = Array.from({ length: count.riverRipples }, () => ({
    x: 180 + random() * 1350,
    y: 600 + random() * 35,
    r: random() * 12,
    maxR: 10 + random() * 14,
    alpha: random(),
  }));
  const starPoints = Array.from({ length: count.starPoints }, () => ({
    x: random() * 1950 - 100,
    y: random() * 950 - 80,
    baseR: 0.7 + random() * 2.0,
    phase: random() * Math.PI * 2,
    speed: 0.02 + random() * 0.04,
    isGold: random() > 0.55,
  }));
  const shootingStars = SHOOTING_STARS.map<Record<keyof typeof SHOOTING_STARS[number], number>>(star => ({ ...star }));
  const moteColors = ['#ffd166', '#74b9ff', '#c4b5fd'] as const;
  const ambientMotes = Array.from({ length: count.ambientMotes }, (_, i) => ({
    x: 120 + random() * 1420,
    y: 120 + random() * 840,
    r: 1.1 + random() * 2.0,
    vx: (random() - 0.5) * 0.3,
    vy: -0.18 - random() * 0.28,
    phase: random() * Math.PI * 2,
    color: moteColors[i % moteColors.length]!,
  }));
  const sunLeaves = Array.from({ length: count.sunLeaves }, () => ({
    x: random() * 1700,
    y: random() * 1000,
    size: 3.5 + random() * 3,
    vx: 0.4 + random() * 0.5,
    vy: 0.5 + random() * 0.6,
    rot: random() * Math.PI * 2,
    vRot: (random() - 0.5) * 0.04,
  }));
  return { rainDrops, riverRipples, starPoints, shootingStars, ambientMotes, sunLeaves };
}

export type SandboxParticles = ReturnType<typeof createSandboxParticles>;

/** Advance the weather's world-space particles by one legacy animation frame. */
export function stepWeatherParticles(
  particles: SandboxParticles, weather: WeatherType, frame: number, random: () => number = Math.random,
): void {
  if (weather === 'rain') {
    for (const drop of particles.rainDrops) {
      drop.x += 1.8;
      drop.y += drop.speed;
      if (drop.y > 1100) {
        drop.y = -20;
        drop.x = random() * 1900 - 100;
      }
    }
    for (const ripple of particles.riverRipples) {
      ripple.r += 0.35;
      ripple.alpha -= 0.02;
      if (ripple.alpha <= 0) {
        ripple.r = 1;
        ripple.maxR = 8 + random() * 12;
        ripple.alpha = 0.5 + random() * 0.4;
        ripple.x = 150 + random() * 1400;
        ripple.y = 595 + random() * 40;
      }
    }
  } else if (weather === 'stars') {
    for (const star of particles.shootingStars) {
      if (star.cooldown > 0) {
        star.cooldown--;
        if (star.cooldown === 0) {
          star.x = 200 + random() * 1200;
          star.y = 20 + random() * 220;
          star.vx = (random() > 0.5 ? 1 : -1) * (8.5 + random() * 4);
          star.vy = 2.6 + random() * 2.5;
          star.alpha = 0.95;
        }
      } else {
        star.x += star.vx;
        star.y += star.vy;
        star.alpha -= 0.018;
        if (star.alpha <= 0) star.cooldown = 110 + Math.floor(random() * 150);
      }
    }
  } else if (weather === 'clear') {
    for (const leaf of particles.sunLeaves) {
      leaf.x += leaf.vx + Math.sin(frame * 0.03 + leaf.y * 0.01) * 0.3;
      leaf.y += leaf.vy;
      leaf.rot += leaf.vRot;
      if (leaf.y > 1020) {
        leaf.y = -10;
        leaf.x = random() * 1650;
      }
      if (leaf.x > 1680) leaf.x = 0;
    }
  }
}
