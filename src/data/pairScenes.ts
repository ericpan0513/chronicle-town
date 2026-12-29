import type { InteractionMood, PersonalityTag, RelationType } from '../engine/types';

export interface IconicPairSceneDef {
  key: string;
  aId: string;
  bId: string;
  mood: InteractionMood;
  lineA: string; // spoken by aId
  lineB: string; // spoken by bId
  deltaLabel: string;
}

export interface CrisisDebateSceneDef {
  key: string;
  trigger: 'raid' | 'deficit' | 'low_stability' | 'scar_plague' | 'scar_war' | 'tech_cap';
  mood: InteractionMood;
  aTags?: PersonalityTag[];
  bTags?: PersonalityTag[];
  lineA: string;
  lineB: string;
  deltaLabel: string;
}

export interface ArchetypeSceneDef {
  key: string;
  relationType: RelationType;
  aTags?: PersonalityTag[];
  bTags?: PersonalityTag[];
  lineA: string; // for mentor, ALWAYS spoken by mentor
  lineB: string; // for mentor, ALWAYS spoken by apprentice
  deltaLabel: string;
}

export const ICONIC_PAIR_SCENES: IconicPairSceneDef[] = [
  {
    key: 'qin_libai',
    aId: 'qin_shihuang',
    bId: 'li_bai',
    mood: 'debate',
    lineA: '這仙酒喝了能長生不老嗎？',
    lineB: '不能，但能讓你感覺自己統治銀河！',
    deltaLabel: '✨ 詩酒論帝',
  },
  {
    key: 'wang_smith',
    aId: 'wang_anshi',
    bId: 'adam_smith',
    mood: 'rival',
    lineA: '朝廷不收鹽鐵，國庫拿啥救荒？',
    lineB: '讓看不見的手來，少伸你的官手！',
    deltaLabel: '⚔️ 統制對自由',
  },
  {
    key: 'tesla_musk',
    aId: 'tesla',
    bId: 'musk',
    mood: 'rival',
    lineA: '你拿我名字賣車，免費電力呢？',
    lineB: '先借我點線圈，火星基地通電再說！',
    deltaLabel: '⚡ 跨世紀債權',
  },
  {
    key: 'confucius_mozi',
    aId: 'confucius',
    bId: 'mozi',
    mood: 'debate',
    lineA: '禮崩樂壞，不重古禮豈非亂了套？',
    lineB: '肚子都餓扁了，厚葬不如省錢造箭！',
    deltaLabel: '📜 禮法對兼愛',
  },
  {
    key: 'caocao_zhuge',
    aId: 'cao_cao',
    bId: 'zhuge_liang',
    mood: 'rival',
    lineA: '羽扇搖這麼勤，莫非又想燒我船？',
    lineB: '丞相放心，今天風向吹往你帳篷。',
    deltaLabel: '🔥 宿敵對弈',
  },
  {
    key: 'ford_marx',
    aId: 'henry_ford',
    bId: 'marx',
    mood: 'rival',
    lineA: '我加薪讓工人買車，這叫雙贏！',
    lineB: '那剩餘價值怎麼全進了你口袋？',
    deltaLabel: '🏭 流水線論戰',
  },
  {
    key: 'medici_davinci',
    aId: 'lorenzo_medici',
    bId: 'da_vinci',
    mood: 'ally',
    lineA: '黃金已備好，畫作今年總該交稿吧？',
    lineB: '再等三天！我順手把飛行翼也改了。',
    deltaLabel: '🎨 贊助與拖稿',
  },
  {
    key: 'einstein_newton',
    aId: 'einstein',
    bId: 'newton',
    mood: 'mentor',
    lineA: '你的蘋果掉得好，我把時間也拗彎了！',
    lineB: '別胡說，引力是嚴肅的，不准捲髮！',
    deltaLabel: '🍎 物理跨世對話',
  },
  {
    key: 'qin_gandhi',
    aId: 'qin_shihuang',
    bId: 'gandhi',
    mood: 'rival',
    lineA: '寡人車同軌書同文，你不服哪一條？',
    lineB: '我坐在城門口靜坐，順便紡紗看你急。',
    deltaLabel: '🕊️ 鐵腕對非暴力',
  },
  {
    key: 'xuanzong_anlushan',
    aId: 'tang_xuanzong',
    bId: 'an_lushan',
    mood: 'rival',
    lineA: '愛卿舞胡旋舞挺賣力，賞你三鎮兵權！',
    lineB: '謝主隆恩！臣連進城路線都練熟了。',
    deltaLabel: '⚠️ 暗潮洶湧',
  },
  {
    key: 'huatuo_caocao',
    aId: 'hua_tuo',
    bId: 'cao_cao',
    mood: 'debate',
    lineA: '頭風得開顱放風，刀子已燒紅了。',
    lineB: '來人！看他拿斧頭是不是想暗殺我？',
    deltaLabel: '🩺 醫患零信任',
  },
  {
    key: 'guifei_sushi',
    aId: 'yang_guifei',
    bId: 'su_shi',
    mood: 'ally',
    lineA: '快馬荔枝到啦，快吟一首配甜湯！',
    lineB: '日啖荔枝三百顆，再加兩碗東坡肉！',
    deltaLabel: '🍲 吃貨聯盟',
  },
  {
    key: 'jobs_ford',
    aId: 'jobs',
    bId: 'henry_ford',
    mood: 'debate',
    lineA: '黑色車太單調，我要一體成型白磚！',
    lineB: '能低價量產百萬台再來跟我談美學！',
    deltaLabel: '📦 量產對極簡',
  },
  {
    key: 'zhenghe_musk',
    aId: 'zheng_he',
    bId: 'musk',
    mood: 'ally',
    lineA: '寶船載滿絲瓷，遠航西洋夠霸氣吧？',
    lineB: '酷！下次跟我去火星發射場當艦長！',
    deltaLabel: '🚀 星海遠征夢',
  },
  {
    key: 'fleming_shennong',
    aId: 'fleming',
    bId: 'shennong',
    mood: 'mentor',
    lineA: '這盤發霉麵包竟藏著救命青黴素！',
    lineB: '妙極，老夫也試過三百種長毛草根。',
    deltaLabel: '🧪 試藥雙聖',
  },
  {
    key: 'keynes_smith',
    aId: 'keynes',
    bId: 'adam_smith',
    mood: 'rival',
    lineA: '市場卡住了，快舉債挖坑雇人填坑！',
    lineB: '荒謬！拿稅金亂花只會搞垮信用！',
    deltaLabel: '📉 宏觀經濟激辯',
  },
  {
    key: 'galileo_qin',
    aId: 'galileo',
    bId: 'qin_shihuang',
    mood: 'debate',
    lineA: '陛下，其實地球才是繞著太陽轉啊！',
    lineB: '胡說，六合八荒當然得繞著寡人轉！',
    deltaLabel: '🔭 宇宙中心論',
  },
  {
    key: 'shangyang_laozi',
    aId: 'shang_yang',
    bId: 'laozi',
    mood: 'rival',
    lineA: '重刑厚賞、移木立信，方能強國！',
    lineB: '法令滋彰盜賊多有，不如無為躺平。',
    deltaLabel: '⚖️ 嚴法對無為',
  },
];

