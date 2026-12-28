# 《紙上歪史》v3.0 設計規格：高危亂世歪史 × 百年跨代傳承（暗流、賭局、腐化、外患與跨代奇觀接力）

- **日期**：2026-12-27
- **目標版本**：v3.0
- **選定路線**：方案 A（高危亂世歪史）＋ 整合「百年跨代工程接力與遺念混種」

---

## 1. 設計意圖（Why）

v2.5 雖然補齊了 9×9 紙島、換裝市民與較悠閒的節奏，但實玩回饋點出兩大核心樂趣缺口：
1. **太順遂、太安全、缺乏出乎意料的人物背刺與黑天鵝意外**（9×9 距離限制讓宿敵難結成、安全護欄過厚、武力無生死檢定、冷卻過長）。
2. **前輩留下的建設與遺念「缺乏跨代延續感」**（例如馬斯克在史前造了木頭火箭，後人不管有沒有收徒都各做各的，木頭火箭永遠停在初代樣貌，徒弟台詞與事件也看不出接棒）。

v3.0 要把這兩股張力一次打通：**一邊是隨時可能背刺、實驗爆炸、昏君殺臣、外敵破城的殘酷亂世；另一邊是橫跨五代古今名人的百年奇觀魔改接力與混種遺志（以及敵對後人企圖拆毀前輩心血的衝突）！**

---

## 2. 目標、非目標與反目標

### 目標（Goals）
- 解放人物關係引擎，讓宿敵、盟友與怨恨在 9×9 島上自然密集生成並推動暗殺與背叛。
- 導入通用的 **透明機率賭局系統 (`gamble`)**，支援單一選項隨機導向不同殘酷或奇蹟結局（含隨機名人遇害／殉職／潛逃、毀建築、推進科技、附加創傷）。
- 新增 **10 則高殘酷「人物 × 人物」與順風腐化黑天鵝事件**（鴻門毒酒、無預警街頭刺殺、革命斷頭台、科學家實驗爆炸、金融泡沫捲款潛逃、桃色私奔、宿敵酒館大和解、盛世貪腐、晚年昏君誅殺功臣、盧德派砸機暴動）。
- 實作 **外患突襲系統 (`FOREIGN_RAID_EVENT`)**：武力值成為生死線，依時代與城防武力動態計算勝敗率，慘敗會毀城、搶錢、戰死名人，並新增第 9 個結局 **《⚔️ 城破亡國》(`conquered_fall`)**。
- 調校殘酷節奏與護欄：全域冷卻 `12 → 7` 年、負面與暗流機率大幅拉高、同時創傷上限放寬至 **3 個**、空庫且無兵時安定歸零直接亡國。

### 非目標（Non-Goals）
- 不拆分雙難度切換（依選定方案 A，高隨機與高殘酷即為核心體驗）。
- 不新增新 `CivScarId`、`CivTag` 或 `PolicyId`（完全複用現有 7 種創傷與 6 種民風）。

### 反目標（Anti-Goals）
- 不可破壞人物性格合理性（聖雄甘地、孔子、南丁格爾等和平聖賢絕不會擔任毒殺或斷頭台主謀）。
- 機率賭局必須在選項提示中**透明標示百分比與風險**，讓玩家是「明知危險仍爽快賭一把」，而非莫名其妙被系統偷襲。

---

## 3. 方案評比與選定（Approaches）

| 方案 | 範圍與取捨 | 結論 |
| :--- | :--- | :--- |
| **方案 A（選定）：全面改版為高危亂世歪史** | 關係解放 + 通用賭局引擎 + 10 則高殘酷人物/腐化事件 + 外患武力生死檢定與亡國結局 + 節奏與創傷護欄重調 | **採用**：最純粹的高隨機、高張力體驗 |
| 方案 B：只做人物暗流（不含外患亡國） | 少了武力生死檢定與真正玩崩的風險 | 未採用 |
| 方案 C：雙難度開關 | 需維護兩套機率與開局 UI 複雜度 | 未採用 |

---

## 4. 詳細系統設計

### 4.1 解放人物關係與暗流引擎（`src/engine/relations.ts`）
- **擴大相遇範圍**：9×9 紙島上，將關係建立距離由 `dist <= 1` 放寬為 **`dist <= 3`**；且若兩位名人屬於 `arePersonalitiesConflicting(a, b)`（例如君主 vs 革命家、雙野心家、歷史死對頭），即使距離 > 3，每年仍有 **`14%`** 機率在城內議政時隔空結怨。
- **提升建立與升溫速度**：
  - 基礎建立機率由 `0.24` 調升至 **`0.34`**（有書院奇觀時 `0.42`）。
  - 既有 `rival` 宿敵關係每年怨恨值 `strength` 自動成長 **`+8`**（若雙方任一人屬於 `IMPERIAL_AUTOCRAT_IDS` 或帶 `revolutionary` 標籤則 **`+12`**），不再必須站在一起才升溫！
