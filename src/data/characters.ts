import {
  CHARACTER_ART,
  CHARACTER_CHIBIS,
  CHARACTER_REFERENCES,
  type AvailableAsset,
  type CharacterArt,
  type CharacterId,
  type CharacterReferenceArt,
  type PlannedAsset,
} from './assetsManifest';

export type { CharacterId } from './assetsManifest';

export type Band = 'MyGO!!!!!' | 'Ave Mujica' | 'sumimi';
export type Instrument = 'vocals' | 'guitar' | 'bass' | 'drums' | 'keyboards';
export type Costume = 'uniform' | 'stage';
export type HexColor = `#${string}`;

export interface SandboxCharacter {
  readonly id: CharacterId;
  readonly name: string;
  readonly romaji: string;
  readonly band: Band;
  readonly role: string;
  readonly color: HexColor;
  readonly school: string;
  readonly currentLocation: string;
  readonly currentAction: string;
  readonly x: number;
  readonly y: number;
  readonly ox: number;
  readonly oy: number;
  readonly vx: number;
  readonly vy: number;
  readonly desc: string;
  readonly quote: string;
  readonly currentForm: Costume;
}

export interface Character {
  readonly id: CharacterId;
  readonly nameZh: string;
  readonly nameEn: string;
  readonly stageName: string | null;
  readonly band: Band;
  readonly bands: readonly Band[];
  readonly instrument: readonly Instrument[];
  readonly role: string;
  readonly atlasRole: string;
  readonly colors: { readonly accent: HexColor; readonly secondary: HexColor };
  readonly aliases: readonly string[];
  readonly wikiSlug: string;
  readonly assets: CharacterArt & {
    readonly chibi: AvailableAsset | PlannedAsset;
    readonly references: CharacterReferenceArt;
  };
  readonly sandbox: SandboxCharacter;
}

