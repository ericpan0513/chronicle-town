import type { EraId, EventDef } from '../engine/types';

export interface DestinyEntry {
  eventId: string;
  title: string;
  figureIds: [string, string];
  eraHint: EraId;
  flavorHint: string;
}

/**
 * v5.0 Phase 2 — 18 New Iconic 2-Figure Destiny Events (raising total 2-figure destinies from 6 -> 24).
 * Designed with rich historical & modern drama, meaningful nation-shaping choices, and Phase 1 citizen/diplomacy ties.
 */
export const DESTINY_EVENTS: EventDef[] = [
  {
    id: 'destiny_silicon_rivalry',
    title: '矽谷世紀視窗大戰・封閉美學 vs 開放霸權',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['bill_gates', 'jobs'],
    chronicleTemplate:
      '史載：{year}年，{actorA}與{actorB}在{city}工坊拍桌對峙——一方誓要讓每張書桌都跑起相容系統，另一方怒斥「沒品味的人只會抄襲視窗」！全島工匠分成兩派搶著站隊。',
    choices: [
      {
        id: 'back_open_ecosystem',
        label: '採用 {actorA} 的開放授權標準，讓全城工坊普及！',
        hint: '科技 +16、繁榮 +18、市民民心 +6、贈招募 +1',
        effect: {
          stats: { tech: 16, prosperity: 18, stability: 4 },
          citizenMoraleDelta: 6,
          grantDraftCharges: 1,
          setRelationType: 'rival',
          chronicleResult: '平價相容機迅速鋪滿每戶人家，商業產值飆升，{actorB}氣得關起門研發下一代神器！',
        },
      },
      {
        id: 'back_closed_craft',
        label: '力挺 {actorB} 的軟硬體極致美學，打造精品帝國！',
        hint: '科技 +22、繁榮 +14、民風→前瞻、鄰邦外交好轉',
        effect: {
          stats: { tech: 22, prosperity: 14, stability: 2 },
          addCivTag: 'visionary',
          diplomacyShift: 'improve',
          setRelationType: 'rival',
          chronicleResult: '極簡工藝風靡四海，連外邦使節都排隊搶購紙島精品，科技與口碑雙雙登頂！',
        },
      },
      {
        id: 'peace_investment',
        label: '促成世紀和解・互相交叉授權共築生態系！',
        hint: '科技 +18、繁榮 +12、安定 +10、兩人化敵為盟',
        effect: {
          stats: { tech: 18, prosperity: 12, stability: 10 },
          setRelationType: 'ally',
          chronicleResult: '兩大巨頭破天荒握手注資，紙島資訊產業一口氣跳過十年內耗！',
        },
      },
    ],
  },
  {
    id: 'destiny_mars_billionaires',
    title: '火星發射台雙雄競速・獵鷹對決藍色起源',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['bezos', 'musk'],
    chronicleTemplate:
      '史載：{year}年，{actorB}與{actorA}同時在{city}郊外圈地蓋起火箭發射塔，一個喊著「下季就登陸火星」，一個笑稱「步步為營才能征服軌道」，兩大富豪為爭奪發射許可吵翻全島！',
    choices: [
      {
        id: 'race_subsidy',
        label: '宣布太空競賽開跑！誰先入軌就拿國家合約',
        hint: '科技 +24、繁榮 -10、民風→前瞻、當前科技加速 +35%',
        effect: {
          stats: { tech: 24, prosperity: -10, stability: 4 },
          addCivTag: 'visionary',
          activeTechBoost: 35,
          setRelationType: 'rival',
          chronicleResult: '兩座火箭輪番點火劃破天際，雖燒掉大片國庫，卻將紙島航太推進整整一個世代！',
        },
      },
      {
        id: 'orbital_logistics',
        label: '整合 {actorA} 的物流網與 {actorB} 的火箭，搞起星際快遞！',
        hint: '繁榮 +22、科技 +14、市民繁榮熱潮 6 年',
        effect: {
          stats: { prosperity: 22, tech: 14, stability: 4 },
          citizenBoomYears: 6,
          setRelationType: 'ally',
          chronicleResult: '「半小時全球達」的火箭貨運引爆商潮，市民紛紛湧入航太物流港就業！',
        },
      },
    ],
  },
  {
    id: 'destiny_ai_silicon_shield',
    title: '護國神山與萬卡算力・矽島黃金盟約',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['jensen_huang', 'morris_chang'],
    chronicleTemplate:
      '史載：{year}年，身著皮衣的{actorA}登門拜訪{actorB}，在夜市攤邊簽下世紀晶圓長約：一方畫出千億電晶體算力藍圖，一方保證最尖端良率絕不延誤，外邦列強聞風紛紛遣使求見！',
    choices: [
      {
        id: 'silicon_shield_alliance',
        label: '全力投資晶圓與算力雙核心，築起「護國神山」！',
        hint: '科技 +26、繁榮 +18、外交好轉、當前科技進度 +40%、兩人結盟',
        effect: {
          stats: { tech: 26, prosperity: 18, stability: 6 },
          diplomacyShift: 'improve',
          activeTechBoost: 40,
          setRelationType: 'ally',
          chronicleResult: '紙島成為全天下無可取代的算力心臟，各國為搶晶片紛紛遞交和平商約！',
        },
      },
      {
        id: 'open_foundry_academy',
        label: '同步開辦半導體學院，把良率心法留給全城子弟',
        hint: '科技 +18、安定 +12、市民 +40 人、民心 +8',
        effect: {
          stats: { tech: 18, stability: 12, prosperity: 10 },
          citizenPopDelta: 40,
          citizenMoraleDelta: 8,
          setRelationType: 'ally',
          chronicleResult: '成百上千青年湧入無塵室學徒班，紙島從此擁有取之不盡的工程人才庫！',
        },
      },
    ],
  },
  {
    id: 'destiny_gpu_turing',
    title: '通用圖靈機的萬倍算力奇蹟',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['jensen_huang', 'turing'],
    chronicleTemplate:
      '史載：{year}年，{actorB}端詳著紙帶推演可計算性理論，{actorA}笑著搬出一排閃著綠光的平行運算矩陣，兩人通宵達旦竟讓機器開始自己寫起歪史詩篇！',
    choices: [
      {
        id: 'unleash_parallel_ai',
        label: '全面開放平行算力實驗，直衝智慧奇點！',
        hint: '科技 +28、民風→前瞻、安定 -6、當前科技進度 +45%',
        effect: {
          stats: { tech: 28, stability: -6, prosperity: 10 },
          addCivTag: 'visionary',
          activeTechBoost: 45,
          setRelationType: 'ally',
          chronicleResult: '算力矩陣徹夜轟鳴，圖靈測試在紙島提早百年過關，學界震驚不已！',
        },
      },
      {
        id: 'human_centered_compute',
        label: '以算力輔助市政與醫療，穩健造福市民',
        hint: '科技 +16、繁榮 +14、安定 +10、市民民心 +8',
        effect: {
          stats: { tech: 16, prosperity: 14, stability: 10 },
          citizenMoraleDelta: 8,
          setRelationType: 'ally',
          chronicleResult: '智慧排程讓糧倉、診所與商路井井有條，百姓盛讚這是溫柔的科技奇蹟。',
        },
      },
    ],
  },
  {
    id: 'destiny_current_war',
    title: '世紀電流大戰・直流霸主 vs 交流鬼才',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['edison', 'tesla'],
    chronicleTemplate:
      '史載：{year}年，{city}夜空即將點亮，{actorA}堅持鋪設自家專利的直流電網，{actorB}則當眾演示高壓交流電如何跨越全島！兩派在街頭互相張貼海報抨擊對手方案。',
    choices: [
      {
        id: 'adopt_ac_grid',
        label: '力排眾議採用 {actorB} 的交流電網標準！',
        hint: '科技 +24、繁榮 +12、安定 -4（遠距輸電起飛）',
        effect: {
          stats: { tech: 24, prosperity: 12, stability: -4 },
          activeTechBoost: 30,
          setRelationType: 'rival',
          chronicleResult: '高壓輸電塔一夜貫通全島郊區與工坊，夜色從此如白晝般璀璨！',
        },
      },
      {
        id: 'back_edison_lab',
        label: '押寶 {actorA} 的商業實驗室與專利帝國！',
        hint: '繁榮 +22、科技 +14、安定 +6',
        effect: {
          stats: { prosperity: 22, tech: 14, stability: 6 },
          setRelationType: 'rival',
          chronicleResult: '燈泡、留聲機與影戲接連量產上市，市民消費熱潮把國庫塞得滿滿噹噹！',
        },
      },
      {
        id: 'dual_grid_peace',
        label: '調停分工：交流輸電、直流精工，兩大天才攜手！',
        hint: '科技 +18、繁榮 +16、安定 +8、兩人結盟',
        effect: {
          stats: { tech: 18, prosperity: 16, stability: 8 },
          setRelationType: 'ally',
          chronicleResult: '史上最夢幻的電氣夢之隊誕生，{actorA}管商業、{actorB}攻原理，天下無敵！',
        },
      },
    ],
  },
  {
    id: 'destiny_manhattan_conscience',
    title: '曼哈頓良知抉擇・毀滅之火或和平原子',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['oppenheimer', 'einstein'],
    chronicleTemplate:
      '史載：{year}年，{actorA}帶著足以震懾萬邦的鏈式反應算式前來請示，一旁的{actorB}卻緊鎖眉頭遞上和平反戰公開信：「這道光芒一旦失控，連紙島也將灰飛煙滅。」',
    choices: [
      {
        id: 'nuclear_deterrence',
        label: '秘密完成終極威懾武器，從此無人敢犯紙島！',
        hint: '武力 +34、科技 +14、但外交惡化、市民民心 -8、安定 -8',
        effect: {
          stats: { military: 34, tech: 14, stability: -8 },
          diplomacyShift: 'worsen',
          citizenMoraleDelta: -8,
          setRelationType: 'rival',
          chronicleResult: '沙漠試爆的強光照亮整片天際，外敵艦隊聞訊連夜撤退，但和平陰影籠罩街頭。',
        },
      },
      {
        id: 'peaceful_atoms',
        label: '採納 {actorB} 勸諫，全面轉向和平核能與國際核查！',
        hint: '科技 +22、繁榮 +14、安定 +12、外交好轉、民風→開明',
        effect: {
          stats: { tech: 22, prosperity: 14, stability: 12 },
          addCivTag: 'enlightened',
          diplomacyShift: 'improve',
          citizenMoraleDelta: 8,
          setRelationType: 'ally',
          chronicleResult: '潔淨能源點亮紙島千家萬戶，兩位物理巨擘發表《紙島和平宣言》震動列國。',
        },
      },
    ],
  },
  {
    id: 'destiny_great_wall_deal',
    title: '史上最宏偉高牆的交易藝術',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['trump', 'qin_shihuang'],
    chronicleTemplate:
      '史載：{year}年，{actorA}拉著{actorB}登上{city}北城頭，一手比畫金箔藍圖、一手揮舞關稅清單：「陛下，您的萬里長城太偉大了，我們一起蓋座更大更閃亮的，還要讓鄰邦出錢！」',
    choices: [
      {
        id: 'golden_great_wall',
        label: '聯手打造「鍍金萬里關稅長城」向鄰邦課重稅！',
        hint: '武力 +22、繁榮 +18、實施【🛡️ 保護關稅壁壘】，但外交惡化、市民民心 -6',
        effect: {
          stats: { military: 22, prosperity: 18, stability: -4 },
          enactPolicy: 'tariff_protection_wall',
          diplomacyShift: 'worsen',
          citizenMoraleDelta: -6,
          setRelationType: 'ally',
          chronicleResult: '金光閃閃的宏偉關卡拔地而起，邊防銅牆鐵壁，鄰國商船則氣急敗壞抗議不止！',
        },
      },
      {
        id: 'art_of_trade_deal',
        label: '高喊要蓋牆當籌碼，逼鄰邦簽下超值互惠商約！',
        hint: '繁榮 +20、安定 +8、外交轉向緩和、解除封鎖',
        effect: {
          stats: { prosperity: 20, stability: 8, military: 6 },
          diplomacyShift: 'improve',
          clearBlockade: true,
          setRelationType: 'ally',
          chronicleResult: '極限施壓竟真換來十年貿易讓利，{actorA}得意大喊「這是史上最棒的交易」！',
        },
      },
    ],
  },
  {
    id: 'destiny_iron_lady_strike',
    title: '鐵娘子對決資本論・全島大罷工！',
    category: 'curated',
    rarity: 'SSR',
    isNegative: true,
    requiredFigureIds: ['thatcher', 'marx'],
    chronicleTemplate:
      '史載：{year}年，{actorA}宣布將城中虧損工坊全數私有化並削減補貼，{actorB}立刻在礦區與碼頭點燃總罷工火炬，高呼「全世界勞動者聯合起來」！{city}陷入左右路線總攤牌。',
    choices: [
      {
        id: 'iron_lady_resolve',
        label: '貫徹「這位女士絕不回頭」・強硬市場改革到底！',
        hint: '繁榮 +26、科技 +10，但市民罷工 4 年、民心 -12、安定 -10',
        effect: {
          stats: { prosperity: 26, tech: 10, stability: -10 },
          citizenStrikeYears: 4,
          citizenMoraleDelta: -12,
          setRelationType: 'rival',
          chronicleResult: '金融與商貿活力爆發性回溫，但傳統工區怒火難平，街頭標語連月不斷。',
        },
      },
      {
        id: 'labor_charter_deal',
        label: '採納 {actorB} 訴求・頒布【⏰ 八小時工時法】安撫勞工！',
        hint: '實施【⏰ 八小時工時法】、市民民心 +14、安定 +12、繁榮 -10',
        effect: {
          stats: { stability: 12, prosperity: -10, tech: 6 },
          enactPolicy: 'eight_hour_labor_law',
          citizenMoraleDelta: 14,
          setRelationType: 'rival',
          chronicleResult: '工人歡呼復工，紙島成為遠近聞名的勞權模範城，唯大商會直呼成本大漲。',
        },
      },
      {
        id: 'nordic_compromise',
        label: '走中間路線：市場開放搭配失業轉職基金',
        hint: '繁榮 +12、安定 +10、市民民心 +6',
        effect: {
          stats: { prosperity: 12, stability: 10, tech: 6 },
          citizenMoraleDelta: 6,
          chronicleResult: '雙方雖都嫌不夠徹底，但穩健的社會安全網讓紙島平安度過轉型陣痛！',
        },
      },
    ],
  },
  {
    id: 'destiny_new_deal_keynes',
    title: '爐邊新政與凱因斯救市奇蹟',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['fdr', 'keynes'],
    chronicleTemplate:
      '史載：{year}年，{actorA}透過全島廣播發表溫暖的「爐邊談話」，一旁的{actorB}展開巨幅財政赤字藍圖，提議興建水壩、公屋與央行信用網，把危機化為百年黃金起飛！',
    choices: [
      {
        id: 'grand_new_deal',
        label: '全力推動「紙島大新政」・以工代賑建基建！',
        hint: '實施【🏦 中央銀行最後貸款人】、繁榮 +18、安定 +14、市民 +45 人、民心 +12',
        effect: {
          stats: { prosperity: 18, stability: 14, tech: 10 },
          enactPolicy: 'central_bank_lender',
          citizenPopDelta: 45,
          citizenMoraleDelta: 12,
          citizenBoomYears: 6,
          setRelationType: 'ally',
          chronicleResult: '新橋樑與工廠遍地開花，失業百姓重展笑顏，「我們唯一恐懼的只有恐懼本身」！',
        },
      },
      {
        id: 'balanced_stimulus',
        label: '重點扶植科研與民生工坊，控制舉債規模',
        hint: '科技 +16、繁榮 +14、安定 +10、市民民心 +8',
        effect: {
          stats: { tech: 16, prosperity: 14, stability: 10 },
          citizenMoraleDelta: 8,
          setRelationType: 'ally',
          chronicleResult: '精準財政投入穩住金融信心，工商業與科研同步攀升！',
        },
      },
    ],
  },
  {
    id: 'destiny_channel_standoff',
    title: '英吉利海峽鐵血對峙・永不投降 vs 歐陸霸主',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['churchill', 'napoleon'],
    chronicleTemplate:
      '史載：{year}年，{actorB}在{city}兵推沙盤上規劃閃電砲兵奇襲，叼著雪茄的{actorA}拍案高呼「我們將在海灘、田野與街頭戰鬥到底」，全島將士士氣為之沸騰！',
    choices: [
      {
        id: 'joint_military_doctrine',
        label: '請兩位統帥共組「海陸聯合作戰學院」！',
        hint: '武力 +26、安定 +10、科技 +8、兩人化敵為盟',
        effect: {
          stats: { military: 26, stability: 10, tech: 8 },
          addCivTag: 'martial',
          setRelationType: 'ally',
          chronicleResult: '制海韌性結合歐陸砲兵奇襲，紙島防務從此令任何外敵聞風喪膽！',
        },
      },
      {
        id: 'churchill_speech_rally',
        label: '由 {actorA} 發表熱血演說凝聚全民抗敵決心！',
        hint: '武力 +18、市民民心 +14、安定 +12、外交警戒但無畏',
        effect: {
          stats: { military: 18, stability: 12, prosperity: 6 },
          citizenMoraleDelta: 14,
          setRelationType: 'rival',
          chronicleResult: '「這將是我們最光輝的時刻！」街頭百姓自發協助修築城防，士氣如虹。',
        },
      },
    ],
  },
  {
    id: 'destiny_lion_city_law',
    title: '獅城法治與秦國變法論劍',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['lee_kuan_yew', 'shang_yang'],
    chronicleTemplate:
      '史載：{year}年，{actorB}在南門立木示信，{actorA}走上前微笑點頭：「重法守信極好，但還須配高薪廉政、雙語教育與自由港，小島才能從漁村躍升世界明珠！」',
    choices: [
      {
        id: 'lion_city_miracle',
        label: '融合嚴明法治與自由港招商，打造「東方獅城奇蹟」！',
        hint: '實施【⛵ 自由貿易港】、安定 +18、繁榮 +22、外交好轉、兩人結盟',
        effect: {
          stats: { stability: 18, prosperity: 22, tech: 10 },
          enactPolicy: 'free_trade_port',
          diplomacyShift: 'improve',
          citizenMoraleDelta: 8,
          setRelationType: 'ally',
          chronicleResult: '貪腐絕跡、街道潔淨、萬商雲集，外邦紛紛派團前來取經紙島治理奇蹟！',
        },
      },
      {
        id: 'strict_legal_code',
        label: '頒行鐵腕反貪與軍功法典，重塑官場紀律',
        hint: '安定 +20、武力 +14、繁榮 +10',
        effect: {
          stats: { stability: 20, military: 14, prosperity: 10 },
          setRelationType: 'ally',
          chronicleResult: '公堂令行禁止、賞罰分明，積弊百年的官僚冗費一掃而空！',
        },
      },
    ],
  },
  {
    id: 'destiny_value_vs_macro',
    title: '股神護城河 vs 金融巨鱷狙擊',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['buffett', 'soros'],
    chronicleTemplate:
      '史載：{year}年，{city}交易所驚傳匯率劇烈震盪！{actorB}嗅出制度破綻準備大手做空套利，手握可樂的{actorA}卻老神在在：「別人恐懼時我貪婪，好產業的護城河根本打不穿。」',
    choices: [
      {
        id: 'buffett_value_fund',
        label: '跟隨 {actorA} 設立紙島長期主權價值基金！',
        hint: '繁榮 +22、安定 +14、市民民心 +6（穩健複利起飛）',
        effect: {
          stats: { prosperity: 22, stability: 14, tech: 4 },
          citizenMoraleDelta: 6,
          setRelationType: 'rival',
          chronicleResult: '恐慌盤被穩健長資悉數接手，數年後紙島市民共享驚人複利紅利！',
        },
      },
      {
        id: 'soros_macro_gamble',
        label: '放手讓 {actorB} 展開跨海宏觀套利對決！（高風險賭局）',
        hint: '60% 狂賺繁榮 +42 並贈招募 +1｜40% 引爆金融海嘯（繁榮 -20、創傷【💸 信用崩盤】）',
        effect: {
          setRelationType: 'rival',
          gamble: [
            {
              weight: 60,
              outcomeBadge: '💰 世紀套利大捷！',
              stats: { prosperity: 42, tech: 8, stability: -4 },
              grantDraftCharges: 1,
              diplomacyShift: 'worsen',
              chronicleResult: '{actorB}精準狙擊外邦泡沫滿載而歸，紙島國庫一夜暴富！',
            },
            {
              weight: 40,
              outcomeBadge: '📉 槓桿反噬爆倉！',
              stats: { prosperity: -20, stability: -14 },
              applyScar: { id: 'credit_collapse', years: 7 },
              citizenMoraleDelta: -10,
              chronicleResult: '外邦央行聯手反殺，紙島交易所熔斷收場，城中信用大受重創！',
            },
          ],
          chronicleResult: '紙島交易所鐘聲大作！',
        },
      },
    ],
  },
  {
    id: 'destiny_cartoon_chronicle',
    title: '把《將進酒》拍成紙島童話大片！',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['disney', 'li_bai'],
    chronicleTemplate:
      '史載：{year}年，{actorB}提壺高歌「君不見黃河之水天上來」，一旁的{actorA}雙眼發亮狂畫分鏡：「這簡直是最夢幻的東方奇幻動畫！我們要在紙島蓋一座詩酒童話樂園！」',
    choices: [
      {
        id: 'build_poetic_park',
        label: '合建「醉月童話王國」，把紙島文化賣向全世界！',
        hint: '繁榮 +24、安定 +12、民風→詩意、市民繁榮熱潮 6 年、外交好轉',
        effect: {
          stats: { prosperity: 24, stability: 12, tech: 6 },
          addCivTag: 'poetic',
          citizenBoomYears: 6,
          citizenMoraleDelta: 12,
          diplomacyShift: 'improve',
          setRelationType: 'ally',
          chronicleResult: '動畫與樂園轟動列國，連外邦遊客都專程搭船來聽詩仙配音的童話煙火秀！',
        },
      },
      {
        id: 'public_street_festival',
        label: '免費在廣場首映回饋市民，舉辦全島藝術狂歡節！',
        hint: '市民民心 +16、安定 +14、市民 +35 人、繁榮 +12',
        effect: {
          stats: { stability: 14, prosperity: 12 },
          citizenMoraleDelta: 16,
          citizenPopDelta: 35,
          addCivTag: 'poetic',
          setRelationType: 'ally',
          chronicleResult: '滿城老小在星空布幕下歡笑落淚，幸福感讓紙島成為四海嚮往的夢想之地！',
        },
      },
    ],
  },
  {
    id: 'destiny_revolution_purity',
    title: '浪漫游擊與斷頭台的革命辯論',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['che_guevara', 'robespierre'],
    chronicleTemplate:
      '史載：{year}年，{city}街頭貼滿革命傳單，{actorA}主張深入群眾點燃理想火種，{actorB}卻主張設立「美德審查會」肅清所有投機分子！市民看著兩位革命者議論紛紛。',
    choices: [
      {
        id: 'che_grassroots_reform',
        label: '選擇 {actorA} 的草根義診與掃盲改革，拒絕恐怖肅清！',
        hint: '政體→民主共和、市民民心 +12、安定 +10、民風→開明',
        effect: {
          stats: { stability: 10, tech: 10, prosperity: 8 },
          setRegime: 'republic',
          addCivTag: 'enlightened',
          citizenMoraleDelta: 12,
          setRelationType: 'rival',
          chronicleResult: '醫護與教師走進每條陋巷，革命不再流血而是化為希望的火光！',
        },
      },
      {
        id: 'radical_purge_republic',
        label: '放任激進派徹底掀桌清盤！（翻轉政體但代價極高）',
        hint: '政體→無王公社、科技 +18、武力 +18，但安定 -18、附加創傷【🗡️ 派系猜忌】',
        effect: {
          stats: { tech: 18, military: 18, stability: -18, prosperity: -10 },
          setRegime: 'anarchy_commune',
          applyScar: { id: 'factional_paranoia', years: 7 },
          citizenMoraleDelta: -10,
          setRelationType: 'ally',
          chronicleResult: '舊權貴一夜被掃出議事廳，新公社在烈火與猜忌中倉促成立！',
        },
      },
    ],
  },
  {
    id: 'destiny_two_oceans',
    title: '東西大航海世紀會師・寶船遇上聖瑪利亞號',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['columbus', 'zheng_he'],
    chronicleTemplate:
      '史載：{year}年，{actorB}率百米巨型福船停泊{city}外海，正巧與揚帆尋找新大陸的{actorA}艦隊狹路相逢！水手們捧著香料、絲綢與海圖，爭相提議共組環球艦隊。',
    choices: [
      {
        id: 'global_maritime_exchange',
        label: '合組東西環球商隊，引進新作物與海圖科技！',
        hint: '繁榮 +24、科技 +18、市民 +40 人、解除海上封鎖、外交好轉',
        effect: {
          stats: { prosperity: 24, tech: 18, stability: 6 },
          citizenPopDelta: 40,
          clearBlockade: true,
          diplomacyShift: 'improve',
          setRelationType: 'ally',
          chronicleResult: '馬鈴薯、玉米與各國奇珍湧入紙島港口，大航海黃金時代提前降臨！',
        },
      },
      {
        id: 'armed_ocean_dominance',
        label: '打造「大洋無敵艦隊」控制四海航道！',
        hint: '武力 +24、繁榮 +16、民風→尚武、外交略微緊繃',
        effect: {
          stats: { military: 24, prosperity: 16, tech: 8 },
          addCivTag: 'martial',
          diplomacyShift: 'worsen',
          setRelationType: 'ally',
          chronicleResult: '百艘戰艦巡弋四海，外邦商隊皆須向紙島港交納通航稅！',
        },
      },
    ],
  },
  {
    id: 'destiny_phoenix_pavilion',
    title: '鳳儀亭連環計・父子反目驚城！',
    category: 'negative',
    rarity: 'SSR',
    isNegative: true,
    requiredFigureIds: ['dong_zhuo', 'lu_bu'],
    chronicleTemplate:
      '史載：{year}年，{actorA}在{city}大修郿塢私庫、奢靡無度，竟又與義子{actorB}在鳳儀亭大打出手！方天畫戟直指太師咽喉，滿城百姓躲在門後屏息觀望。',
    choices: [
      {
        id: 'let_lubu_strike',
        label: '暗助 {actorB} 誅殺權奸，沒收郿塢金庫分給百姓！',
        hint: '{actorA} 當場殞命、繁榮 +24、市民民心 +14、安定 +8，但 {actorB} 聲勢暴漲',
        effect: {
          stats: { prosperity: 24, stability: 8, military: 10 },
          killActorRole: 'primary',
          killDeathCause: '鳳儀亭變生肘腋，死於方天畫戟之下',
          citizenMoraleDelta: 14,
          chronicleResult: '長街萬民拍手稱快，郿塢積財散入民間，但手握重兵的飛將軍令朝堂人人自危！',
        },
      },
      {
        id: 'mediate_warlords',
        label: '重金擺宴勸和義父子，穩住西涼軍心',
        hint: '繁榮 -14、武力 +18、安定 -8、兩人反目為宿敵',
        effect: {
          stats: { prosperity: -14, military: 18, stability: -8 },
          setRelationType: 'rival',
          chronicleResult: '表面舉杯言歡，實則暗潮洶湧，西涼鐵騎依舊橫行街頭。',
        },
      },
    ],
  },
  {
    id: 'destiny_white_gate_tower',
    title: '白門樓縛虎・收降或斬無雙飛將？',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['lu_bu', 'cao_cao'],
    chronicleTemplate:
      '史載：{year}年，{actorB}設水計圍困下邳營盤，終將天下無雙的{actorA}綁上白門樓！{actorA}高聲喊道：「明公步軍、布率騎軍，天下何愁不定！」一旁帳下卻傳來「君不見丁原、董卓乎」的低語。',
    choices: [
      {
        id: 'recruit_lubu',
        label: '愛才惜將・鬆綁重用 {actorA} 為先鋒大將！（高風險賭局）',
        hint: '65% 無雙鐵騎效命（武力 +32、結盟）｜35% 反骨再現（武力 -10、安定 -16、成宿敵）',
        effect: {
          gamble: [
            {
              weight: 65,
              outcomeBadge: '🐎 無雙飛將歸心！',
              stats: { military: 32, stability: 6 },
              setRelationType: 'ally',
              chronicleResult: '赤兔馬與青龍偃月旗並肩衝陣，外敵望見「呂」字大旗即潰不成軍！',
            },
            {
              weight: 35,
              outcomeBadge: '⚔️ 飛將夜襲叛走！',
              stats: { military: -10, stability: -16, prosperity: -8 },
              setRelationType: 'rival',
              chronicleResult: '{actorA}夜半劫營反戈一擊，城內軍資受損，白門樓成千古笑談！',
            },
          ],
          chronicleResult: '白門樓上繩索落地！',
        },
      },
      {
        id: 'execute_lubu',
        label: '聽從諫言・斬絕後患，整編精銳騎軍！',
        hint: '{actorA} 伏誅、安定 +16、武力 +14、贈招募 +1',
        effect: {
          stats: { stability: 16, military: 14 },
          killActorRole: 'primary',
          killDeathCause: '白門樓兵敗伏誅',
          grantDraftCharges: 1,
          chronicleResult: '斬草除根之後軍紀肅然，原部騎兵全數收編為虎豹精騎！',
        },
      },
    ],
  },
  {
    id: 'destiny_ming_anti_graft',
    title: '洪武重典反貪與儒家仁政之辯',
    category: 'curated',
    rarity: 'SSR',
    requiredFigureIds: ['zhu_yuanzhang', 'confucius'],
    chronicleTemplate:
      '史載：{year}年，{actorA}查獲糧倉貪墨六十兩，震怒下令酷刑嚴辦並準備連坐全署；{actorB}攔駕拱手諫曰：「道之以政，齊之以刑，民免而無恥；不若以禮義廉恥化之！」',
    choices: [
      {
        id: 'hongwu_anti_graft',
        label: '力行 {actorA} 重典肅貪，把貪官家產發作農民免稅金！',
        hint: '繁榮 +18、市民民心 +12、安定 +8，但官員戰戰兢兢（科技 -6）',
        effect: {
          stats: { prosperity: 18, stability: 8, tech: -6 },
          citizenMoraleDelta: 12,
          setRelationType: 'rival',
          chronicleResult: '官場一時清廉如洗，百姓拍手稱快，但沒人敢輕易提出大膽新點子了。',
        },
      },
      {
        id: 'confucian_ritual_rule',
        label: '折衷 {actorB} 仁政・興辦書院與御史監察雙軌並行！',
        hint: '安定 +16、科技 +12、繁榮 +10、民風→開明、兩人結盟',
        effect: {
          stats: { stability: 16, tech: 12, prosperity: 10 },
          addCivTag: 'enlightened',
          citizenMoraleDelta: 8,
          setRelationType: 'ally',
          chronicleResult: '既有法治威嚴又有書院教化，紙島迎來難得的清明盛治！',
        },
      },
    ],
  },
];