- **盟友反目成仇**：當 `state.stats.stability < 45` 或存在 `factional_paranoia` 創傷時，既有的 `ally` 關係每年有 **`8%`** 機率反目轉為 `rival`（寫入高亮日誌：`⚡ 猜忌生變：A 與 B 因政見不合當街反目，昔日盟友化為死敵！`）。

### 4.2 通用高危機率賭局引擎（`src/engine/types.ts` & `src/engine/events.ts`）
在 `EventChoiceEffect` 新增通用欄位：
- `gamble?: EventGambleOutcome[]`：每個結果包含 `weight`（權重）、`outcomeBadge`（例如 `🎯 奇蹟反殺` / `💀 毒發暴斃`）、可選 `stats`、`setRegime`、`addCivTag`、`removeCivTag`、`applyScar`、`destroyAnyBuildingCount`、`killActorRole?: 'primary' | 'secondary' | 'both' | 'random'`、`killDeathCause`、`citizenPopDelta`、`activeTechBoost?: number`（直接對當前研發中科技節點推進進度，上限 99%）、`techProgressPenalty`、`grantDraftCharges`、`setRelationType?: 'ally' | 'rival'`、`raidDefeatDelta?: number`、`chronicleResult`。
- 在 `EventChoiceEffect` 同步擴充非賭局直接效果支援：`killActorRole` 新增 `'both' | 'random'`、`setRelationType?: 'ally' | 'rival'`、`raidDefeatDelta?: number`。
- `applyEventChoice` 擲骰後，將實際擲出的 `outcomeBadge + chronicleResult` 寫入高亮編年史日誌，並透過 `activeToast`（若有殘酷結果如死亡／大爆炸／城破）短暫在舞台頂部閃現結果橫幅（`toastEffect: 'quake'`），讓玩家**立刻看見賭局開獎的爽感或驚嚇**！

### 4.3 10 則全新高殘酷人物暗流與順風腐化事件（`src/data/chaosEvents.ts`）
獨立檔案輸出 `CHAOS_INTRIGUE_EVENTS: EventDef[]`（不更動既有 `CURATED_EVENTS` 18 則與 `V2_EVENTS` 24 則數量，並納入 `ALL_TRACKED_EVENTS` 與 `checkAndTriggerEvents` 負面／暗流池）：

