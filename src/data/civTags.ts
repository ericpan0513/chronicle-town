import type { CivTag, CivTagDef } from '../engine/types';

export const CIV_TAG_DEFS: CivTagDef[] = [
  {
    id: 'enlightened',
    name: '啟蒙',
    icon: '💡',
    opposite: 'superstitious',
    benefitText: '科技 +10%、研發速度 +8%、解除跨時代安定扣分、驅散「迷信」',
    costText: '武力 -6%；在君主專制／藩鎮下因公民覺醒安定 -0.16/年',
    techDelta: 0.1,
    techTreeSpeedDelta: 0.08,
    militaryDelta: -0.06,
    monarchyStabilityDelta: -0.16,
  },
  {
    id: 'superstitious',
    name: '迷信',
    icon: '🕯️',
    opposite: 'enlightened',
    benefitText: '安定 +0.22/年（精神凝聚），並壓制「啟蒙」',
    costText: '科技 -10%、研發速度 -10%，提高日心說審判／反疫苗／獵巫風暴機率',
    stabilityDelta: 0.22,
    techDelta: -0.1,
    techTreeSpeedDelta: -0.1,
  },
  {
    id: 'martial',
    name: '尚武',
    icon: '⚔️',
    opposite: 'decadent',
    benefitText: '武力 +14%、一掃「奢靡」頹風，強化亂世抗壓',
    costText: '繁榮 -8%、招募充能 -5%（大砲排擠奶油）',
    militaryDelta: 0.14,
    prosperityDelta: -0.08,
    draftChargeDelta: -0.05,
  },
  {
    id: 'decadent',
    name: '奢靡',
    icon: '🥂',
    opposite: 'martial',
    benefitText: '繁榮 +12%、招募充能 +8%（享樂消費帶動名流雲集）',
    costText: '武力 -12%、安定 -0.16/年，瓦解「尚武」軍紀',
    prosperityDelta: 0.12,
    draftChargeDelta: 0.08,
    militaryDelta: -0.12,
    stabilityDelta: -0.16,
  },
  {
    id: 'visionary',
    name: '狂想',
    icon: '🔭',
    benefitText: '科技 +8%、研發速度 +10%（打破時代天花板）',
    costText: '安定 -0.12/年、繁榮 -4%（熊彼特創造性破壞）',
    techDelta: 0.08,
    techTreeSpeedDelta: 0.1,
    stabilityDelta: -0.12,
    prosperityDelta: -0.04,
  },
  {
    id: 'poetic',
    name: '詩意',
    icon: '🌸',
    benefitText: '安定 +0.16/年、繁榮 +6%（人文減壓閥，持續 25 年觸發詩意烏托邦）',
    costText: '武力 -8%、科技 -4%（淡泊重工與兵事）',
    stabilityDelta: 0.16,
    prosperityDelta: 0.06,
    militaryDelta: -0.08,
    techDelta: -0.04,
  },
];

export const CIV_TAG_MAP: Record<CivTag, CivTagDef> = Object.fromEntries(
  CIV_TAG_DEFS.map((t) => [t.id, t]),
) as Record<CivTag, CivTagDef>;

export function applyCivTagChange(
  currentTags: CivTag[],
  addTag?: CivTag,
  removeTag?: CivTag,
): { nextTags: CivTag[]; dispelledTag: CivTag | null } {
  let tags = [...currentTags];
  let dispelledTag: CivTag | null = null;

  if (removeTag) {
    tags = tags.filter((t) => t !== removeTag);
  }
  if (addTag) {
    const def = CIV_TAG_MAP[addTag];
    if (def?.opposite && currentTags.includes(def.opposite)) {
      dispelledTag = def.opposite;
      tags = tags.filter((t) => t !== def.opposite);
    }
    if (!tags.includes(addTag)) {
      tags.push(addTag);
      if (tags.length > 3) {
        tags = tags.slice(-3);
      }
    }
  }
  return { nextTags: tags, dispelledTag };
}