/**
 * 4 Cross-Personality Clash Events (triggered dynamically whenever matching archetypes coexist).
 * Strictly avoids hardcoding any figure's name so every cast feels emergent and fresh.
 */
export const PERSONALITY_CLASH_EVENTS: EventDef[] = [
  {
    id: 'clash_merchant_vs_revolutionary',
    title: '街頭論戰・資本自由 vs 財富重分配！',
    category: 'emergent',
    rarity: 'SR',
    minEra: 2,
    minLivingPop: 2,
    requirePersonalityPair: [['merchant'], ['revolutionary']],
    chronicleTemplate:
      '史載：{year}年，{city}商會代表{actorA}力主減稅招商以擴張稅基，街頭改革者{actorB}則率眾集會要求徵收富人稅改善民居，整條市集吵得不可開交！',
    choices: [
      {
        id: 'favor_merchants',
        label: '支持 {actorA} 的減稅招商路線，衝刺經濟引擎！',
        hint: '繁榮 +18、市民民心 -6、安定 -4',
        effect: {
          stats: { prosperity: 18, stability: -4 },
          citizenMoraleDelta: -6,
          setRelationType: 'rival',
          chronicleResult: '商號紛紛擴建分店，財稅倍增，唯巷弄工人抱怨薪資跟不上物價。',
        },
      },
      {
        id: 'favor_redistribution',
        label: '採納 {actorB} 的民生補貼提案，照顧基層市民！',
        hint: '市民民心 +12、安定 +10、市民 +25 人、繁榮 -10',
        effect: {
          stats: { stability: 10, prosperity: -10 },
          citizenMoraleDelta: 12,
          citizenPopDelta: 25,
          setRelationType: 'rival',
          chronicleResult: '公屋與義學落成，百姓喜氣洋洋，商會則搖頭嘆息利潤變薄。',
        },
      },
    ],
  },
  {
    id: 'clash_visionary_vs_philosopher',
    title: '加速派 vs 人文派・科技走得太快了嗎？',
    category: 'emergent',
    rarity: 'SR',
    minEra: 2,
    minLivingPop: 2,
    requirePersonalityPair: [['visionary', 'scientist'], ['philosopher']],
    chronicleTemplate:
      '史載：{year}年，{actorA}主張放開一切限制全力推進前衛實驗，思想家{actorB}卻在書院敲響警鐘：「若無倫理與民心為錨，再快的船也會觸礁！」',
    choices: [
      {
        id: 'accelerate_tech',
        label: '力挺加速主義！讓 {actorA} 全速衝刺前沿突破',
        hint: '科技 +18、當前科技進度 +25%、安定 -6、民風→前瞻',
        effect: {
          stats: { tech: 18, stability: -6 },
          activeTechBoost: 25,
          addCivTag: 'visionary',
          setRelationType: 'rival',
          chronicleResult: '工坊日夜燈火通明，連串顛覆性發明出爐，街頭則充滿新舊世代的爭執。',
        },
      },
      {
        id: 'ethical_charter',
        label: '制定《紙島科技倫理憲章》，兼顧創新與安定！',
        hint: '科技 +10、安定 +12、市民民心 +8、民風→開明',
        effect: {
          stats: { tech: 10, stability: 12 },
          citizenMoraleDelta: 8,
          addCivTag: 'enlightened',
          setRelationType: 'ally',
          chronicleResult: '理性辯論促成共識，紙島在穩健制度下踏實邁向未來。',
        },
      },
    ],
  },
  {
    id: 'clash_general_vs_merchant',
    title: '軍費大戰商稅・砲彈還是商船？',
    category: 'emergent',
    rarity: 'SR',
    minEra: 2,
    minLivingPop: 2,
    requirePersonalityPair: [['general'], ['merchant']],
    chronicleTemplate:
      '史載：{year}年，{actorA}呈上厚厚一疊整軍預算，警告外敵虎視眈眈；掌握錢袋的{actorB}當場拍桌：「稅率再漲，商船全跑去鄰邦港了，拿什麼養兵！」',
    choices: [
      {
        id: 'fund_military',
        label: '邊防優先！批准 {actorA} 擴軍換裝預算',
        hint: '武力 +20、繁榮 -10、安定 +4',
        effect: {
          stats: { military: 20, prosperity: -10, stability: 4 },
          setRelationType: 'rival',
          chronicleResult: '軍營換上精良裝備，將士士氣大振，商會只能咬牙補繳軍稅。',
        },
      },
      {
        id: 'fund_trade_diplomacy',
        label: '以商養和！採納 {actorB} 方案，用商貿換取外交緩和',
        hint: '繁榮 +18、外交好轉、武力 -6',
        effect: {
          stats: { prosperity: 18, military: -6, stability: 4 },
          diplomacyShift: 'improve',
          setRelationType: 'rival',
          chronicleResult: '商船滿載而歸、鄰邦態度軟化，{actorA}則默默加強日常操練以防萬一。',
        },
      },
    ],
  },
  {
    id: 'clash_poet_vs_ruler',
    title: '街頭諷刺詩抄・禁書還是雅量？',
    category: 'emergent',
    rarity: 'SR',
    minEra: 1,
    minLivingPop: 2,
    requirePersonalityPair: [['poet'], ['ruler']],
    chronicleTemplate:
      '史載：{year}年，{actorA}酒後揮毫寫下一首辛辣諷刺長詩，隔天茶館裡人人傳唱！主政的{actorB}看著抄本眉頭緊鎖，朝堂侍衛已按劍待命。',
    choices: [
      {
        id: 'tolerate_satire',
        label: '展現王者雅量！不僅不禁詩，還賞酒邀 {actorA} 赴宴',
        hint: '市民民心 +12、安定 +8、繁榮 +10、民風→詩意',
        effect: {
          stats: { stability: 8, prosperity: 10 },
          citizenMoraleDelta: 12,
          addCivTag: 'poetic',
          setRelationType: 'ally',
          chronicleResult: '「宰相肚裡能撐船！」美名傳遍四海，紙島茶館文化從此百花齊放。',
        },
      },
      {
        id: 'ban_pamphlets',
        label: '維護統治威嚴・查封詩抄以儆效尤',
        hint: '武力 +10、安定 +6，但市民民心 -10、繁榮 -8',
        effect: {
          stats: { military: 10, stability: 6, prosperity: -8 },
          citizenMoraleDelta: -10,
          setRelationType: 'rival',
          chronicleResult: '街頭一時鴉雀無聲，但暗地流傳的手抄本價格反倒翻了三倍！',
        },
      },
    ],
  },
];

