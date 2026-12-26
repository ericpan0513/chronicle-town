import type { LegacyPerkDef } from '../engine/types';

export const DYNASTY_PERKS: LegacyPerkDef[] = [
  {
    id: 'extra_recruit',
    name: '禮賢下士',
    icon: '📜',
    description: '開局額外贈送 1 次免費招募（共 3 次），更快湊出歷史組合。',
    unlockHint: '預設解鎖（完成 0 局即可使用）',
    isUnlocked: () => true,
  },
  {
    id: 'longevity_tea',
    name: '養生仙露',
    icon: '🍵',
    description: '全體人物基礎壽命 +20%，更容易培養跨時代師徒傳承。',
    unlockHint: '累計完成 1 局遊戲解鎖',
    isUnlocked: (meta) => meta.runsCompleted >= 1,
  },
  {
    id: 'time_rift',
    name: '時空亂流',
    icon: '🌀',
    description: '抽卡時跨時代人物出現權重加倍，石器時代就大亂鬥！',
    unlockHint: '累計觸發 3 個歪史事件解鎖',
    isUnlocked: (meta) => meta.triggeredEventIds.length >= 3,
  },
  {
    id: 'golden_treasury',
    name: '前朝寶庫',
    icon: '🪙',
    description: '開局繁榮 +30、安定 +15，前期不怕暴走或窮到重骰不了。',
    unlockHint: '累計建造 2 座歷史奇觀解鎖',
    isUnlocked: (meta) => meta.builtWonderIds.length >= 2,
  },
  {
    id: 'lucky_dice',
    name: '史官改筆',
    icon: '🎲',
    description: '每局獲得 2 次免費招募重骰機會，精準狙擊想要的歷史名人。',
    unlockHint: '累計遇見 10 位歷史人物解鎖',
    isUnlocked: (meta) => meta.seenFigureIds.length >= 10,
  },
  {
    id: 'wonder_crafter',
    name: '鬼斧神工',
    icon: '🏛️',
    description: '科技產出 +18%，更快推進時代並解鎖奇觀與星際結局。',
    unlockHint: '曾抵達工業啟蒙（Era 4）或以上解鎖',
    isUnlocked: (meta) => meta.highestEra >= 4,
  },
];
