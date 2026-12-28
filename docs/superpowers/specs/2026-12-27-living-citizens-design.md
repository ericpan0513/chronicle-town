# 《紙上歪史》v2.5 設計規格：活起來的市民生態、9×9 紙島、民選領袖與節奏重調

- **日期**：2026-12-27
- **目標版本**：v2.5
- **選定路線**：方案 A（活起來的市民生態）

---

## 1. 設計意圖（Why）

目前《紙上歪史》的 7×7 紙島舞台上只有抽到的歷史名人走動，「百姓」只存在於事件文字與安定數值裡，少了真正的市井溫度；同時 1x 每 0.9 秒就過 1 年（4x 更是 0.225 秒/年），節奏過快導致玩家難以欣賞 HD-2D 像素建築演進、人物互動與街頭泡泡。

本次更新要達成三個核心感受：
1. **看得見的市井演化**：擴大紙島為 9×9，讓一群隨時代、科技、民風與災厄即時換裝與表態的一般像素市民在街上生活。
2. **有感的底層政治與自發力量**：市民不只是裝飾——他們會依民風與國策對城內領袖進行投票選舉、在平時自發旁聽研發／蓋屋／舉賢，並在被壓榨時發起底層陳情或全城罷市。
3. **從容可觀賞的遊戲節奏**：放慢時間流速並收斂失控的高倍速，讓玩家在手機直立螢幕上能真正「看戲＋決策」。

---

## 2. 目標、非目標與反目標

### 目標（Goals）
- 紙島由 `7×7` 擴充至 `9×9`，手機直立螢幕（390×844）維持一屏清晰可見、不需捲動即可點擊任何建築與名人。
- 畫面上出現 6～22 位離屏快取像素市民（代表城內數百至數萬人口），外觀與道具隨時代、科技、民風與瘟疫／戰亂創傷動態演變，並會向名人圍觀、沿路散步、冒出精簡街頭反應泡泡。
- 導入輕量化「市民人口 (`citizenPop`)」與「民心回饋」，人口多寡會溫和影響繁榮與研發基準倍率（不破壞既有的 5 時代平衡）。
- 實作 **《紙島市民大選》**：當城內出現 2 位以上合適領袖時，市民依當下民風與國策投票，產生具備視覺光環與執政加成的「民選執政領袖 (`electedLeaderUid`)」。
- 實作 **庶民自發行為**（街頭旁聽推進研發、自建民房、草莽舉賢加速招募）與 **2 則底層陳情／罷市事件**。
- 調整時間節奏為 **1.8 秒／年（1x）**，並將倍速列精簡為 **`⏸ 暫停 / ▶ 1x 悠閒 / ⏩ 2x 加速`**。

### 非目標（Non-Goals）
- 不做《模擬城市》式的農／工／商／學四階層獨立滿意度滑條或稅率微調介面。
- 一般市民**不可逐一點選打開獨立人物面板**（點選命中優先權仍歸歷史名人、建築與先賢遺碑，保持手機單手操作順暢）。
- 不新增額外頂部 HUD 長條，避免擠壓手機舞台高度（人口數據輕量融入現有 HUD／政體面板）。

### 反目標（Anti-Goals）
- 市民不可在視覺上淹沒歷史名人（必須透過明顯比例差、無木底座、無名牌做出清晰主從分層）。
- 市民渲染不可拖慢 60fps Canvas 效能（必須離屏快取，且市民微移動由 Canvas controller 處理，絕不每幀觸發 React state re-render）。
- 選舉與陳情不可造成事件彈窗疲勞（嚴格遵守冷卻與全域事件節流）。

---

## 3. 方案評比與選定（Approaches）

| 方案 | 範圍與取捨 | 結論 |
| :--- | :--- | :--- |
| **方案 A（選定）：活起來的市民生態** | 9×9 紙島 + 動態演變像素百姓 + 輕量人口回饋 + 雙領袖市民選舉（含執政光環）+ 庶民自發突破／底層陳情 + 降速重調 | **採用**：兼顧視覺溫度、底層政治張力與手機操作輕量化 |
| 方案 B：輕量氛圍＋選舉版 | 9×9 紙島 + 換裝市民 + 選舉 + 降速，無人口回饋與庶民自發事件 | 未採用：百姓與文明數值脫鉤，缺少「自發性」玩法感 |
| 方案 C：四階層政治模擬 | 在方案 A 之外拆出農工商學四階層獨立條與票倉 | 未採用：手機直立螢幕 UI 負擔過重，偏離輕巧歪史定位 |