/**
 * Single Source of Truth for ALL 24 Iconic 2-Figure Destiny Events (6 classic + 18 v5.0).
 * Drives:
 * 1) Silent 1.8x destiny partner weight boost in gacha.ts (zero spoiler before discovery!)
 * 2) Unlocked-only "✨ 已知宿命" badge in DraftModal.tsx
 * 3) "✨ 宿命" tab in CodexDrawer.tsx
 */
export const DESTINY_REGISTRY: DestinyEntry[] = [
  // Classic 6
  {
    eventId: 'an_lushan_rebellion',
    title: '安史之亂・漁陽鼙鼓',
    figureIds: ['tang_xuanzong', 'an_lushan'],
    eraHint: 3,
    flavorHint: '盛唐宮闕與邊鎮節度使的宿命變局',
  },
  {
    eventId: 'french_revolution',
    title: '法國大革命・攻佔巴士底',
    figureIds: ['louis_xvi', 'robespierre'],
    eraHint: 4,
    flavorHint: '凡爾賽王冠與革命激進派的對撞',
  },
  {
    eventId: 'red_cliffs_duel',
    title: '赤壁智謀・借東風大對決',
    figureIds: ['zhuge_liang', 'cao_cao'],
    eraHint: 2,
    flavorHint: '羽扇綸巾與亂世奸雄的兵法巔峰',
  },
  {
    eventId: 'empress_vs_khan',
    title: '女皇大戰天可汗・帝國強行分裂！',
    figureIds: ['wu_zetian', 'genghis_khan'],
    eraHint: 3,
    flavorHint: '無字碑女帝與草原大汗的王權碰撞',
  },
  {
    eventId: 'confucian_mohist_debate',
    title: '儒墨大辯論・禮樂仁愛 vs 兼愛非攻',
    figureIds: ['confucius', 'mozi'],
    eraHint: 2,
    flavorHint: '杏壇夫子與機關巧匠的百家爭鳴',
  },
  {
    eventId: 'tesla_vs_musk_patent',
    title: '電流大戰 2.0・特斯拉與馬斯克的世紀官司！',
    figureIds: ['tesla', 'musk'],
    eraHint: 5,
    flavorHint: '交流電先驅與星際狂人的商標交鋒',
  },
  // v5.0 Phase 2 — 18 New Destinies
  {
    eventId: 'destiny_silicon_rivalry',
    title: '矽谷世紀視窗大戰・封閉美學 vs 開放霸權',
    figureIds: ['bill_gates', 'jobs'],
    eraHint: 5,
    flavorHint: '個人電腦時代兩大傳奇教父的正面對決',
  },
  {
    eventId: 'destiny_mars_billionaires',
    title: '火星發射台雙雄競速・獵鷹對決藍色起源',
    figureIds: ['bezos', 'musk'],
    eraHint: 5,
    flavorHint: '電商巨擘與火星狂人的太空軌道競賽',
  },
  {
    eventId: 'destiny_ai_silicon_shield',
    title: '護國神山與萬卡算力・矽島黃金盟約',
    figureIds: ['jensen_huang', 'morris_chang'],
    eraHint: 5,
    flavorHint: '晶圓代工之父與 AI 算力教父的夜市盟約',
  },
  {
    eventId: 'destiny_gpu_turing',
    title: '通用圖靈機的萬倍算力奇蹟',
    figureIds: ['jensen_huang', 'turing'],
    eraHint: 5,
    flavorHint: '計算理論奠基人遇見萬倍平行算力',
  },
  {
    eventId: 'destiny_current_war',
    title: '世紀電流大戰・直流霸主 vs 交流鬼才',
    figureIds: ['edison', 'tesla'],
    eraHint: 4,
    flavorHint: '發明大王與交流電鬼才的經典路線之爭',
  },
  {
    eventId: 'destiny_manhattan_conscience',
    title: '曼哈頓良知抉擇・毀滅之火或和平原子',
    figureIds: ['oppenheimer', 'einstein'],
    eraHint: 5,
    flavorHint: '原子時代兩位物理巨擘的良知分岔路',
  },
  {
    eventId: 'destiny_great_wall_deal',
    title: '史上最宏偉高牆的交易藝術',
    figureIds: ['trump', 'qin_shihuang'],
    eraHint: 2,
    flavorHint: '跨時空兩位愛蓋宏偉高牆的強人會面',
  },
  {
    eventId: 'destiny_iron_lady_strike',
    title: '鐵娘子對決資本論・全島大罷工！',
    figureIds: ['thatcher', 'marx'],
    eraHint: 4,
    flavorHint: '鐵腕自由市場與工運思想的終極碰撞',
  },
  {
    eventId: 'destiny_new_deal_keynes',
    title: '爐邊新政與凱因斯救市奇蹟',
    figureIds: ['fdr', 'keynes'],
    eraHint: 5,
    flavorHint: '大蕭條救星與總體經濟學大師的世紀聯手',
  },
  {
    eventId: 'destiny_channel_standoff',
    title: '英吉利海峽鐵血對峙・永不投降 vs 歐陸霸主',
    figureIds: ['churchill', 'napoleon'],
    eraHint: 4,
    flavorHint: '雪茄戰時首相與歐陸帝皇的跨世兵推',
  },
  {
    eventId: 'destiny_lion_city_law',
    title: '獅城法治與秦國變法論劍',
    figureIds: ['lee_kuan_yew', 'shang_yang'],
    eraHint: 2,
    flavorHint: '現代高效法治與古代法家變法的深度對話',
  },
  {
    eventId: 'destiny_value_vs_macro',
    title: '股神護城河 vs 金融巨鱷狙擊',
    figureIds: ['buffett', 'soros'],
    eraHint: 5,
    flavorHint: '價值長抱大師與宏觀對沖狙擊手的盤中交手',
  },
  {
    eventId: 'destiny_cartoon_chronicle',
    title: '把《將進酒》拍成紙島童話大片！',
    figureIds: ['disney', 'li_bai'],
    eraHint: 3,
    flavorHint: '童話造夢大師與盛唐詩仙的跨界動畫奇想',
  },
  {
    eventId: 'destiny_revolution_purity',
    title: '浪漫游擊與斷頭台的革命辯論',
    figureIds: ['che_guevara', 'robespierre'],
    eraHint: 4,
    flavorHint: '兩代革命理想家的溫柔與鐵血路線分歧',
  },
  {
    eventId: 'destiny_two_oceans',
    title: '東西大航海世紀會師・寶船遇上聖瑪利亞號',
    figureIds: ['columbus', 'zheng_he'],
    eraHint: 3,
    flavorHint: '西洋探險家與七下西洋寶船隊的世紀會師',
  },
  {
    eventId: 'destiny_phoenix_pavilion',
    title: '鳳儀亭連環計・父子反目驚城！',
    figureIds: ['dong_zhuo', 'lu_bu'],
    eraHint: 2,
    flavorHint: '權傾朝野的太師與無雙義子的宮闈反目',
  },
  {
    eventId: 'destiny_white_gate_tower',
    title: '白門樓縛虎・收降或斬無雙飛將？',
    figureIds: ['lu_bu', 'cao_cao'],
    eraHint: 2,
    flavorHint: '白門樓上決定天下第一武將生死的瞬間',
  },
  {
    eventId: 'destiny_ming_anti_graft',
    title: '洪武重典反貪與儒家仁政之辯',
    figureIds: ['zhu_yuanzhang', 'confucius'],
    eraHint: 3,
    flavorHint: '鐵腕肅貪帝王與萬世師表的治國論道',
  },
];

export const DESTINY_EVENT_ID_SET = new Set<string>(
  DESTINY_REGISTRY.map((d) => d.eventId),
);

/**
 * Returns all active destiny pairs involving `candidateFigureId` and a currently living figure,
 * excluding destiny events already triggered in the current run.
 */
export function findMatchingDestiniesForFigure(
  candidateFigureId: string,
  aliveFigureIds: Set<string>,
  triggeredEventIds: string[],
): Array<{ entry: DestinyEntry; partnerId: string }> {
  const triggeredSet = new Set(triggeredEventIds);
  const results: Array<{ entry: DestinyEntry; partnerId: string }> = [];
  for (const entry of DESTINY_REGISTRY) {
    if (triggeredSet.has(entry.eventId)) continue;
    const [a, b] = entry.figureIds;
    if (a === candidateFigureId && aliveFigureIds.has(b)) {
      results.push({ entry, partnerId: b });
    } else if (b === candidateFigureId && aliveFigureIds.has(a)) {
      results.push({ entry, partnerId: a });
    }
  }
  return results;
}
