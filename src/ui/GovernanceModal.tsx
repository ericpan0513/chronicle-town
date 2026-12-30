import { useEffect, useState } from 'react';
import { CIV_TAG_DEFS, CIV_TAG_MAP } from '../data/civTags';
import { DIPLOMACY_POSTURE_META } from '../data/crises';
import { REGIME_LABELS } from '../data/eras';
import {
  MAX_ACTIVE_POLICIES,
  POLICY_CATEGORY_LABELS,
  POLICY_ENTRENCH_YEARS,
  POLICY_MAP,
} from '../data/policies';
import { getRunSeedDef } from '../data/runSeeds';
import {
  computeCitizenMoraleBreakdown,
  formatCitizenPop,
  getCitizenPopTarget,
  getCitizenRoleDistribution,
} from '../engine/citizens';
import { computeCrisisTrackWeights, getDiplomacyState, getNeighborName } from '../engine/crises';
import { getCityDisasterRiskProfile } from '../engine/disasters';
import { computeYearlyEconomyBreakdown } from '../engine/economy';
import { computeGovernanceModifiers, REGIME_PROFILES } from '../engine/governance';
import { computeDynamicRaidPower } from '../engine/raids';
import type { CityState } from '../engine/types';

export type GovernanceModalTab = 'governance' | 'citizens';

interface GovernanceModalProps {
  state: CityState;
  open: boolean;
  initialTab?: GovernanceModalTab;
  onClose: () => void;
}

function fmtPct(mult: number): string {
  const pct = Math.round((mult - 1) * 100);
  if (pct === 0) return '±0%';
  return pct > 0 ? `+${pct}%` : `${pct}%`;
}

function fmtDelta(val: number): string {
  if (Math.abs(val) < 0.05) return '±0.0/年';
  return val > 0 ? `+${val.toFixed(1)}/年` : `${val.toFixed(1)}/年`;
}

function fmtSigned(val: number): string {
  if (Math.abs(val) < 0.05) return '±0.0';
  return val > 0 ? `+${val.toFixed(1)}` : val.toFixed(1);
}