**設計者預先拍板項目（可於核准時微調）**：
- **節奏方案（採用提案 1）**：1x = `1800ms / 年`，倍速列改為 `0 | 1 | 2`（移除 `4x`；2x = `900ms / 年`，相當於舊版 1x 速度）。
- **選舉任期與專制互動**：每 22 年（或現任民選領袖辭世／遭流放時）可重選；君主專制／藩鎮割據政體在選舉事件中提供額外「沒收選舉・欽定統治」選項，而共和與無君公社則強制依民意或護盤結算。

---

## 4. 詳細系統設計

### 4.1 擴大 `9×9` 浮空紙島（`GRID_SIZE = 9`）
- 新增共用常數 `GRID_SIZE = 9` 與 `GRID_CENTER = 4`（置於 `src/engine/types.ts` 或 `src/engine/constants.ts`）。
- 需同步改用常數而非硬編碼 `7` / `6` / `3` 的位置：
  - `src/renderer/isoMath.ts`：`computeIsoViewport` 預設 `gridSize = GRID_SIZE`，`hitTestEntity` 遺碑座標改用 `vp.gridSize - 0.75`。
  - `src/renderer/townCanvas.ts`：傳入 `GRID_SIZE`。
  - `src/renderer/drawIsland.ts`：十字石板路改為 `gx === mid || gy === mid`（`mid = Math.floor(n / 2) = 4`）；角落像素樹與灌木改以 `0` 與 `n - 1` 動態定位；先賢遺碑沿 `y = n - 0.75` 排列。
  - `src/engine/simulation.ts`：初始營火置於 `(4, 4)`、初始民居置於 `(3, 3)`；人物移動邊界 `0 .. GRID_SIZE - 1`；建築上限調整為 `maxBuildings = 6 + state.era * 4`（從 Era 1 的 10 棟一路成長至 Era 5 的 26 棟，讓 9×9 紙島視覺飽滿而不擁擠）。
  - `src/engine/events.ts` (`findFreeBuildTile`) 與 `src/engine/gacha.ts` (出生格搜尋)：改遍歷 `0 .. GRID_SIZE - 1`。
- **等角縮放比例微調**：在 390px 手機寬度下，9×9 的 `tileW` 約為 `38px`（原 7×7 約 `49px`）。`drawBuildings.ts` 與 `drawStandee.ts` 應引入以 `vp.tileW / 48` 為基準的平緩縮放係數（`clamp(0.78, 1.0, vp.tileW / 46)`），確保 9×9 畫面建築與名人依然立體清晰且互不遮擋。

### 4.2 活起來的一般像素市民（視覺＋輕量人口模型）

#### A. 引擎層狀態（`CityState` 新增欄位）
- `citizenPop: number`：城市百姓總人口數（起始值 `120`，每年依民居數、時代上限、繁榮、安定與創傷平滑成長或流失；戰火／瘟疫創傷期間會出現小幅人口流失）。
- `electedLeaderUid: string | null`：現任民選執政領袖的 `FigureInstance.uid`（辭世或流放時自動清空）。
- `lastElectionYear: number`：上次市民大選年份（起始 `0`，控制 22 年重選間隔）。
- `lastCitizenSparkYear: number`：上次庶民自發小事件年份（起始 `0`，至少間隔 6 年避免洗版）。
- 既有存檔／初始狀態向後相容：若欄位缺漏給予安全預設值。

#### B. 人口與民心對遊戲的實質回饋（溫和護欄）
- **人口上限參考**：`popTarget = 120 + era * 180 + housingCount * 95 + prosperity * 1.4`（隨時代可從百人部落成長為數千至萬人都市）。
- **年度人口變化**：
  - 安定 ≥ 55 時穩步朝目標人口靠攏（每年 +3%～+8%）；
  - 安定 < 35 或城內存在 `war_ravaged` / `plague_shadow` / `volcanic_winter` / `quake_ruins` 創傷時流失（-3%～-6%/年，保底不低於 40 人；不額外新增 `CivScarId`，完全複用現有創傷系統）。
- **人口活力倍率 (`getCitizenVitalityMultiplier(state)`)**：
  - 比較實際 `citizenPop` 與當前時代基準人口（`eraBaseline = 100 + era * 160`），產出限幅在 **`[0.85, 1.15]`** 的乘數：
    - 疊加至年度繁榮產出與科技節點研發速度（上限與既有 `governance.ts` 護欄一致，絕不導致失控暴衝或死鎖）。
