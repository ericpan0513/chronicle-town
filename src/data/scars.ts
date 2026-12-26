import { FIGURE_MAP } from './figures';
import type { CityState, CivScarDef, CivScarId, FigureDef } from '../engine/types';

export const CIV_SCARS: CivScarDef[] = [
  {
    id: 'war_ravaged',
    name: '戰火瘡痍',
    icon: '🔥',
    defaultYears: 10,
    penaltySummary: '繁榮 ×0.70、科技 ×0.85、安定 -0.25/年',
    upsideSummary: '逆境淬鍊：武力產出 ×1.20',
    cureHint: '林肯／諸葛亮／孔子／甘地／墨子或任一哲人在世時，恢復速度 ×2',
    prosperityMult: 0.7,
    techMult: 0.85,
    militaryMult: 1.2,
    stabilityDelta: -0.25,
    cureFigureIds: ['lincoln', 'zhuge_liang', 'confucius', 'gandhi', 'mozi'],
    curePersonalities: ['philosopher'],
  },
  {
    id: 'plague_shadow',
    name: '瘟疫陰影',
    icon: '☠️',
    defaultYears: 9,
    penaltySummary: '繁榮 ×0.72、科技 ×0.85、安定 -0.30/年',
    upsideSummary: '公衛覺醒：「現代醫學與公共衛生」研發加速 +25%',
    cureHint: '華佗／神農氏／南丁格爾／佛萊明／居禮夫人（醫者）在世時，恢復速度 ×2',
    prosperityMult: 0.72,
    techMult: 0.85,
    stabilityDelta: -0.3,
    bonusTechNodeId: 'modern_public_health',
    curePersonalities: ['medical'],
  },
  {
    id: 'cultural_rupture',
    name: '文化斷層',
    icon: '📚',
    defaultYears: 11,
    penaltySummary: '科技產出 ×0.62、發展樹研發速度 ×0.70',
    upsideSummary: '高壓死寂：安定 +0.25/年',
    cureHint: '孔子／達文西／伽利略／蘇軾／牛頓／愛因斯坦或任一學者／詩人在世時，恢復速度 ×2',
    techMult: 0.62,
    techTreeSpeedMult: 0.7,
    stabilityDelta: 0.25,
    cureFigureIds: ['confucius', 'da_vinci', 'galileo', 'su_shi', 'turing', 'newton', 'einstein'],
    curePersonalities: ['scientist', 'poet'],
  },
  {
    id: 'credit_collapse',
    name: '信用崩盤',
    icon: '📉',
    defaultYears: 10,
    penaltySummary: '繁榮 ×0.65、招募充能 ×0.75',
    upsideSummary: '脫虛向實：科技產出 ×1.12',
    cureHint: '凱因斯／亞當・斯密／王安石／梅第奇／福特或商賈在世時，恢復速度 ×2',
    prosperityMult: 0.65,
    draftChargeMult: 0.75,
    techMult: 1.12,
    cureFigureIds: ['keynes', 'adam_smith', 'wang_anshi', 'lorenzo_medici', 'henry_ford'],
    curePersonalities: ['merchant'],
  },
  {
    id: 'volcanic_winter',
    name: '火山寒冬',
    icon: '❄️',
    defaultYears: 8,
    penaltySummary: '繁榮 ×0.72、安定 -0.15/年',
    upsideSummary: '室內靈感：科技產出 ×1.15',
    cureHint: '神農氏／瓦特／蘇軾／李白／達文西或詩人／科學家在世時，恢復速度 ×2',
    prosperityMult: 0.72,
    stabilityDelta: -0.15,
    techMult: 1.15,
    cureFigureIds: ['shennong', 'watt', 'su_shi', 'li_bai', 'da_vinci'],
    curePersonalities: ['poet', 'scientist'],
  },
  {
    id: 'quake_ruins',
    name: '斷垣殘壁',
    icon: '🏚️',
    defaultYears: 6,
    penaltySummary: '繁榮 ×0.80、安定 -0.20/年',
    upsideSummary: '災後翻新：科技產出 ×1.10',
    cureHint: '墨子／達文西／諸葛亮／王安石／福特或科學家／商賈在世時，恢復速度 ×2',
    prosperityMult: 0.8,
    stabilityDelta: -0.2,
    techMult: 1.1,
    cureFigureIds: ['mozi', 'da_vinci', 'zhuge_liang', 'wang_anshi', 'henry_ford'],
    curePersonalities: ['scientist', 'merchant'],
  },
  {
    id: 'factional_paranoia',
    name: '派系猜忌',
    icon: '🗡️',
    defaultYears: 9,
    penaltySummary: '安定 -0.40/年、繁榮 ×0.82',
    upsideSummary: '高壓競逐：武力 ×1.15、科技 ×1.08',
    cureHint: '林肯／甘地／孔子／老子／埃及豔后或任一哲人在世時，恢復速度 ×2',
    stabilityDelta: -0.4,
    prosperityMult: 0.82,
    militaryMult: 1.15,
    techMult: 1.08,
    cureFigureIds: ['lincoln', 'gandhi', 'confucius', 'laozi', 'cleopatra'],
    curePersonalities: ['philosopher'],
  },
];

export const CIV_SCAR_MAP: Record<CivScarId, CivScarDef> = Object.fromEntries(
  CIV_SCARS.map((s) => [s.id, s]),
) as Record<CivScarId, CivScarDef>;

export function canFigureCureScar(def: FigureDef | undefined, scar: CivScarDef): boolean {
  if (!def) return false;
  if (scar.cureFigureIds?.includes(def.id)) return true;
  if (scar.curePersonalities?.some((p) => def.personalityTags.includes(p))) return true;
  return false;
}

export function getScarHealersInCity(state: CityState, scarId: CivScarId): string[] {
  const def = CIV_SCAR_MAP[scarId];
  if (!def) return [];
  const names: string[] = [];
  for (const fig of state.figures) {
    if (!fig.alive) continue;
    if (canFigureCureScar(FIGURE_MAP[fig.figureId], def)) {
      names.push(fig.name);
    }
  }
  return names;
}
