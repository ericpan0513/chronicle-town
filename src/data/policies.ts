import type { ActivePolicy, EraId, PolicyCategory, PolicyDef, PolicyId } from '../engine/types';

export const POLICY_CATEGORY_LABELS: Record<PolicyCategory, string> = {
  property: '產權與專賣',
  trade: '對外商貿',
  finance: '貨幣與金融',
  governance: '法度與民生',
};

export const MAX_ACTIVE_POLICIES = 3;
export const POLICY_ENTRENCH_YEARS = 25;

export const POLICIES_CATALOG: PolicyDef[] = [
  // A. Property & Monopoly (property)
  {
    id: 'private_land_deed',
    category: 'property',
    name: '耕者私有田契',
    icon: '🌾',
    summary: '承認土地私有與自由買賣，激發農商增產動力，後世加速工業化卻易滋生兼併。',
    benefitText: '繁榮 +10%、科技 +5%（解鎖圈地運動「田契入股」高收益路線）',
    costText: '安定 -0.10/年（貧富差距緩慢累積；存續 ≥25 年恐引發寡頭反噬）',
    prosperityDelta: 0.1,
    techDelta: 0.05,
    stabilityDelta: -0.1,
  },
  {
    id: 'public_granary_ration',
    category: 'property',
    name: '公倉統籌配給',
    icon: '🏯',
    summary: '由官府或公社統籌餘糧與儲備，遇旱災寒冬能迅速放糧維穩，但較欠缺私營激勵。',
    benefitText: '安定 +0.20/年（遇大旱饑荒解鎖「開百年常平倉」保護傘）',
    costText: '繁榮 -7%、科技 -5%（存續 ≥25 年易受改革派彈劾僵化）',
    stabilityDelta: 0.2,
    prosperityDelta: -0.07,
    techDelta: -0.05,
  },
  {
    id: 'salt_iron_monopoly',
    category: 'property',
    name: '鹽鐵官營專賣',
    icon: '🧂',
    summary: '官府壟斷食鹽與鐵器利潤充實軍備，但長期壓抑民間創新且易激化抗稅與私鹽黑市。',
    benefitText: '武力 +14%、繁榮 +6%（軍費充沛、亂世抗打）',
    costText: '科技 -8%、安定 -0.08/年（易引爆私鹽暴動、甘地食鹽長征與百年變法彈劾）',
    militaryDelta: 0.14,
    prosperityDelta: 0.06,
    techDelta: -0.08,
    stabilityDelta: -0.08,
  },

  // B. Trade & Openness (trade)
  {
    id: 'strict_sea_ban',
    category: 'trade',
    name: '百年海禁鎖國',
    icon: '⚓',
    summary: '片板不下海以求內政安寧，隔絕外敵與流民，卻在近代化浪潮中埋下黑船叩關危機。',
    benefitText: '安定 +0.22/年、武力 +8%（大幅壓低動亂風險）',
    costText: '繁榮 -12%、科技 -10%、研發速度 -8%（大幅提高黑船來航衝擊，但可廢禁觸發維新！）',
    stabilityDelta: 0.22,
    militaryDelta: 0.08,
    prosperityDelta: -0.12,
    techDelta: -0.1,
    techTreeSpeedDelta: -0.08,
  },
  {
    id: 'free_trade_port',
    category: 'trade',
    name: '萬國自由通商港',
    icon: '⛵',
    summary: '全面開港迎納萬國商船與奇技，商旅與名流雲集，甚至能讓黑船來航轉為對等商約！',
    benefitText: '繁榮 +14%、科技 +8%、招募充能 +8%（黑船來航免屈辱、貿易戰自帶零關稅盟約）',
    costText: '安定 -0.10/年、武力 -5%（對外依賴高、存續 ≥25 年恐引發財閥寡頭化）',
    prosperityDelta: 0.14,
    techDelta: 0.08,
    draftChargeDelta: 0.08,
    stabilityDelta: -0.1,
    militaryDelta: -0.05,
  },
  {
    id: 'tariff_protection_wall',
    category: 'trade',
    name: '重商關稅壁壘',
    icon: '🧱',
    summary: '高關稅保護本土工坊與海防軍工，降低外來衝擊但拉高進口物價與孤立成本。',
    benefitText: '武力 +12%、科技 +6%（保護本土工業與國防自主）',
    costText: '繁榮 -8%、招募充能 -6%（進口昂貴、外來奇士較少）',
    militaryDelta: 0.12,
    techDelta: 0.06,
    prosperityDelta: -0.08,
    draftChargeDelta: -0.06,
  },

  // C. Money & Finance (finance)
  {
    id: 'silver_reserve_standard',
    category: 'finance',
    name: '白銀十足準備金',
    icon: '🪙',
    summary: '嚴禁濫印無本紙幣，維繫長期貨幣信用，但在現代大蕭條中恐化為難以救市的黃金鐐銬。',
    benefitText: '安定 +0.14/年（抑制泡沫，大蕭條時可果斷脫鉤銀本位無痛救市）',
    costText: '繁榮 -5%、科技 -4%（貨幣供給偏緊）',
    stabilityDelta: 0.14,
    prosperityDelta: -0.05,
    techDelta: -0.04,
  },
  {
    id: 'central_bank_lender',
    category: 'finance',
    name: '中央銀行最後貸款人',
    icon: '🏦',
    summary: '建立現代央行與貼現窗口，大幅強化金融韌性與融資動能，在大蕭條中能精準降息救市。',
    benefitText: '繁榮 +12%、科技 +6%、招募充能 +6%（大蕭條解鎖央行降息救市且零迴力鏢！）',
    costText: '安定 -0.06/年（信用槓桿偏高）',
    prosperityDelta: 0.12,
    techDelta: 0.06,
    draftChargeDelta: 0.06,
    stabilityDelta: -0.06,
  },

  // D. Law & Welfare (governance)
  {
    id: 'free_press_charter',
    category: 'governance',
    name: '言論報業自由法',
    icon: '📰',
    summary: '保障活字報社與市民公開辯論，大幅抑制焚書與迷信，但在專制體制下會加速王權瓦解。',
    benefitText: '科技 +10%、研發速度 +6%（大幅壓低焚書坑儒機率）',
    costText: '在君主專制／藩鎮體制下安定 -0.14/年（輿論持續衝擊專制合法性）',
    techDelta: 0.1,
    techTreeSpeedDelta: 0.06,
    monarchyStabilityDelta: -0.14,
  },
  {
    id: 'eight_hour_labor_law',
    category: 'governance',
    name: '八小時工時與社保',
    icon: '⚙️',
    summary: '確立合理工時與工傷保險，成為工業社會自動穩定器，並在 AI 時代開啟週休三日共識。',
    benefitText: '安定 +0.20/年、科技 +6%（AI 失業潮解鎖「週休三日＋算力分紅」神選項）',
    costText: '繁榮 -6%、武力 -5%（人力與社保成本較高）',
    stabilityDelta: 0.2,
    techDelta: 0.06,
    prosperityDelta: -0.06,
    militaryDelta: -0.05,
  },
  {
    id: 'compute_tax_ubi',
    category: 'governance',
    name: '算力稅與全民基本收入',
    icon: '🤖',
    summary: '向自動化算力課稅發放全民紅利，讓全島告別失業焦慮、消費長紅，步入後稀缺社會。',
    benefitText: '安定 +0.25/年、繁榮 +10%、招募充能 +8%',
    costText: '科技 -5%、武力 -8%（高稅賦略抑極端軍工內捲）',
    stabilityDelta: 0.25,
    prosperityDelta: 0.1,
    draftChargeDelta: 0.08,
    techDelta: -0.05,
    militaryDelta: -0.08,
  },
];

