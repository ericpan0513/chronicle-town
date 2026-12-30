import { getEraDef, REGIME_LABELS } from '../data/eras';
import { POLICY_MAP } from '../data/policies';
import { CIV_SCAR_MAP } from '../data/scars';
import { computeYearlyEconomyBreakdown, type YearlyEconomyBreakdown } from './economy';
import type { CityState, EndingCause, EndingDef, LogEntry } from './types';

export interface EndingScarSummary {
  id: string;
  icon: string;
  name: string;
  yearsLeft: number;
}

export interface EndingFigureHighlight {
  name: string;
  alive: boolean;
  age: number;
  deathYear?: number;
  deathCause?: string;
}

export interface EndingReviewReport {
  cause: EndingCause;
  recentTimeline: LogEntry[];
  economy: YearlyEconomyBreakdown;
  eraName: string;
  regimeLabel: string;
  livingCount: number;
  deceasedCount: number;
  buildingsCount: number;
  wondersCount: number;
  raidDefeats: number;
  activeScars: EndingScarSummary[];
  activePolicyNames: string[];
  fallenHighlights: EndingFigureHighlight[];
  mvpFigures: EndingFigureHighlight[];
  disasterCount: number;
  heroRescueCount: number;
  disasterHighlights: LogEntry[];
  sceneHighlights: LogEntry[];
}