- **HUD 顯示（零膨脹）**：
  - 在 `TopHud.tsx` 的現有統計列或政體膠囊旁顯示精簡人口數（例如 `👥 1.2k` 或 `👥 340`），點擊政體膠囊開啟的 `GovernanceModal.tsx` 內新增一個精簡「市井民情」小卡，顯示：總人口、活力倍率（如 `1.08×`）、現任民選領袖（若有）與民心狀態（安居樂業／平穩／騷動）。

#### C. 像素市民精靈與街頭行為（`src/renderer/pixelCitizens.ts` + `townCanvas.ts`）
- **尺寸與主從分層**：
  - 單隻市民尺寸 **`20×28`**（歷史名人為 `32×44`），**不畫木底座、不畫名牌**，僅有淡腳底陰影與 2 幀輕快小碎步動畫，視覺上立刻與名人拉開層次。
- **動態外觀矩陣（全數走 `getCachedPixelSprite` 離屏快取）**：
  - **5 時代服裝**：
    - Era 1 史前：獸皮披肩＋束髮
    - Era 2 古典：麻布直裾長袍＋頭巾
    - Era 3 帝國盛世：唐宋寬袖交領＋斗笠／髮髻
    - Era 4 工業蒸汽：工人鴨舌帽／背心／維多利亞小禮帽
    - Era 5 現代資訊：連帽 T 恤／西裝外套／背包
  - **4 種街頭身分（比例依城內建築、科技與民風動態配置）**：
    - `folk`（一般百姓）：基本生活裝
    - `worker`（工匠農民，有 `workshop` 或 `housing >= 2` 時增加）：手持時代工具（石斧→鋤頭→木槌→扳手→平板）
    - `scholar`（市民書生，解鎖 `writing_chronicles` 或有 `academy` / `enlightened` 時增加）：手持書卷／竹簡／線裝書／報紙／智慧型手機
    - `militia`（鄉勇巡警，有 `barracks` 或 `martial` 時增加）：手持木矛／青銅盾／長戟／步槍／現代警徽
  - **情境覆蓋層**：
    - 城內有 `plague_shadow` 創傷 → 市民自動戴上像素鳥嘴面具（Era 1–4）或白色口罩（Era 5）！
    - 城內有 `poetic` 民風 → 部分 `folk` 改持摺扇。
    - 城內有 `superstitious` 民風 → 部分 `folk` 手持香火／符幡。
- **畫布側獨立微模擬（不進 React State）**：
  - 可視市民數量：`clamp(6, 22, Math.round(5 + era * 2 + housingCount * 1.3 + (stability - 50) * 0.08 - activeScars.length * 2))`。
  - 市民在 9×9 網格（偏愛十字道路 `gx === 4` / `gy === 4` 與建築周邊空地）平滑踱步；偶爾走向附近正在活動的歷史名人旁駐足「旁聽」2～3 秒。
  - **街頭反應泡泡**：每 5～8 秒最多同時顯示 **1 個**小號半透明市民泡泡（低優先度，若與名人泡泡距離 < 72px 則自動避讓），內容依當前時代、民選領袖、現行國策、民風或創傷動態挑選（例如：「聽說{elected}大人要辦大選了！」「快看那棟新大樓！」「這稅收也太重了吧…」「大家快戴好口罩！」）。

### 4.3 市民選舉系統（`CITY_ELECTION_EVENT` 與民選領袖光環）

#### A. 觸發條件與冷卻規格（設計者拍板）
- `state.era >= 2`、`state.regime !== 'divided'`（分裂內戰期間不辦選舉，須先統一）
- `state.stats.stability > 0`、`!state.activeEvent`、`!state.pendingEndingOffer`
- **節流護欄**：須同時滿足 `options?.allowRegularEvents !== false` 且 `(state.eventCooldowns['__global'] ?? 0) <= 4`（與史詩雙人事件同級喘息窗，避免緊接上一則事件連環跳窗）；選舉結算後寫入 `lastElectionYear = state.year` 並僅設 `__global = 6`（短暫喘息，不鎖死後續 12 年歷史事件）。
- **任期與補選間隔**：
  - 若現任 `electedLeaderUid` 仍在世：須距 `lastElectionYear >= 22` 年才辦換屆改選。
  - 若目前無在世民選領袖（初次或前任辭世／政變下台）：須距 `lastElectionYear >= 10` 年（初次選舉 `lastElectionYear === 0` 則達 Era 2 即可觸發）。