export function GovernanceModal({
  state,
  open,
  initialTab = 'governance',
  onClose,
}: GovernanceModalProps) {
  const [tab, setTab] = useState<GovernanceModalTab>(initialTab);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [open, initialTab]);

  if (!open) return null;

  const gov = computeGovernanceModifiers(state);
  const econ = computeYearlyEconomyBreakdown(state);
  const runSeed = getRunSeedDef(state.runSeedId);
  const disasterRisks = getCityDisasterRiskProfile(state, 3);
  const nextRaidPower = computeDynamicRaidPower(state);
  const regimeInfo = REGIME_PROFILES[state.regime];
  const activePolicies = state.activePolicies ?? [];
  const moraleInfo = computeCitizenMoraleBreakdown(state);
  const popNow = Math.round(state.citizenPop ?? 120);
  const popTarget = getCitizenPopTarget(state);
  const popDelta = state.lastCitizenPopDelta ?? 0;
  const vitalityPct = Math.round(((gov.citizenVitalityMult - 0.85) / 0.3) * 100);
  const roleDist = getCitizenRoleDistribution(state);
  const diplomacy = getDiplomacyState(state);
  const dipMeta = DIPLOMACY_POSTURE_META[diplomacy.posture];
  const neighborName = getNeighborName(state);
  const crisisWeights = computeCrisisTrackWeights(state);
  const crisisTotal = Math.max(0.01, crisisWeights.raid + crisisWeights.diplomacy + crisisWeights.unrest);

  const electedLeader = state.electedLeaderUid
    ? state.figures.find((f) => f.alive && f.uid === state.electedLeaderUid) ?? null
    : null;

  const citizenLogs = state.logs
    .filter(
      (l) =>
        l.text.startsWith('💡 庶民') ||
        l.text.startsWith('🏘️ 街坊') ||
        l.text.startsWith('📣 草莽') ||
        l.text.startsWith('🏮 市井') ||
        l.text.startsWith('🪧 市井') ||
        l.text.includes('民選領袖') ||
        l.text.includes('罷市') ||
        l.text.includes('請願') ||
        l.text.includes('民變'),
    )
    .slice(-4)
    .reverse();

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="parchment-modal governance-modal"
        role="dialog"
        aria-label={tab === 'citizens' ? '市井民情總覽' : '本朝國政與收支總覽'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="gov-tab-bar" role="tablist" aria-label="國政與市井切換">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'governance'}
            className={`gov-tab-btn ${tab === 'governance' ? 'active' : ''}`}
            onClick={() => setTab('governance')}
          >
            🏛️ 國政收支與外交
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'citizens'}
            className={`gov-tab-btn ${tab === 'citizens' ? 'active' : ''}`}
            onClick={() => setTab('citizens')}
          >
            🏘️ 市井民情（{formatCitizenPop(popNow)}）
          </button>
        </div>

        {tab === 'governance' ? (
          <>
            {runSeed && (
              <div className="gov-seed-banner">
                <strong>
                  🧭 本局地緣風雲：{runSeed.icon} {runSeed.name}
                </strong>
                <span>
                  {runSeed.buffText} · {runSeed.twistText}
                </span>
              </div>
            )}

            {/* Section 1: Net Modifiers Summary Strip */}
            <div className="gov-net-strip">
              <span>⚙️科技 {fmtPct(gov.techMult)}</span>
              <span>🪙繁榮 {fmtPct(gov.prosperityMult)}</span>
              <span>⚔️武力 {fmtPct(gov.militaryMult)}</span>
              <span>⚖️安定 {fmtDelta(gov.totalStabilityDelta)}</span>
              <span>🌳研發 {fmtPct(1 + gov.techTreeSpeedDelta)}</span>
            </div>

            {/* Section 1b: Transparent Yearly Economy & Upkeep Breakdown */}
            <div className="gov-section">
              <div className="gov-section-head">📊 年度收支、軍費與戰備折舊明細</div>
              <div className="econ-breakdown-grid">
                <div className="econ-row">
                  <strong>⚙️ 科技：{fmtDelta(econ.netTech)}</strong>
                  <span>
                    毛產出 +{econ.grossTech.toFixed(1)}
                    {econ.techSoftCapActive
                      ? ` · ⏳觸及時代軟上限(${econ.techSoftCap}) ×0.28`
                      : ` · 本時代上限 ${econ.techSoftCap}`}
                  </span>
                </div>
                <div className="econ-row">
                  <strong className={econ.netProsperity <= -0.05 ? 'neg' : ''}>
                    🪙 繁榮：{fmtDelta(econ.netProsperity)}
                  </strong>
                  <span>
                    產出 +{econ.grossProsperity.toFixed(1)} − 市政 {econ.civicUpkeep.toFixed(1)}
                    {econ.militaryUpkeep > 0.05 ? ` − 軍費 ${econ.militaryUpkeep.toFixed(1)}` : ''}
                    {econ.inflationDrag > 0.05 ? ` − 通膨 ${econ.inflationDrag.toFixed(1)}` : ''}
                  </span>
                </div>
                <div className="econ-row">
                  <strong className={econ.netMilitary <= -0.05 ? 'neg' : ''}>
                    ⚔️ 武力：{fmtDelta(econ.netMilitary)}
                  </strong>
                  <span>
                    產出 +{econ.grossMilitary.toFixed(1)} − 承平折舊({(econ.milDecayRate * 100).toFixed(1)}%)
                    {` ${econ.milDecay.toFixed(1)}`} · 預估外患戰力 ~{nextRaidPower}
                  </span>
                </div>
                <div className="econ-row">
                  <strong className={econ.netStability <= -0.05 ? 'neg' : ''}>
                    ⚖️ 安定：{fmtDelta(econ.netStability)}
                  </strong>
                  <span>
                    名家與制度 {fmtSigned(econ.grossStability)} − 大城熵增 {econ.sizeEntropy.toFixed(1)}
                    {econ.hubrisDrag > 0.05 ? ` − 承平懈怠 ${econ.hubrisDrag.toFixed(1)}` : ''}
                  </span>
                </div>
                <div className="econ-row">
                  <strong>🤝 人際協同（封頂生效）</strong>
                  <span>
                    盟友 {econ.relationSynergy.cappedAlly}/{Math.max(3, econ.relationSynergy.allyCount)} ·
                    師徒 {econ.relationSynergy.cappedMentor}/{Math.max(2, econ.relationSynergy.mentorCount)} ·
                    宿敵 {econ.relationSynergy.cappedRival}/{Math.max(3, econ.relationSynergy.rivalCount)}｜
                    科{fmtSigned(econ.relationSynergy.techDelta)} 繁{fmtSigned(econ.relationSynergy.prosperityDelta)} 武{fmtSigned(econ.relationSynergy.militaryDelta)} 安{fmtSigned(econ.relationSynergy.stabilityDelta)}
                    {econ.relationSynergy.techTreeSpeedBonus > 0
                      ? ` · 研發+${Math.round(econ.relationSynergy.techTreeSpeedBonus * 100)}%`
                      : ''}
                  </span>
                </div>
              </div>
            </div>

            {/* Section 1c: Neighbor Diplomacy & 3-Track Crisis Exposure */}
            <div className="gov-section">
              <div className="gov-section-head">🌍 鄰邦外交態勢與三軌危機風向</div>
              <div className={`gov-card diplomacy-card tone-${dipMeta.tone}`}>
                <div className="gov-card-top">
                  <strong>
                    {dipMeta.icon} {neighborName}：{dipMeta.label}
                  </strong>
                  <span className={`disaster-shield-pill ${diplomacy.blockadeYearsLeft > 0 ? 'exposed' : 'guarded'}`}>
                    {diplomacy.blockadeYearsLeft > 0
                      ? `⚓ 封鎖中（剩 ${diplomacy.blockadeYearsLeft} 年）`
                      : '⛵ 航道暢通'}
                  </span>
                </div>
                <div style={{ fontSize: 11.5, color: '#4d3722', marginTop: 3, lineHeight: 1.4 }}>
                  {dipMeta.summary}
                </div>
                <div className="crisis-weight-strip">
                  <span>⚔️ 外患 {Math.round((crisisWeights.raid / crisisTotal) * 100)}%</span>
                  <span>🌍 外交 {Math.round((crisisWeights.diplomacy / crisisTotal) * 100)}%</span>
                  <span>🪧 內憂 {Math.round((crisisWeights.unrest / crisisTotal) * 100)}%</span>
                </div>
              </div>
            </div>

            {/* Section 1d: Top-3 Dynamic Disaster Risk Dashboard */}
            <div className="gov-section">
              <div className="gov-section-head">🌩️ 當前天災風險 Top 3（依建築與國策動態加權）</div>
              {disasterRisks.length === 0 ? (
                <div className="gov-card empty">
                  🌱 開荒保護期（第 16 年起啟用動態天災推演），目前城邦安全無虞，可安心奠基發展。
                </div>
              ) : (
                <div className="disaster-risk-list">
                  {disasterRisks.map((risk) => {
                    const hasShield = risk.livingHeroes.length > 0 || risk.activePolicies.length > 0;
                    const shieldLabel =
                      risk.livingHeroes.length > 0
                        ? `${risk.def.heroMitigators.rescueIcon} ${risk.livingHeroes[0]}可搶救`
                        : risk.activePolicies.length > 0
                          ? `📜《${risk.activePolicies[0]}》減損`
                          : '⚠️ 尚無防禦對策';
                    return (
                      <div key={risk.def.id} className="disaster-risk-row">
                        <div className="disaster-risk-main">
                          <strong>
                            {risk.def.title.split('・')[0]} ·{' '}
                            {risk.cooldownYears > 0 ? '冷卻中 (0%)' : `約 ${risk.probabilityPct}%`}
                          </strong>
                          <span className="disaster-risk-drivers">
                            {risk.reasons.length > 0 ? `誘因：${risk.reasons.join('、')}` : '本時代常規天災'}
                            {risk.cooldownYears > 0 ? `（剩餘冷卻 ${risk.cooldownYears} 年）` : ''}
                          </span>
                        </div>
                        <span className={`disaster-shield-pill ${hasShield ? 'guarded' : 'exposed'}`}>
                          {shieldLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Section 2: Current Regime */}
            <div className="gov-section">
              <div className="gov-section-head">👑 現行政體：{REGIME_LABELS[state.regime]}</div>
              <div className="gov-card">
                <div style={{ fontSize: 12, color: '#3f2a1a', lineHeight: 1.45 }}>
                  {regimeInfo.summary}
                </div>
              </div>
            </div>

            {/* Section 3: Active Policies / Ancestral Laws */}
            <div className="gov-section">
              <div className="gov-section-head">
                📜 本朝現行國策／祖制（{activePolicies.length}/{MAX_ACTIVE_POLICIES} 條）
              </div>
              {activePolicies.length === 0 ? (
                <div className="gov-card empty">
                  尚未透過歷史事件頒布長期國策（如私有田契、公倉配給、海禁、央行、八小時工時等）。
                </div>
              ) : (
                <div className="gov-list">
                  {activePolicies.map((pol) => {
                    const def = POLICY_MAP[pol.id];
                    if (!def) return null;
                    const yearsActive = Math.max(1, state.year - pol.enactedYear);
                    return (
                      <div
                        key={pol.id}
                        className={`gov-card policy ${pol.entrenched ? 'entrenched' : ''}`}
                      >
                        <div className="gov-card-top">
                          <strong>
                            {def.icon}《{def.name}》
                          </strong>
                          <span className={`gov-pill-tag ${pol.entrenched ? 'entrenched' : ''}`}>
                            {pol.entrenched
                              ? `📜 百年祖制（已行 ${yearsActive} 年）`
                              : `${POLICY_CATEGORY_LABELS[def.category]} · 第 ${pol.enactedYear} 年立（${yearsActive}/${POLICY_ENTRENCH_YEARS}年成祖制）`}
                          </span>
                        </div>
                        <div className="gov-line good">✨ {def.benefitText}</div>
                        <div className="gov-line cost">⚠️ {def.costText}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Section 4: Social Ethos */}
            <div className="gov-section">
              <div className="gov-section-head">🎭 社會民風（啟蒙⇄迷信、尚武⇄奢靡 互斥驅散）</div>
              {state.civTags.length === 0 ? (
                <div className="gov-card empty">
                  目前民風質樸純真，隨著歷史抉擇將逐漸長出啟蒙、迷信、尚武、奢靡、狂想或詩意風氣。
                </div>
              ) : (
                <div className="gov-list">
                  {state.civTags.map((tagId) => {
                    const def = CIV_TAG_MAP[tagId];
                    if (!def) return null;
                    return (
                      <div key={tagId} className="gov-card ethos">
                        <div className="gov-card-top">
                          <strong>
                            {def.icon} {def.name}民風
                          </strong>
                          {def.opposite && (
                            <span className="gov-pill-tag">
                              互斥：{CIV_TAG_MAP[def.opposite].icon}
                              {CIV_TAG_MAP[def.opposite].name}
                            </span>
                          )}
                        </div>
                        <div className="gov-line good">✨ {def.benefitText}</div>
                        <div className="gov-line cost">⚠️ {def.costText}</div>
                      </div>
                    );
                  })}
                </div>
              )}
              <div className="gov-axes-hint">
                全部 6 種民風：{CIV_TAG_DEFS.map((d) => `${d.icon}${d.name}`).join(' · ')}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Citizens Tab 1: Population & Vitality Multiplier */}
            <div className="gov-section">
              <div className="gov-section-head">🧑‍🤝‍🧑 百姓人口與城市活力倍率</div>
              <div className="gov-card">
                <div className="gov-card-top">
                  <strong>
                    現居百姓：{formatCitizenPop(popNow)} 人
                    {popDelta !== 0 && (
                      <span
                        style={{
                          marginLeft: 6,
                          fontSize: 11.5,
                          color: popDelta > 0 ? '#1f6e3d' : '#a82424',
                        }}
                      >
                        （{popDelta > 0 ? `▲+${popDelta}` : `▼${popDelta}`}/年）
                      </span>
                    )}
                  </strong>
                  <span className="gov-pill-tag">
                    活力 {gov.citizenVitalityMult.toFixed(2)}×
                  </span>
                </div>
                <div style={{ fontSize: 11, color: '#6b5239', marginTop: 4 }}>
                  目標承載：約 {formatCitizenPop(popTarget)} 人（受時代、民居數與繁榮度影響）· 直接乘算繁榮產出與科技樹研發速度
                </div>
                <div className="morale-meter-track" style={{ marginTop: 6 }}>
                  <div
                    className="morale-meter-fill tone-good"
                    style={{ width: `${Math.max(6, Math.min(100, vitalityPct))}%` }}
                  />
                </div>
                {(state.citizenBoomYears ?? 0) > 0 && (
                  <div className="citizen-pulse-chip boom">
                    🏮 市井繁榮熱潮進行中（剩 {state.citizenBoomYears} 年）：繁榮產出 +15% · 研發速度 +10%
                  </div>
                )}
                {(state.citizenStrikeYears ?? 0) > 0 && (
                  <div className="citizen-pulse-chip strike">
                    🪧 街坊罷市減產中（剩 {state.citizenStrikeYears} 年）：繁榮產出 -20%
                  </div>
                )}
              </div>
            </div>

            {/* Citizens Tab 2: Independent Morale Meter & Drivers */}
            <div className="gov-section">
              <div className="gov-section-head">❤️ 獨立民心值（{Math.round(moraleInfo.morale)}/100 · {moraleInfo.tierLabel}）</div>
              <div className="gov-card">
                <div className="gov-card-top">
                  <strong>
                    狀態：{moraleInfo.tierLabel}（年變動 {fmtDelta(moraleInfo.yearlyDelta)}）
                  </strong>
                  <span className={`disaster-shield-pill ${moraleInfo.tone === 'good' || moraleInfo.tone === 'neutral' ? 'guarded' : 'exposed'}`}>
                    {moraleInfo.morale >= 75
                      ? '🏮 易觸發熱潮'
                      : moraleInfo.morale >= 45
                        ? '🌿 運作平穩'
                        : moraleInfo.morale >= 25
                          ? '🪧 罷市警戒'
                          : '🔥 民變高危'}
                  </span>
                </div>
                <div className="morale-meter-track" style={{ marginTop: 6 }}>
                  <div
                    className={`morale-meter-fill tone-${moraleInfo.tone}`}
                    style={{ width: `${Math.max(4, Math.min(100, moraleInfo.morale))}%` }}
                  />
                </div>
                <div className="morale-factor-chips">
                  {moraleInfo.factors.length === 0 ? (
                    <span className="morale-factor-chip flat">目前無顯著加減分因素</span>
                  ) : (
                    moraleInfo.factors.map((f, idx) => (
                      <span
                        key={`${f.label}_${idx}`}
                        className={`morale-factor-chip ${f.delta >= 0 ? 'pos' : 'neg'}`}
                      >
                        {f.label} {f.delta >= 0 ? `+${f.delta.toFixed(1)}` : f.delta.toFixed(1)}
                      </span>
                    ))
                  )}
                </div>
                <div style={{ fontSize: 10.5, color: '#7a5d42', marginTop: 5 }}>
                  提示：即使靠強軍撐住安定度，苛政專賣、重兵徭役或貿易封鎖仍會把民心打紅並引發罷市／民變。
                </div>
              </div>
            </div>

            {/* Citizens Tab 3: Street Occupations & Elected Leader */}
            <div className="gov-section">
              <div className="gov-section-head">🎭 市井職業結構與民選領袖</div>
              <div className="gov-card">
                <div className="citizen-role-grid">
                  <span>🧑‍🌾 平民 {roleDist.folk}</span>
                  <span>🛠️ 工匠 {roleDist.worker}</span>
                  <span>📚 書生 {roleDist.scholar}</span>
                  <span>🛡️ 民兵 {roleDist.militia}</span>
                </div>
                <div className="gov-line good" style={{ marginTop: 6 }}>
                  {electedLeader
                    ? `🏅 現任民選領袖：★${electedLeader.name}（安定 +0.25/年 · 研發 +8% · 繁榮 +6% · 民心 +0.75/年）`
                    : '🗳️ 尚無現任民選領袖（Era 2+ 出現 2 位以上候選人將由百姓公投選舉）'}
                </div>
              </div>
            </div>

            {/* Citizens Tab 4: Recent Grassroots Feed */}
            <div className="gov-section">
              <div className="gov-section-head">📜 近期庶民動態（自建、頓悟、舉賢、罷市）</div>
              {citizenLogs.length === 0 ? (
                <div className="gov-card empty">
                  人口達 140 且安定平穩後，百姓將自發觸發「庶民頓悟」、「街坊自建」與「草莽舉賢」；點擊地圖上的走動小人也能偷看市井小傳！
                </div>
              ) : (
                <div className="gov-list">
                  {citizenLogs.map((log) => (
                    <div key={log.id} className="ending-highlight-row scene">
                      <span style={{ fontWeight: 800, whiteSpace: 'nowrap' }}>第{log.year}年</span>
                      <span>{log.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        <button type="button" className="primary-btn" onClick={onClose}>
          {tab === 'citizens' ? '合上市井民情錄' : '合上國政奏摺'}
        </button>
      </div>
    </div>
  );
}