export function describeEndingCondition(state: CityState, endingId: string): EndingCause {
  const stab = Math.floor(state.stats.stability);
  const pros = Math.floor(state.stats.prosperity);
  const mil = Math.floor(state.stats.military);
  const tech = Math.floor(state.stats.tech);
  const year = state.year;

  switch (endingId) {
    case 'dynasty_collapse': {
      if (state.stabilityCrisisUsed) {
        return {
          headline: '安定度二度歸零，本朝氣數已盡！',
          conditionMet: '觸發條件：本局已耗盡一次緊急危機救市，安定度再次跌至 0。',
          summary: `第 ${year} 年，${state.cityName}再度陷入全面動盪，民心徹底瓦解，社稷隨之覆滅。`,
          advice: '下局建議：第一次危機救市後務必先休養生息、消除創傷，並留意頂部安定年變化（▼紅字），提早蓋書院或透過事件維穩。',
          year,
        };
      }
      return {
        headline: '安定歸零且國庫武備皆空，無力挽救！',
        conditionMet: `觸發條件：安定度 = 0，且繁榮 ${pros}（需 ≥ 40）與武力 ${mil}（需 ≥ 25）雙雙不足，無法啟動緊急救市。`,
        summary: `第 ${year} 年，城內安定度跌破底線，偏偏國庫空虛又無兵可調，失去最後一次救市機會，${state.cityName}直接崩解。`,
        advice: '下局建議：常保繁榮 ≥ 40 或武力 ≥ 25 作為救市底牌，並留意高軍費／創傷導致的安定負漂移。',
        year,
      };
    }

    case 'conquered_fall': {
      const reasons: string[] = [];
      if ((state.raidDefeats ?? 0) >= 3) {
        reasons.push(`累積外患敗績達 ${state.raidDefeats}/3 次`);
      }
      if (state.stats.stability <= 15) {
        reasons.push(`戰敗重創導致安定跌至 ${stab}（≤ 15 臨界值）`);
      }
      if (state.buildings.length <= 1) {
        reasons.push('城內建築焚毀僅剩營火（≤ 1 座）');
      }
      const reasonText =
        reasons.length > 0 ? reasons.join('、') : '外敵擊穿城防導致紙島陷落';
      return {
        headline: '外敵擊穿城防，紙島陷落亡國！',
        conditionMet: `觸發條件：外患戰敗（${reasonText}）。`,
        summary: `第 ${year} 年，外患大軍壓境破城，${state.cityName}防線崩潰、街坊化為焦土，終致社稷易主。`,
        advice: '下局建議：頂部「🔥 烽火預警」會提前 4 年提示敵軍戰力，若我軍武力低於敵軍 0.9×，請優先招募武將或選擇「割地賠款」保命，切忌低安定時硬賭！',
        year,
      };
    }

    case 'singularity_leap': {
      const viaStarship = state.wondersBuilt.includes('starship_pad');
      return {
        headline: '315 年內光速登月，締造奇點飛升！',
        conditionMet: viaStarship
          ? `觸發條件：於第 ${year} 年（≤ 315 年）進入現代星際時代並建成奇觀「星際發射台」。`
          : `觸發條件：於第 ${year} 年（≤ 315 年）進入現代星際時代、點亮「通用算力」與「液態推進」且科技達 ${tech}（≥ 600）。`,
        summary: `${state.cityName}歷經跨代先賢接力，在短短 ${year} 年內便突破星際門檻，一飛沖天！`,
        advice: '已達成高難度速通隱藏結局！下局可挑戰「詩酒烏托邦」、「無君更快活」或「永生帝國」等不同路線。',
        year,
      };
    }

    case 'starship_ascension': {
      const viaStarship = state.wondersBuilt.includes('starship_pad');
      return {
        headline: '星艦點火升空，紙上文明邁向星海！',
        conditionMet: viaStarship
          ? `觸發條件：進入現代星際時代並建成奇觀「星際發射台」（歷時 ${year} 年）。`
          : `觸發條件：進入現代星際時代、點亮「通用算力」與「液態推進」且科技達 ${tech}（≥ 600）。`,
        summary: `歷經 ${year} 載風雨洗禮，${state.cityName}終於完成星際遠航大業，寫下圓滿終章！`,
        advice: '下局可嘗試帶著新解鎖的開局石碑與王朝特質，挑戰 315 年內衝刺「奇點飛升」！',
        year,
      };
    }

    case 'poetic_utopia':
      return {
        headline: '詩酒風流滿城，建成千古醉月樂土！',
        conditionMet: `觸發條件：Era 3–4 同時具在世詩人與詩意民風／醉月梨園閣，且繁榮 ≥ 220、安定 ≥ 65 累計滿 25 年（於第 ${year} 年接受結局）。`,
        summary: `全城放棄無止盡的科技內捲，以詩詞、美酒與高繁榮活成了最浪漫的紙上桃花源。`,
        advice: '成功解鎖隱藏結局！下局可嘗試科技衝刺或革命路線。',
        year,
      };

    case 'immortal_empire':
      return {
        headline: '長生帝王橫跨三代，建立永恆皇朝！',
        conditionMet: `觸發條件：君主制下擁有長生不老之君主橫跨 3 個以上時代（於第 ${year} 年接受結局）。`,
        summary: `不死帝王見證了三個時代的滄海桑田，以無盡壽元鎮守${state.cityName}！`,
        advice: '罕見隱藏結局達成！下局可挑戰相反的「無君更快活」路線。',
        year,
      };

    case 'revolution_perpetual':
      return {
        headline: '三度改朝換代，榮登革命永動機之都！',
        conditionMet: `觸發條件：單局翻轉政體達 ${state.regimeFlipCount} 次（≥ 3 次），於第 ${year} 年接受結局。`,
        summary: `從君主到共和、從割據到自治，${state.cityName}把推翻政府玩成了全島年度嘉年華！`,
        advice: '成功解鎖隱藏結局！下局可嘗試穩紮穩打衝刺星際時代。',
        year,
      };

    case 'anarchy_utopia':
      return {
        headline: '無君無相六十五載，民間自治反成樂土！',
        conditionMet: `觸發條件：中古時代以上、無王自治公社維持 ≥ 65 年且安定 ≥ 70、繁榮 ≥ 180（歷時 ${year} 年）。`,
        summary: `沒有皇帝與強人壓頂，百姓靠先賢遺碑與里民大會反而把${state.cityName}治理得欣欣向榮！`,
        advice: '高難度隱藏結局達成！記得防範強人領袖半路渡河政變。',
        year,
      };

    default:
      return {
        headline: '四百二十載歲月流轉，紙上史冊圓滿收卷！',
        conditionMet: `觸發條件：文明存續至第 ${year} 年（≥ 420 年終局紀年）。`,
        summary: `${state.cityName}走完四百二十年歷史長河，留下無數荒誕歪史與跨時代傳說。`,
        advice: '下局可嘗試加速點亮文明發展樹，在 420 年前衝向星際時代！',
        year,
      };
  }
}