- **各政體候選人資格（含零君主公社與科技統治）**：
  - `monarchy` / `feudal` / `tribal`：須城內有 **2 位以上 `'ruler'`**（如 秦始皇 vs 凱撒大帝、武則天 vs 拿破崙）。
  - `republic` / `anarchy_commune` / `merchant_league`：優先納入 `'ruler'`，不足時由 `'philosopher'` / `'revolutionary'` / `'merchant'` 補齊（**允許 0 位君主＋2 位民間賢哲／商紳參選**，例如在無君公社中由 孔子 vs 馬克思、甘地 vs 梅第奇 競選「公社執政代表」，且不破壞無君公社的無君計時）。
  - `technocracy`：允許 `'scientist'` / `'visionary'` / `'ruler'` 參選（如 愛因斯坦 vs 圖靈、馬斯克 vs 達文西）。

#### B. 民意計票模型（全數採用現有 `CivTag` / `PolicyId` / `RegimeTag`，透明可預期）
對前 2 位候選人 `A` 與 `B` 各自計算市民支持權重：
- 基礎票：候選人 `stability + prosperity + tech * 0.5`
- 民風加權（對應現有 `CivTag`）：
  - `martial`：候選人 `military * 1.4` 加分
  - `enlightened` / `visionary`：候選人 `tech * 1.3` 與 `'philosopher'` / `'scientist'` / `'visionary'` 標籤加分
  - `poetic` / `decadent`：候選人 `prosperity * 1.2` 與 `'poet'` / `'hedonist'` 標籤加分
  - `superstitious`：`'ruler'` / `'ambitious'` 權威形象加分
- 政體與現行國策加權（對應現有 `RegimeTag` 與 `PolicyId`）：
  - `merchant_league` 或啟用 `free_trade_port` / `private_land_deed`：偏好 `prosperity` 與 `'merchant'`
  - `republic` / `anarchy_commune` 或啟用 `free_press_charter` / `eight_hour_labor_law` / `compute_tax_ubi`：偏好 `'philosopher'` / `'revolutionary'` / `'medical'`
  - `monarchy` / `feudal` 或啟用 `salt_iron_monopoly` / `strict_sea_ban` / `tariff_protection_wall`：偏好 `'ruler'` / `'general'` / `'ambitious'`
  - `technocracy`：偏好 `'scientist'` / `'visionary'`
- 換算為易讀得票率（限幅 32%～68% 避免無趣一面倒），並產生一句白話開票理由（例如「城內尚武民風與鹽鐵官營體制，讓市民多數倒向【秦始皇】」），直接顯示在事件卡正文裡！

#### C. 選舉事件選項（動態代入勝選者 `{actorA}` 與亞軍 `{actorB}`）
1. **順應民意・擁戴 {actorA} 就任民選領袖（得票勝出）**：
   - `setElectedLeaderRole: 'primary'`、`stability +10`、`prosperity +10`、`tech +6`
   - 若落選者 `{actorB}` 屬於 `IMPERIAL_AUTOCRAT_IDS`，史書記一筆其心懷不服並加深兩人 `rival` 關係張力（為後續強人復辟／雙雄內戰埋伏筆！）。
2. **暗中運作・力挺 {actorB} 爆冷翻盤！**：
   - `setElectedLeaderRole: 'secondary'`、`stability -10`、`prosperity -6`、`military +8`（市民私下議論作票，但玩家可硬保自己想扶持的領袖！）。
3. **（專制政體專屬：`monarchy` / `feudal`）沒收選票・宣布欽定統治！**：
   - `unlockCondition: { regimes: ['monarchy', 'feudal'] }`
   - 取消民選領袖（`clearElectedLeader: true`）、`military +12`、`stability -12`、`citizenPopDelta: -30`，展現專制對抗民意的代價。

#### D. 民選領袖光環與政變失效規則（設計者拍板）
- 只要 `electedLeaderUid` 指向的人物仍在世：
  - **地圖與詳情視覺**：人物名牌前加金色小徽章 `★`，詳情頁顯示「🏅 現任民選領袖」。
  - **數值加成**：年度安定 `+0.25/年`、研發速度 `+8%`、繁榮 `+6%`，並計入 `governance.ts` 統一護欄。
- **自動失效時機**：
  - 民選領袖老死、遇刺或遭流放；
  - 發生政體劇變或政變（任何事件將 `regime` 翻轉為 `divided`，或由 `FORCED_IMPERIAL_COUP_EVENT`、`STRONGMAN_RESTORATION_CRISIS_EVENT` 擁立稱帝、`french_revolution`、`an_lushan_rebellion` 導致政權更迭時），自動清空 `electedLeaderUid = null` 並寫入編年史註記。

### 4.4 庶民自發行為與底層陳情事件