export const CRISIS_DEBATE_SCENES: CrisisDebateSceneDef[] = [
  {
    key: 'crisis_raid',
    trigger: 'raid',
    mood: 'debate',
    aTags: ['general', 'ruler'],
    bTags: ['merchant', 'philosopher'],
    lineA: '{enemy}{yrsLeft}年後壓境，快加鑄甲冑！',
    lineB: '國庫都緊繃了，軍費再漲要破產啦！',
    deltaLabel: '🔥 戰和之爭',
  },
  {
    key: 'crisis_deficit',
    trigger: 'deficit',
    mood: 'debate',
    aTags: ['merchant', 'philosopher'],
    bTags: ['ruler', 'general'],
    lineA: '今年財政入不敷出，非砍開支不可！',
    lineB: '城防體面不能省，再咬牙撐一撐！',
    deltaLabel: '💰 財政辯論',
  },
  {
    key: 'crisis_low_stab',
    trigger: 'low_stability',
    mood: 'debate',
    aTags: ['revolutionary', 'ambitious'],
    bTags: ['philosopher', 'ruler'],
    lineA: '民怨至此，舊體制早該徹底翻新了！',
    lineB: '切莫激進火上加油，先穩住街坊再議！',
    deltaLabel: '⚖️ 維穩對變革',
  },
  {
    key: 'crisis_plague',
    trigger: 'scar_plague',
    mood: 'ally',
    aTags: ['medical'],
    lineA: '疫氣未散，務必煮沸飲水、分坊隔離！',
    lineB: '我替你張貼告示，勸大家勤洗手保重！',
    deltaLabel: '🩺 聯手防疫',
  },
  {
    key: 'crisis_war',
    trigger: 'scar_war',
    mood: 'ally',
    aTags: ['philosopher', 'merchant', 'ruler'],
    lineA: '戰火剛歇，當先修繕屋舍、安撫百姓。',
    lineB: '所言甚是，{city}可不能再添無謂兵禍！',
    deltaLabel: '🛠️ 災後重建',
  },
  {
    key: 'crisis_tech_cap',
    trigger: 'tech_cap',
    mood: 'mentor',
    aTags: ['scientist', 'visionary'],
    lineA: '這代基礎已見頂，{aInvention}卡瓶頸了！',
    lineB: '得先點亮時代門檻，才能放手量產！',
    deltaLabel: '💡 瓶頸討論',
  },
];