export function buildEndingReview(
  state: CityState,
  ending: EndingDef,
): EndingReviewReport {
  const cause = state.endingCause ?? describeEndingCondition(state, ending.id);
  const economy = computeYearlyEconomyBreakdown(state);

  // Pick the final 7 impactful log entries leading right up to the ending
  const impactful = state.logs.filter(
    (l) => l.highlight || l.kind !== 'casual',
  );
  const sourceLogs = impactful.length >= 4 ? impactful : state.logs;
  const recentTimeline = sourceLogs.slice(-7);

  const living = state.figures.filter((f) => f.alive);
  const deceased = state.figures.filter((f) => !f.alive);

  const activeScars: EndingScarSummary[] = (state.activeScars ?? [])
    .map((s): EndingScarSummary | null => {
      const def = CIV_SCAR_MAP[s.id];
      if (!def) return null;
      return {
        id: s.id,
        icon: def.icon,
        name: def.name,
        yearsLeft: s.yearsLeft,
      };
    })
    .filter((x): x is EndingScarSummary => x !== null);

  const activePolicyNames = (state.activePolicies ?? [])
    .map((p) => POLICY_MAP[p.id])
    .filter((d): d is NonNullable<typeof d> => Boolean(d))
    .map((d) => `${d.icon}${d.name}`);

  // Recent non-natural or notable deaths (last 3) so players see who died in raids/coups/plagues
  const fallenHighlights: EndingFigureHighlight[] = [...deceased]
    .sort((a, b) => (b.deathYear ?? 0) - (a.deathYear ?? 0))
    .slice(0, 3)
    .map((f) => ({
      name: f.name,
      alive: false,
      age: f.age,
      deathYear: f.deathYear,
      deathCause: f.deathCause ?? '壽終正寢',
    }));

  const mvpFigures: EndingFigureHighlight[] = [...state.figures]
    .sort((a, b) => b.contributionScore - a.contributionScore)
    .slice(0, 3)
    .map((f) => ({
      name: f.name,
      alive: f.alive,
      age: f.age,
      deathYear: f.deathYear,
      deathCause: f.deathCause,
    }));

  // v4.1: Dynamic disaster & B2 dual-scene highlights extracted cleanly from logs & buildings
  const disasterLogs = state.logs.filter(
    (l) => l.text.startsWith('🌩️') || l.text.startsWith('🚨'),
  );
  const rescueLogs = disasterLogs.filter((l) => l.text.includes('已應變'));
  const savedBuildingCount = state.buildings.filter((b) => Boolean(b.savedNote)).length;
  const disasterCount = disasterLogs.length;
  const heroRescueCount = Math.max(rescueLogs.length, savedBuildingCount);
  const disasterHighlights = [
    ...rescueLogs.slice(-2),
    ...disasterLogs.filter((l) => !rescueLogs.includes(l)).slice(-2),
  ]
    .slice(0, 2)
    .sort((a, b) => a.year - b.year);

  const sceneHighlights = state.logs
    .filter((l) => l.kind === 'relation' && l.text.includes('↔'))
    .slice(-2);

  return {
    cause,
    recentTimeline,
    economy,
    eraName: getEraDef(state.era).name,
    regimeLabel: REGIME_LABELS[state.regime],
    livingCount: living.length,
    deceasedCount: deceased.length,
    buildingsCount: state.buildings.length,
    wondersCount: state.wondersBuilt.length,
    raidDefeats: state.raidDefeats ?? 0,
    activeScars,
    activePolicyNames,
    fallenHighlights,
    mvpFigures,
    disasterCount,
    heroRescueCount,
    disasterHighlights,
    sceneHighlights,
  };
}