#### A. 非阻塞式「庶民自發小火花」（`tickYear` 內執行，冷卻 ≥ 6 年）
當 `livingFigures.length > 0`、`citizenPop >= 140`、`stability >= 45` 且距上次自發火花 ≥ 6 年時，每年有 `15%` 機率自動觸發以下三者之一（直接寫入編年史高亮日誌，不彈視窗打斷節奏）：
1. **街坊旁聽頓悟**（若有正在研發中的科技節點）：市民長期旁聽名家論道，幫當前節點直接推進 **`+7%` 研發進度**。
2. **百姓自築新居**（若建築未達上限且有空地）：市民自發於空地蓋起 1 棟當前時代的 `housing`（建造者顯示為 `城中百姓`），`citizenPop += 25`。
3. **草莽聯名舉賢**（若 `draftCharges === 0`）：百姓奔走舉薦奇才，`draftProgress += 20`（若滿 100 則立刻獲得 1 次招募）。

#### B. 2 則底層陳情／抗爭事件（加入 `EMERGENT_EVENTS` / `NEGATIVE_EVENTS`，走既有事件冷卻系統）
1. **《街頭聯署・市民興學減稅陳情》（`citizen_petition_reform`，可重複）**
   - 觸發條件：`era >= 2`、`citizenPop >= 180`、非 `emptyTownYears > 0`。
   - 選項：
     - **答應減稅興學**：`prosperity -10`、`stability +14`、`tech +12`、`citizenPopDelta: +45`、`addCivTag: 'enlightened'`。
     - **以公庫吃緊婉拒**：`prosperity +14`、`stability -10`、`citizenPopDelta: -30`。
     - **（人物專屬：`adam_smith` / `keynes` / `wang_anshi` / `lorenzo_medici`）推出公私合營與市集減免方案**：`prosperity +16`、`stability +12`、`tech +8`、`citizenPopDelta: +55`。
2. **《全城罷市・底層庶民抗議！》（`citizen_general_strike`，負面可重複）**
   - 觸發條件：`era >= 2`、`stability <= 45`、`citizenPop >= 150`、非 `anarchy_commune`。
   - 選項：
     - **退讓妥協・發放賑濟安撫民心**：`prosperity -18`、`stability +16`、`citizenPopDelta: +20`。
     - **派兵強行驅散開市**：`military +8`、`stability -14`、`citizenPopDelta: -60`、附加創傷【🗡️ 派系猜忌】。
     - **（人物專屬：`gandhi` / `lincoln` / `marx` / `confucius`）親赴街頭對話簽訂市民公約**：`stability +20`、`tech +10`、`prosperity +6`、`addCivTag: 'enlightened'`、`citizenPopDelta: +35`。

### 4.5 遊戲節奏重調（`App.tsx` & `BottomBook.tsx`）
- `SpeedSetting` 型別改為 `0 | 1 | 2`（移除 `4`）。
- 時間間隔公式改為：
  - `1x`（悠閒觀賞）：**`1800ms / 年`**（原 `900ms` 放慢一倍）。
  - `2x`（快速推進）：**`900ms / 年`**（原 `450ms` 放慢一倍，避免飛速跳年）。
- 底部按鈕標籤更新為：`⏸ 暫停`、`▶ 1x 悠閒`、`⏩ 2x 加速`。
- 天災慢鏡（`slowMoActive`）在 `2x` 下依然會自動暫時降回 `1x` 3 秒，讓玩家有時間閱讀天災快報。
- 節流常數 `MIN_EVENT_REAL_MS` 調整為 `10000ms`（10 秒），搭配較慢年份流速，每場事件之間有充分時間觀察小鎮與市民生活。

---

## 5. 交由實作者決定的細節（Left to Builder）
- 市民像素調色盤細節、步速微調、各時代街頭泡泡具體文案詞庫（至少每情境 3～4 句繁中幽默口語）。
- `citizenPop` 的數字格式化函式（小於 1000 顯示整數、≥ 1000 顯示 `1.2k`）。
- 測試檔案拆分與既有測試對 `GRID_SIZE = 9` / `SpeedSetting` 的對應更新。

---

## 6. 驗證標準
- 全部現有測試更新並通過，新增市民系統單元測試涵蓋：
  1. `9×9` 座標投影、邊界移動、建築放置與遺碑點擊命中測試。
  2. 人口增長、災厄流失與 `[0.85, 1.15]` 活力倍率護欄測試。
  3. 市民選舉觸發、民風加權開票結果、三種選項結果（含專制沒收選項）與領袖辭世清除光環測試。
  4. 庶民自發火花（研發推進／自建民房／舉賢）與兩則底層陳情／罷市事件測試。
- `npm test && npm run build && npm run build:single` 零錯誤通過，手機直立版面無跑版、無點擊衝突，並推送至 GitHub Pages 驗證上線。