| ID | 標題 | 觸發條件（嚴格過濾人物） | 核心玩法與殘酷度 |
| :--- | :--- | :--- | :--- |
| `hongmen_poison_banquet` | 鴻門毒酒・暗夜殺機！ | 存在在世 `rival`（`strength >= 55`），主謀為 `ambitious`/`ruler`/`general`/`revolutionary`（禁用甘地／孔子／老子／林肯／南丁格爾／佛萊明／神農／華佗） | 🎲 45% 當場反殺主謀 / 55% 受害者毒發暴斃；或翻桌突圍毀房；或醫者銀針驗毒專屬解 |
| `unavoidable_street_assassin` | 街頭死士・無預警行刺！ | `unavoidable: true`；`stability <= 58` 且存在高怨恨宿敵（`strength >= 68`）或 `factional_paranoia` 創傷 | 不可阻止的黑天鵝！🎲 65% 目標名人當場遇刺身亡 / 35% 護衛擋刀驚險生還 |
| `guillotine_terror_purge` | 革命斷頭台・街頭大清洗！ | 城內 ≥ 2 人，主謀為 `robespierre` / `IMPERIAL_AUTOCRAT_IDS`（嚴禁和平派），隨機抓另一位名人上台 | 任其斬首立威 / 🎲 50% 劫法場反押主謀 vs 50% 劫獄失敗兩人雙雙殉難＋毀房 / 重金賄賂保命 |
| `mad_science_explosion` | 瘋狂實驗・失控大爆炸！ | 在世 `scientist` / `visionary`（`einstein`/`curie`/`tesla`/`musk`/`da_vinci`/`newton`/`turing`/`watt`） | 🎲 超頻賭局：30% 奇蹟推進當前科技 +35% / 45% 炸毀 2 棟建築＋`quake_ruins` / **25% 科學家當場殉職炸飛！**；或緊急斷電止損 |
| `merchant_bubble_crash` | 鬱金香狂熱・金融泡沫崩盤！ | `prosperity >= 85`，在世 `merchant`/`hedonist` | 🎲 印鈔托市：35% 奇蹟大賺 / **65% 徹底崩盤繁榮 -45＋`credit_collapse`＋該商人連夜捲款潛逃退場！**；或直接破產清算 |
| `scandalous_elopement` | 月下私奔・曠世桃色緋聞！ | 城內 ≥ 3 位在世名人（其中至少 1 位帶 `poet`/`hedonist`/`visionary`） | 祝福兩人雙雙私奔退場（繁榮+20・詩意民風）；或 🎲 港口攔截：55% 強押回城反目成仇 / 45% 攔截失敗連官船都被開走！ |
| `tavern_rival_truce` | 酒館買醉・宿敵世紀大和解！ | 存在在世 `rival` 雙方 | 讓兩人喝到天亮化敵為友（`setRelationType: 'ally'`＋全數值大漲）；或 🎲 灌酒套秘辛（50% 科技 +28 / 50% 酒醒砸店毀建築） |
| `golden_age_corruption` | 盛世腐化・權臣貪墨大案！ | **順風腐化**：`prosperity >= 115 && stability >= 70 && era >= 2` | 鐵腕抄家（繁榮 -25・附`factional_paranoia`）/ 縱容分羹（民風→奢靡 `decadent`・安定 -16）/ 🎲 密派欽差暗查（50% 抄回巨款 / **50% 欽差遇害隨機死 1 位名人！**） |
| `aging_tyrant_paranoia` | 晚年昏君・多疑誅殺功臣！ | **長治黑化**：`monarchy`/`feudal` 下有 `ruler` 在城滿 **20 年**（或 `age >= 55`）且另有在世名人 | 處死功臣保皇權 / 🎲 宮廷兵變廢黜昏君（55% 成功翻轉共和 / 45% 失敗功臣遇害＋毀房）/ 連夜護送逃亡流放 |
| `luddite_machine_smash` | 工業狂潮・盧德派砸機暴動！ | **科技反噬**：`era >= 3 && tech >= 130` 且城內有 `workshop` | 🎲 強硬鎮壓（50% 保住工坊但掉安定與人口 / 50% 燒毀 2 座建築＋研發倒退 12%＋`war_ravaged`）/ 讓步補貼停工 |

### 4.4 外患入侵系統（武力生死線）與新結局《⚔️ 城破亡國》
- `CityState` 新增向後相容欄位：`lastRaidYear: number`（初始 `0`）、`raidDefeats: number`（初始 `0`）。
- **觸發規則（`src/engine/raids.ts` + `simulation.ts`）**：
  - `year >= 16`、距上次外患 ≥ **20 年**（初次為 `year >= 16`）、`!activeEvent`、`!pendingEndingOffer`、`(eventCooldowns.__global ?? 0) <= 3`、`options?.allowRegularEvents !== false` 時，每年 `22%` 機率觸發（距上次滿 26 年必觸發）。
  - 依當前時代動態組裝敵軍名稱與戰力門檻：
    - Era 1：`蠻族掠奪隊`（戰力 `14`）
    - Era 2：`草原鐵騎先鋒`（戰力 `32`）
    - Era 3：`海上倭寇艦隊`（戰力 `60`）
    - Era 4：`列強鐵甲砲艦`（戰力 `95`）
    - Era 5：`軌道駭客與星際傭兵`（戰力 `135`）
  - 選項依 `state.stats.military` vs `enemyPower` 即時計算透明勝率：
    1. **全軍迎戰死守城池！**：
       - `mil >= enemyPower * 1.15` → 🎲 85% 大捷 / 15% 慘勝毀 1 房
       - `mil >= enemyPower * 0.75` → 🎲 50% 苦戰擊退 / 50% 防線潰敗（毀 2 房・繁榮 -32・安定 -18・隨機 1 位名人戰死・`war_ravaged`）
       - `mil < enemyPower * 0.75` → 🎲 15% 奇蹟守城 / **85% 城破慘敗**（毀 2 房・繁榮 -40・安定 -24・人口 -75・隨機 1 位名人戰死或被擄・`war_ravaged`・`raidDefeatDelta: +1`）
    2. **割地賠款求和保命**：繁榮 `-Math.max(15, Math.round(prosperity * 0.35))`、安定 `-14`、人口 `-25`（避免名人戰死與城破計次）。
    3. **（名將專屬：`zhuge_liang` / `napoleon` / `caesar` / `genghis_khan` / `alexander` / `joan_of_arc` / `mozi`）奇襲破陣反殺敵軍！**：🎲 75% 以寡擊眾大捷 / 25% 血戰守住但安定 -8。
