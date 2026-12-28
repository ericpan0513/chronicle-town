import type { EndingDef } from '../engine/types';

export const ENDINGS: EndingDef[] = [
  {
    id: 'starship_ascension',
    title: '星際啟航',
    subtitle: '紙上文明衝破大氣層，邁向無垠星海',
    stampText: '星海登極',
    isHidden: false,
    isVictory: true,
    chronicleEpilogue:
      '史載：歷經數百年荒誕與輝煌，本城終築通天鐵艦，於眾人歡呼中破空而去，留此紙島供後世憑弔。',
  },
  {
    id: 'singularity_leap',
    title: '奇點飛升',
    subtitle: '跨代思想接力創造奇蹟，315 年內光速登月！',
    stampText: '光速飛升',
    isHidden: true,
    isVictory: true,
    chronicleEpilogue:
      '史載：自石器燃火至星艦升空竟未滿三百一十五載，先賢遺念代代相傳，史官筆墨幾欲燃燒，世稱奇點飛升。',
  },
  {
    id: 'dynasty_collapse',
    title: '王朝覆滅',
    subtitle: '民怨沸騰、兵戈四起，小島重歸荒野',
    stampText: '社稷傾頹',
    isHidden: false,
    isVictory: false,
    chronicleEpilogue:
      '史載：城中政令失序、民心離散，數代奇觀皆付一炬。後人掘土見木製火箭殘骸，莫能名其所以。',
  },
  {
    id: 'conquered_fall',
    title: '城破亡國',
    subtitle: '武備廢弛、強敵壓境，紙上江山一夜易主',
    stampText: '城破國亡',
    isHidden: false,
    isVictory: false,
    chronicleEpilogue:
      '史載：外敵鐵騎與艦隊踏平紙島防線，城內只顧埋首書堆與商市卻忘了練兵，終致國破家亡、史冊斷頁！',
  },
  {
    id: 'poetic_utopia',
    title: '詩酒烏托邦',
    subtitle: '全城放棄內捲科技，集體吟詩喝酒直到宇宙盡頭',
    stampText: '醉月長安',
    isHidden: true,
    isVictory: true,
    chronicleEpilogue:
      '史載：城內酒肆林立、詩篇滿街，眾人皆言「造火箭不如飲美酒」。雖未登月，然舉城歡歌，竟成千古樂土。',
  },
  {
    id: 'immortal_empire',
    title: '永生帝國',
    subtitle: '長生不老的帝王跨越三時代，建立永恆皇朝',
    stampText: '萬壽無疆',
    isHidden: true,
    isVictory: true,
    chronicleEpilogue:
      '史載：奇藥果驗！君王歷經三朝而不老，從石器坐龍椅直見摩天高樓，史官換了七代猶記同一位陛下。',
  },
  {
    id: 'revolution_perpetual',
    title: '革命永動機',
    subtitle: '單局翻轉政體 3 次以上，推翻政府成了年度嘉年華',
    stampText: '年年革命',
    isHidden: true,
    isVictory: true,
    chronicleEpilogue:
      '史載：本城每逢佳節必改朝換代，市民對立憲與拆廣場熟能生巧，遂以「永恆革命之都」名震寰宇。',
  },
  {
    id: 'anarchy_utopia',
    title: '無君更快活',
    subtitle: '三十五載無君無相，百姓驚覺沒有皇帝好像過得更爽！',
    stampText: '無君樂土',
    isHidden: true,
    isVictory: true,
    chronicleEpilogue:
      '史載：此城無君無相三十五載，無暴政亦無奪嫡內戰，草民憑先賢遺碑與里民大會自治繁榮，史官大筆一揮：世間竟有無王樂土！',
  },
  {
    id: 'chronicle_epilogue',
    title: '史冊終章',
    subtitle: '四百二十載歲月流轉，紙上王國化為永恆傳說',
    stampText: '青史留名',
    isHidden: false,
    isVictory: true,
    chronicleEpilogue:
      '史載：四百二十載轉瞬即逝，雖未乘舟登星，然島上諸賢交會、奇觀林立，已足令萬世讀者拍案叫絕。',
  },
];

export const ENDING_MAP: Record<string, EndingDef> = Object.fromEntries(
  ENDINGS.map((e) => [e.id, e]),
);