export const POLICY_MAP: Record<PolicyId, PolicyDef> = Object.fromEntries(
  POLICIES_CATALOG.map((p) => [p.id, p]),
) as Record<PolicyId, PolicyDef>;

export function applyPolicyMutation(
  currentPolicies: ActivePolicy[],
  opts: {
    enact?: PolicyId;
    repeal?: PolicyId;
    repealCategory?: PolicyCategory;
    repealAnyEntrenched?: PolicyId[];
    year: number;
    era: EraId;
    sourceTitle: string;
  },
): {
  nextPolicies: ActivePolicy[];
  enacted?: PolicyDef;
  replaced?: PolicyDef;
  repealed?: PolicyDef;
} {
  let policies = currentPolicies.map((p) => ({ ...p }));
  let enacted: PolicyDef | undefined;
  let replaced: PolicyDef | undefined;
  let repealed: PolicyDef | undefined;

  if (opts.repeal) {
    const idx = policies.findIndex((p) => p.id === opts.repeal);
    if (idx !== -1) {
      repealed = POLICY_MAP[policies[idx].id];
      policies.splice(idx, 1);
    }
  }

  if (opts.repealCategory) {
    const idx = policies.findIndex((p) => POLICY_MAP[p.id]?.category === opts.repealCategory);
    if (idx !== -1) {
      repealed = POLICY_MAP[policies[idx].id];
      policies.splice(idx, 1);
    }
  }

  if (opts.repealAnyEntrenched && opts.repealAnyEntrenched.length > 0) {
    const idx = policies.findIndex((p) => opts.repealAnyEntrenched!.includes(p.id));
    if (idx !== -1) {
      repealed = POLICY_MAP[policies[idx].id];
      policies.splice(idx, 1);
    }
  }

  if (opts.enact) {
    const def = POLICY_MAP[opts.enact];
    if (def) {
      const existingSameIdIdx = policies.findIndex((p) => p.id === def.id);
      if (existingSameIdIdx !== -1) {
        // Already enacted — refresh source title without resetting enactedYear
        policies[existingSameIdIdx] = {
          ...policies[existingSameIdIdx],
          sourceTitle: opts.sourceTitle,
        };
      } else {
        const sameCatIdx = policies.findIndex((p) => POLICY_MAP[p.id]?.category === def.category);
        if (sameCatIdx !== -1) {
          replaced = POLICY_MAP[policies[sameCatIdx].id];
          policies.splice(sameCatIdx, 1);
        } else if (policies.length >= MAX_ACTIVE_POLICIES) {
          const oldest = policies.shift();
          if (oldest) replaced = POLICY_MAP[oldest.id];
        }
        policies.push({
          id: def.id,
          enactedYear: opts.year,
          enactedEra: opts.era,
          sourceTitle: opts.sourceTitle,
          entrenched: false,
        });
        enacted = def;
      }
    }
  }

  return { nextPolicies: policies, enacted, replaced, repealed };
}