// Keep the legacy roster order for placement, overlap resolution, and roster parity.
export const CHARACTERS = {
  tomori: {
    id: "tomori", nameZh: "高松灯", nameEn: "Tomori Takamatsu", stageName: null,
    band: "MyGO!!!!!", bands: ["MyGO!!!!!"], instrument: ["vocals"],
    role: "Vo. / 词作",
    atlasRole: "纤细敏锐的主唱，收集创口贴与石头的歌者。",
    colors: { accent: "#83a9cf", secondary: "#b8d4ee" },
    aliases: ["高松灯", "高松灯长期记忆"],
    wikiSlug: "04-成员记忆档案/高松灯_长期记忆档案",
    assets: { ...CHARACTER_ART.tomori, chibi: CHARACTER_CHIBIS.tomori, references: CHARACTER_REFERENCES.tomori },
    sandbox: {
      id: 'tomori',
      name: '高松灯',
      romaji: 'Tomori Takamatsu',
      band: 'MyGO!!!!!',
      role: 'Vo. / 词作',
      color: '#7ba1c7',
      school: '羽丘女子学园',
      currentLocation: 'Livehouse RiNG 地下休息室',
      currentAction: '在休息室看歌词本，分吃素世带的热红薯，等待排练通电',
      x: 480, y: 360, ox: 480, oy: 360, vx: 0, vy: 0,
      desc: 'MyGO!!!!! 主唱，心思纤细而真挚，手握整理好的手写诗集与歌词本，坚信“就算迷茫也要迷茫着前进”。',
      quote: '「只要我还握着麦克风，就绝不会放开大家的手。」',
      currentForm: 'uniform'
    },
  },
  anon: {
    id: "anon", nameZh: "千早爱音", nameEn: "Anon Chihaya", stageName: null,
    band: "MyGO!!!!!", bands: ["MyGO!!!!!"], instrument: ["guitar"],
    role: "Gt. / 企划",
    atlasRole: "吉他手与元气枢纽，维系迷子们并肩前行的核心。",
    colors: { accent: "#eb8aa7", secondary: "#f7b7ca" },
    aliases: ["千早爱音", "千早爱音长期记忆", "Anon Tokyo"],
    wikiSlug: "04-成员记忆档案/千早爱音_长期记忆档案",
    assets: { ...CHARACTER_ART.anon, chibi: CHARACTER_CHIBIS.anon, references: CHARACTER_REFERENCES.anon },
    sandbox: {
      id: 'anon',
      name: '千早爱音',
      romaji: 'Anon Chihaya',
      band: 'MyGO!!!!!',
      role: 'Gt. / 企划',
      color: '#f38181',
      school: '羽丘女子学园',
      currentLocation: 'Livehouse RiNG 地下休息室沙发',
      currentAction: '刚跟素世借斜口钳换完高音弦，揉着酸痛左肩吃热红薯闲聊',
      x: 400, y: 440, ox: 400, oy: 440, vx: 0, vy: 0,
      desc: '第七节英语测验阅读量太大，一路背着沉重琴盒走来略显疲惫，但换好新弦后精神焕发。',
      quote: '「爱音酱我啊，想要和大家一起闪闪发光一辈子！」',
      currentForm: 'uniform'
    },
  },
  soyo: {
    id: "soyo", nameZh: "长崎素世", nameEn: "Soyo Nagasaki", stageName: null,
    band: "MyGO!!!!!", bands: ["MyGO!!!!!"], instrument: ["bass"],
    role: "Ba. / 贝斯手",
    atlasRole: "体面优雅的贝斯手，内心深沉重力与深厚关怀的承载者。",
    colors: { accent: "#d9b578", secondary: "#eed6a8" },
    aliases: ["长崎素世", "长崎素世长期记忆", "长崎爽世"],
    wikiSlug: "04-成员记忆档案/长崎素世_长期记忆档案",
    assets: { ...CHARACTER_ART.soyo, chibi: CHARACTER_CHIBIS.soyo, references: CHARACTER_REFERENCES.soyo },
    sandbox: {
      id: 'soyo',
      name: '长崎爽世',
      romaji: 'Soyo Nagasaki',
      band: 'MyGO!!!!!',
      role: 'Ba. / 贝斯手',
      color: '#fce38a',
      school: '月森女子学园',
      currentLocation: 'Livehouse RiNG 地下休息室',
      currentAction: '顺路从池袋站买来刚出炉的烤红薯分给大家，帮爱音收纳剪断的碎弦',
      x: 400, y: 310, ox: 400, oy: 310, vx: 0, vy: 0,
      desc: '月森放学后赶来，带来的温热红薯驱散了深秋傍晚的寒意，享受着排练前毫无心机的舒适交谈。',
      quote: '「为什么你要演奏春日影？！……但现在，你们是我的归宿。」',
      currentForm: 'uniform'
    },
  },
  taki: {
    id: "taki", nameZh: "椎名立希", nameEn: "Taki Shiina", stageName: null,
    band: "MyGO!!!!!", bands: ["MyGO!!!!!"], instrument: ["drums"],
    role: "Dr. / 编曲",
    atlasRole: "[[Livehouse RiNG]] 吧台鼓手与编曲者，外表冷硬嘴毒、内心温柔守护。",
    colors: { accent: "#8370ba", secondary: "#b4a5e0" },
    aliases: ["椎名立希", "椎名立希长期记忆"],
    wikiSlug: "04-成员记忆档案/椎名立希_长期记忆档案",
    assets: { ...CHARACTER_ART.taki, chibi: CHARACTER_CHIBIS.taki, references: CHARACTER_REFERENCES.taki },
    sandbox: {
      id: 'taki',
      name: '椎名立希',
      romaji: 'Taki Shiina',
      band: 'MyGO!!!!!',
      role: 'Dr. / 编曲',
      color: '#957DAD',
      school: '花咲川女子学园',
      currentLocation: 'Livehouse RiNG 舞台侧翼调音台',
      currentAction: '系着打工围裙，正在台侧跟调音师核对箱头插线与地排拾音麦克风',
      x: 560, y: 430, ox: 560, oy: 430, vx: 0, vy: 0,
      desc: 'RiNG兼职打工中，一边确认舞台设备，一边看着休息室沙发上同伴们围坐吃红薯的身影，内心踏实。',
      quote: '「灯，只要你想唱，我的鼓点随时都在。」',
      currentForm: 'uniform'
    },
  },
  rana: {
    id: "rana", nameZh: "要乐奈", nameEn: "Rana Kaname", stageName: null,
    band: "MyGO!!!!!", bands: ["MyGO!!!!!"], instrument: ["guitar"],
    role: "Gt. / 野猫",
    atlasRole: "野猫般的吉他天才，追求极致弹琴与抹茶芭菲的自由灵魂。",
    colors: { accent: "#79b970", secondary: "#a9d9a2" },
    aliases: ["要乐奈", "要乐奈长期记忆", "Ra-na Kaname"],
    wikiSlug: "04-成员记忆档案/要乐奈_长期记忆档案",
    assets: { ...CHARACTER_ART.rana, chibi: CHARACTER_CHIBIS.rana, references: CHARACTER_REFERENCES.rana },
    sandbox: {
      id: 'rana',
      name: '要乐奈',
      romaji: 'Ra-na Kaname',
      band: 'MyGO!!!!!',
      role: 'Gt. / 野猫',
      color: '#a8d8ea',
      school: '花咲川女子学园',
      currentLocation: 'Livehouse RiNG 休息区长沙发',
      currentAction: '蜷在旧沙发角落里抱着吉他盒揉眼睛犯困，分了一大块红薯在小口咬着',
      x: 560, y: 300, ox: 560, oy: 300, vx: 0, vy: 0,
      desc: '放学后最早溜进RiNG的野猫，只为了好吃的食物和好听的琴声停留。',
      quote: '「有趣的女人们，今天也弹琴。」',
      currentForm: 'uniform'
    },
  },
  sakiko: {
    id: "sakiko", nameZh: "丰川祥子", nameEn: "Sakiko Togawa", stageName: "Oblivionis",
    band: "Ave Mujica", bands: ["Ave Mujica"], instrument: ["keyboards"],
    role: "Key. / 假面领袖",
    atlasRole: "键盘手与灵魂领袖，坚韧直面现实重压的孤傲贵族。",
    colors: { accent: "#7ba7d7", secondary: "#d6b267" },
    aliases: ["丰川祥子", "丰川祥子长期记忆", "Togawa Sakiko", "Oblivionis"],
    wikiSlug: "04-成员记忆档案/丰川祥子_长期记忆档案",
    assets: { ...CHARACTER_ART.sakiko, chibi: CHARACTER_CHIBIS.sakiko, references: CHARACTER_REFERENCES.sakiko },
    sandbox: {
      id: 'sakiko',
      name: '丰川祥子',
      romaji: 'Oblivionis / Togawa Sakiko',
      band: 'Ave Mujica',
      role: 'Key. / 假面领袖',
      color: '#653e9b',
      school: '羽丘女子学园',
      currentLocation: '客服呼叫中心 (夜班工位)',
      currentAction: '结束站台会面乘车抵达客服中心，戴上耳麦就座夜班工位；手边放着初华分的热茶，身旁整齐叠放着Ave Mujica周末第二版总谱',
      x: 920, y: 260, ox: 920, oy: 260, vx: 0, vy: 0,
      desc: '夜班电话客服的键盘敲击声在耳畔响起。将生活的重荷转化为前行的坚韧，神色从容而专注。',
      quote: '「您好，这里是客服中心，请问有什么可以为您服务？」——为了乐队，也为了活下去。',
      currentForm: 'uniform'
    },
  },
  uika: {
    id: "uika", nameZh: "三角初华", nameEn: "Uika Misumi", stageName: "Doloris",
    band: "Ave Mujica", bands: ["Ave Mujica", "sumimi"], instrument: ["guitar", "vocals"],
    role: "Gt.&Vo. / 假面主唱",
    atlasRole: "[[sumimi]] 主唱兼吉他手，与祥子立下终生誓约的纯美歌姬。",
    colors: { accent: "#d8b25c", secondary: "#f4d58d" },
    aliases: ["三角初华", "三角初华长期记忆", "Misumi Uika", "Misumi Hatsune", "Doloris"],
    wikiSlug: "04-成员记忆档案/三角初华_长期记忆档案",
    assets: { ...CHARACTER_ART.uika, chibi: CHARACTER_CHIBIS.uika, references: CHARACTER_REFERENCES.uika },
    sandbox: {
      id: 'uika',
      name: '三角初华',
      romaji: 'Doloris / Misumi Uika',
      band: 'Ave Mujica',
      role: 'Gt.&Vo. / 假面主唱',
      color: '#f9d56e',
      school: '花咲川女子学园',
      currentLocation: '电车转乘站台 (自动贩卖机旁)',
      currentAction: '声乐课提前半小时结束，在站台便利店买到热肉包分给祥子，对齐周末安排',
      x: 1120, y: 360, ox: 1120, oy: 360, vx: 0, vy: 0,
      desc: '国民偶像与假面主唱的双重身份下，在拥挤的电车站台享受着与祥子平淡互相依靠的片刻真实。',
      quote: '「祥酱，忘掉一切，把人生交给我吧。」',
      currentForm: 'uniform'
    },
  },
  umiri: {
    id: "umiri", nameZh: "八幡海铃", nameEn: "Umiri Yahata", stageName: "Timoris",
    band: "Ave Mujica", bands: ["Ave Mujica"], instrument: ["bass"],
    role: "Ba. / 职业外援贝斯",
    atlasRole: "同时支援30支乐队的职业五弦贝斯手，极致理性与契约精神的化身。",
    colors: { accent: "#3f8a94", secondary: "#74b8c1" },
    aliases: ["八幡海铃", "八幡海铃长期记忆", "八幡海玲", "Yahata Umiri", "Timoris"],
    wikiSlug: "04-成员记忆档案/八幡海铃_长期记忆档案",
    assets: { ...CHARACTER_ART.umiri, chibi: CHARACTER_CHIBIS.umiri, references: CHARACTER_REFERENCES.umiri },
    sandbox: {
      id: 'umiri',
      name: '八幡海铃',
      romaji: 'Timoris / Yahata Umiri',
      band: 'Ave Mujica',
      role: 'Ba. / 职业外援贝斯',
      color: '#38598b',
      school: '花咲川女子学园',
      currentLocation: '行驶中的山手线电车车厢',
      currentAction: '刚结束涩谷商业助演并婉拒聚餐，背着五弦贝斯低头核对手机日程表前往池袋',
      x: 820, y: 530, ox: 820, oy: 530, vx: 0, vy: 0,
      desc: '守时严谨的专业乐手，行程与时间表分秒不差，准时奔赴下一个交接点。',
      quote: '「只要在时刻表内，我就绝不会失约。」',
      currentForm: 'uniform'
    },
  },
  mutsumi: {
    id: "mutsumi", nameZh: "若叶睦", nameEn: "Mutsumi Wakaba", stageName: "Mortis",
    band: "Ave Mujica", bands: ["Ave Mujica"], instrument: ["guitar"],
    role: "Gt. / 吉他手",
    atlasRole: "沉稳通透的吉他手，跨越解离痛苦走向终局融合。",
    colors: { accent: "#68a885", secondary: "#9ed2b4" },
    aliases: ["若叶睦", "若叶睦长期记忆", "Wakaba Mutsumi", "Mortis"],
    wikiSlug: "04-成员记忆档案/若叶睦_长期记忆档案",
    assets: { ...CHARACTER_ART.mutsumi, chibi: CHARACTER_CHIBIS.mutsumi, references: CHARACTER_REFERENCES.mutsumi },
    sandbox: {
      id: 'mutsumi',
      name: '若叶睦',
      romaji: 'Mortis / Wakaba Mutsumi',
      band: 'Ave Mujica',
      role: 'Gt. / 吉他手',
      color: '#7fa97e',
      school: '月森女子学园',
      currentLocation: '若叶家温室玻璃花房',
      currentAction: '放学后在温室给盆栽修剪枯叶，身旁放着吉他盒，与心中的Mortis共享平静',
      x: 340, y: 760, ox: 340, oy: 760, vx: 0, vy: 0,
      desc: '放学后独自置身于植物与土壤的清新气息中，沉淀思绪，准备晚间的吉他练习。',
      quote: '「……我和Mortis，会一直把属于自己的音色弹下去。」',
      currentForm: 'uniform'
    },
  },
  nyamu: {
    id: "nyamu", nameZh: "祐天寺若麦", nameEn: "Nyamu Yutenji", stageName: "Amoris",
    band: "Ave Mujica", bands: ["Ave Mujica"], instrument: ["drums"],
    role: "Dr. / 网红鼓手",
    atlasRole: "狂热的鼓手与网红博主，戴上面具展现狂放爆发力的野心家。",
    colors: { accent: "#ce6190", secondary: "#f094ba" },
    aliases: ["祐天寺若麦", "祐天寺若麦长期记忆", "祐天寺喵梦", "佑天寺若麦", "Yutenji Nyamu", "Amoris"],
    wikiSlug: "04-成员记忆档案/祐天寺若麦_长期记忆档案",
    assets: { ...CHARACTER_ART.nyamu, chibi: CHARACTER_CHIBIS.nyamu, references: CHARACTER_REFERENCES.nyamu },
    sandbox: {
      id: 'nyamu',
      name: '祐天寺喵梦',
      romaji: 'Amoris / Yutenji Nyamu',
      band: 'Ave Mujica',
      role: 'Dr. / 网红鼓手',
      color: '#e2789f',
      school: '港区网络据点',
      currentLocation: '喵梦短视频工作室 (电脑屏幕前)',
      currentAction: '在补光灯前剪辑晚间准备发布的最新美妆与架子鼓穿搭短视频',
      x: 1260, y: 220, ox: 1260, oy: 220, vx: 0, vy: 0,
      desc: '精明运营流量数据，盯着后台点赞分析，无论何时都渴望牢牢抓住观众的眼球。',
      quote: '「假面也好网红也罢，只要能站在聚光灯最中心，我都接下了！」',
      currentForm: 'uniform'
    },
  },
  mana: {
    id: "mana", nameZh: "纯田真奈", nameEn: "Mana Sumita", stageName: null,
    band: "sumimi", bands: ["sumimi"], instrument: ["vocals"],
    role: "Vo. / 元气偶像",
    atlasRole: "偶像双人组合 [[sumimi]] 的元气搭档，对初华无限信赖与温暖的挚友。",
    colors: { accent: "#ef9b59", secondary: "#f7c08e" },
    aliases: ["纯田真奈", "纯田真奈长期记忆", "Sumita Mana", "Sumida Mana"],
    wikiSlug: "04-成员记忆档案/纯田真奈_长期记忆档案",
    assets: { ...CHARACTER_ART.mana, chibi: CHARACTER_CHIBIS.mana, references: CHARACTER_REFERENCES.mana },
    sandbox: {
      id: 'mana',
      name: '纯田真奈',
      romaji: 'Sumida Mana',
      band: 'sumimi',
      role: 'Vo. / 元气偶像',
      color: '#ffaaa5',
      school: '艺能界高中',
      currentLocation: '电视台艺能休息室',
      currentAction: '刚做完通告录制的收尾工作，正在收拾包包，准备给初华发消息确认晚饭',
      x: 1260, y: 740, ox: 1260, oy: 740, vx: 0, vy: 0,
      desc: 'sumimi 的元气主唱，今天也圆满完成了电台通告，对身边所有人传递着温暖。',
      quote: '「初华酱，不管发生什么，sumimi都会一直闪闪发光哦！」',
      currentForm: 'uniform'
    },
  },
} as const satisfies Readonly<{ [Id in CharacterId]: Character & { readonly id: Id; readonly sandbox: { readonly id: Id } } }>;

export const CHARACTER_ROSTER: readonly Character[] = Object.values(CHARACTERS);