export const ARCHETYPE_SCENES: ArchetypeSceneDef[] = [
  {
    key: 'arch_mentor_sci',
    relationType: 'mentor',
    aTags: ['scientist', 'visionary'],
    lineA: '{b}，別只盯著結論，把公式抄穩了。',
    lineB: '明白！等時代一到我就做{bInvention}！',
    deltaLabel: '📖 師徒傳薪',
  },
  {
    key: 'arch_mentor_gov',
    relationType: 'mentor',
    aTags: ['ruler', 'philosopher', 'general'],
    lineA: '治城如烹小鮮，切忌一時意氣用事。',
    lineB: '弟子受教，定替{city}守住這份火種！',
    deltaLabel: '📖 治世真傳',
  },
  {
    key: 'arch_mentor_gen',
    relationType: 'mentor',
    lineA: '我這套心得傳給你，日後別辜負了。',
    lineB: '師父放心，我定將絕學發揚光大！',
    deltaLabel: '📖 衣缽相傳',
  },
  {
    key: 'arch_ally_feast',
    relationType: 'ally',
    aTags: ['poet', 'hedonist'],
    lineA: '難得太平，今晚在營火旁痛飲幾杯？',
    lineB: '走！順便聊聊我剛想到的新點子！',
    deltaLabel: '🤝 把酒言歡',
  },
  {
    key: 'arch_ally_build',
    relationType: 'ally',
    aTags: ['merchant', 'scientist'],
    lineA: '咱倆一個管錢一個管技術，絕配！',
    lineB: '合作愉快！{city}今年一定更興旺！',
    deltaLabel: '🤝 默契合夥',
  },
  {
    key: 'arch_rival_policy',
    relationType: 'rival',
    aTags: ['ruler', 'revolutionary'],
    lineA: '你這套做法遲早把{city}拖下水！',
    lineB: '哼，總比你抱殘守缺強上一百倍！',
    deltaLabel: '⚔️ 政見交鋒',
  },
  {
    key: 'arch_rival_ego',
    relationType: 'rival',
    aTags: ['ambitious', 'general'],
    lineA: '這座紙島的主角，只能由我來當！',
    lineB: '那咱們就走著瞧，看史書記誰的名字！',
    deltaLabel: '⚔️ 針鋒相對',
  },
  {
    key: 'arch_rival_clash',
    relationType: 'rival',
    lineA: '只要是你的提案，我一律先打個叉！',
    lineB: '巧了，我連你的字跡都不想多看一眼！',
    deltaLabel: '⚔️ 互相嗆聲',
  },
];

export const FALLBACK_SCENES: Record<
  InteractionMood,
  { lineA: string; lineB: string; deltaLabel: string }
> = {
  ally: {
    lineA: '{b}，剛聽完你的高見真是太痛快了！',
    lineB: '彼此彼此，咱倆聯手{city}必更繁華！',
    deltaLabel: '🤝 志同道合',
  },
  mentor: {
    lineA: '{b}，多觀察城中百姓冷暖才是根本。',
    lineB: '師父{a}點醒我了，我這就去實踐！',
    deltaLabel: '📖 傾囊相授',
  },
  rival: {
    lineA: '{b}，你的點子放著我來改肯定更好！',
    lineB: '少吹牛了{a}，有本事街口辯論一場！',
    deltaLabel: '⚔️ 互不相讓',
  },
  debate: {
    lineA: '{b}，你覺得咱們{city}接下來缺什麼？',
    lineB: '依我看，先把民生和科技撐穩最要緊！',
    deltaLabel: '💡 街頭清談',
  },
};