- **新結局 `conquered_fall`（`src/data/endings.ts`，總結局數 `8 → 9`）**：
  - 標題：`城破亡國`；副標：`武備廢弛、強敵壓境，紙上江山一夜易主`；印章：`城破國亡`；`isVictory: false`。
  - 觸發條件：每次外患事件記錄 `raidDefeats` 後，若 `raidDefeats >= 3` 或（本次剛發生城破慘敗且 `stability <= 15`）或（本次剛發生城破慘敗且剩餘建築 ≤ 1 棟），直接結算 `completedEndingId = 'conquered_fall'`！

### 4.5 殘酷平衡與節奏解鎖（`events.ts`, `simulation.ts`, `App.tsx`）
- `GLOBAL_EVENT_COOLDOWN_YEARS`：`12 → 7`（`events.ts`），讓事件節奏在 1.8 秒／年下依然熱鬧緊湊。
- `MIN_EVENT_REAL_MS`：`10000 → 7000`（`App.tsx`）。
- `checkAndTriggerEvents` 負面／暗流事件基礎機率由 `0.09 → 0.22`（宿敵暗流類 `0.32`），讓每局都能切身感受到危機與意外。
- **創傷上限**：`activeScars` 同時上限由 `2 → 3`，創傷倍率保底由 `0.45 → 0.38`。
- **安定歸零殘酷化**：`stability <= 0` 時，僅當 `prosperity >= 40 || military >= 25` 才觸發一次性《王朝末日危機》搶救；若國庫與軍備同時枯竭（`prosperity < 40 && military < 25`），直接觸發 `dynasty_collapse` 亡國！

### 4.6 百年跨代工程接力與遺念混種系統（`src/engine/relay.ts`）

#### A. 可跨代演進奇觀（`BuildingInstance` 擴充欄位）
在 `BuildingInstance` 新增可選向後相容欄位：
- `relayStage?: 1 | 2 | 3;`（初代預設 `1`，最高跨代升級至 `3` 階）
- `relayHistory?: string[];`（記錄歷代接棒改造者，例如 `['馬斯克（石造木頭火箭）', '達文西（火藥齒輪飛箭塔）', '瓦特（蒸汽星艦試驗台）']`，於 `InspectorSheet` 建築詳情顯示完整百年傳承名單！）
- **地圖視覺演進（`drawBuildings.ts`）**：當奇觀 `relayStage === 2` 或 `3` 時，在地圖上疊加醒目的像素升級徽記（2 階銀星框＋工坊火花，3 階黃金皇冠光暈＋動態星塵，若為 `stone_rocket` 升級至 3 階更直接切換渲染為 `starship_pad` 造型！），且每次升級觸發 `popAnim = 0` 金色翻建特效。
- **被動產出強化**：奇觀於 `simulation.ts` 提供的被動屬性加成隨接力階數提升（Stage 1 = `1.0×`、Stage 2 = `1.45×`、Stage 3 = `1.9×`）。

#### B. 5 條經典奇觀演進路線＋全奇觀通用接力
- `stone_rocket`（馬斯克木頭火箭）→ Stage 2 `火藥齒輪飛箭塔` → Stage 3 `蒸汽星艦試驗台`（若在 Era 5 完成 Stage 3，額外推進 `liquid_rocketry` 進度 +30%！）
- `terracotta_army`（紙藝兵馬俑陣）→ Stage 2 `發條機關陶俑團` → Stage 3 `蒸汽裝甲機兵陣`
- `grand_library` / `academy_gate`（藏書閣／書院）→ Stage 2 `活字百科學府` → Stage 3 `量子圖靈資料中心`
- `guanghan_pavilion`（醉月梨園閣）→ Stage 2 `萬國吟詩霓虹閣` → Stage 3 `全息星光詩酒城`
- `penicillin_clinic`（青黴素百草館）→ Stage 2 `無菌手術總院` → Stage 3 `基因生命方舟`
- **其餘奇觀**：通用演進為 `二代目・{原名}（{接棒人}改裝）`（Stage 2）與 `百年傳奇・{原名}`（Stage 3）。

#### C. 傳人遺念「混種街頭台詞」
- 當在世人物擁有 `fig.inheritedTag`（承襲自 `fig.inheritedFromName`）時，在 `simulation.ts` 產生泡泡時有 **40% 機率** 說出結合「前輩遺念 × 後人性格」的跨界爆笑台詞（例如繼承 `starship_dream`：「承{前輩}遺志，我也要造能上天的玩意！」；繼承 `imperial_unity`：「承{前輩}遺願，全城通通統一規格！」；繼承 `poetic_spirit`：「受{前輩}薰陶，今天先寫三首詩再幹活！」）。

#### D. 2 則跨代接力與破壞事件（加入 `CHAOS_INTRIGUE_EVENTS`）
1. **《百年接棒・續寫先賢未竟大業！》（`legacy_wonder_relay`，可重複，冷卻 16 年）**
   - 觸發條件：城內存在 `kind === 'wonder'` 且 `eraBuilt < state.era` 且 `(relayStage ?? 1) < 3` 的奇觀，且城內有不同於原建造者的在世名人（若同時存在帶 `inheritedTag` 的傳人則優先擔任 `{actorA}`！）。
   - 選項：
     - **忠實接棒・以當代技術升級前輩奇觀！**：`upgradeWonderRelay: true`（原地升階＋改名＋寫入 `relayHistory`）、科技 `+18`、繁榮 `+14`、安定 `+8`。
     - **🎲 跨界魔改大豪賭！**（用後人專長暴力魔改）：55% 跨界神作（升階＋科技 `+30`・繁榮 `+24`・武力 `+14`・民風→狂想） / **45% 魔改過頭炸毀半壁**（不升階・毀建築 1 座・繁榮 `-22`・安定 `-14`・附 `quake_ruins`）。
     - **拆舊換新・變賣零件補貼國庫**：不升級，繁榮 `+24`、招募進度 `+30%`。
2. **《拆毀前朝妖塔・後世反對派砸遺產！》（`hostile_legacy_sabotage`，負面可重複，冷卻 24 年）**
   - 觸發條件：城內至少有 1 座奇觀（`kind === 'wonder'`），且城內存在野心家／迷信民風／或安定 `< 58`（破壞主謀避開和平聖賢）。
   - 選項：
     - **🎲 派兵死守前輩百年心血！**：60% 擊退暴徒保住奇觀（安定 `+10`、武力 `+10`） / **40% 衝突失控（毀 1 棟周圍建築・安定 `-16`・附 `factional_paranoia`）**。
     - **忍痛妥協・任其焚毀前朝奇觀！**：`destroyTargetWonder: true`（真的從地圖與 `wondersBuilt` 移除該奇觀，百年傳承斷裂！）、安定 `+10`、武力 `+10`。

---

## 5. 交由實作者決定的細節（Left to Builder）
- `EventDef` 支援可選 `requireAnyRival?: { minStrength?: number }` 條件，讓鴻門毒酒、街頭死士、宿敵大和解可乾淨複用 `findActorsForEvent`。
- 賭局開獎時若觸發死亡／毀房／城破，透過 `activeToast` 顯示 4 秒結果快報（帶震動特效 `quake`），不額外彈出第二層阻斷視窗。
- 同步更新既有測試中對應的新常數（`ENDINGS` 長度 8→9、`activeScars` 上限 2→3）。

---

## 6. 驗證標準
- 新增 `src/engine/__tests__/chaosAndRaids.test.ts` 覆蓋：
  1. 9×9 擴大相遇距離（`dist <= 3`）、隔空結怨、宿敵怨恨自動升溫與低安定盟友反目。
  2. 通用 `gamble` 骰子引擎（各分支權重、隨機/單人/雙人死亡＋遺碑傳承、科技進度推進、宿敵轉盟友）。
  3. 10 則高殘酷事件人物過濾（確認甘地／孔子絕不當毒殺或斷頭台主謀）與觸發條件（盛世腐化、晚年昏君、科學家殉職）。
  4. 外患入侵武力動態勝率、城破 `raidDefeats` 累積與 `conquered_fall` 結局觸發。
  5. 3 創傷上限與空庫無兵安定歸零直接亡國。
  6. 跨代奇觀演進（如 `stone_rocket` Stage 1→2→3＋`relayHistory`＋被動加成提升）、傳人遺念混種台詞，以及敵對後人拆毀奇觀事件。
- 全部單元測試、`tsc -b && vite build` 與 `npm run build:single` 零錯誤通過，推送 GitHub Pages 驗證上線。
