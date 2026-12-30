import { CIV_TAG_DEFS, CIV_TAG_MAP } from '../data/civTags';
import { REGIME_LABELS } from '../data/eras';
import {
  MAX_ACTIVE_POLICIES,
  POLICY_CATEGORY_LABELS,
  POLICY_ENTRENCH_YEARS,
  POLICY_MAP,
} from '../data/policies';
import { formatCitizenPop, getCitizenMoraleStatus } from '../engine/citizens';
import { getCityDisasterRiskProfile } from '../engine/disasters';
import { computeYearlyEconomyBreakdown } from '../engine/economy';
import { computeGovernanceModifiers, REGIME_PROFILES } from '../engine/governance';
import { computeDynamicRaidPower } from '../engine/raids';
import type { CityState } from '../engine/types';

interface GovernanceModalProps {
  state: CityState;
  open: boolean;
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

export function GovernanceModal({ state, open, onClose }: GovernanceModalProps) {
  if (!open) return null;

  const gov = computeGovernanceModifiers(state);
  const econ = computeYearlyEconomyBreakdown(state);
  const disasterRisks = getCityDisasterRiskProfile(state, 3);
  const nextRaidPower = computeDynamicRaidPower(state);
  const regimeInfo = REGIME_PROFILES[state.regime];
  const activePolicies = state.activePolicies ?? [];
  const morale = getCitizenMoraleStatus(state);
  const electedLeader = state.electedLeaderUid
    ? state.figures.find((f) => f.alive && f.uid === state.electedLeaderUid) ?? null
    : null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="parchment-modal governance-modal"
        role="dialog"
        aria-label="本朝國政與民風總覽"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="modal-title">
          <span>🏛️ 本朝國政與收支總覽</span>
          <span style={{ fontSize: 11.5, color: '#6b5239' }}>
            國策 {activePolicies.length}/{MAX_ACTIVE_POLICIES}
          </span>
        </h2>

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

        {/* Section 1c: Top-3 Dynamic Disaster Risk Dashboard */}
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

        {/* Section 2b: Living Citizens Morale & Elected Leader */}
        <div className="gov-section">
          <div className="gov-section-head">🏘️ 市井民情與民選領袖</div>
          <div className="gov-card">
            <div className="gov-card-top">
              <strong>
                👥 城中百姓：{formatCitizenPop(state.citizenPop ?? 120)} 人（{morale.label}）
              </strong>
              <span className="gov-pill-tag">
                活力倍率 {gov.citizenVitalityMult.toFixed(2)}×
              </span>
            </div>
            <div className="gov-line good" style={{ marginTop: 4 }}>
              {electedLeader
                ? `🏅 現任民選領袖：★${electedLeader.name}（安定 +0.25/年 · 研發 +8% · 繁榮 +6%）`
                : '🗳️ 尚無現任民選領袖（Era 2+ 出現 2 位以上候選人將由百姓公投選舉）'}
            </div>
          </div>
        </div>

        {/* Section 3: Active Policies / Ancestral Laws */}
        <div className="gov-section">
          <div className="gov-section-head">
            📜 本朝現行國策／祖制（最多 {MAX_ACTIVE_POLICIES} 條，同類取代舊法）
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

        {/* Section 4: Social Ethos (civTags) & Mutual Exclusion */}
        <div className="gov-section">
          <div className="gov-section-head">
            🎭 社會民風（啟蒙⇄迷信、尚武⇄奢靡 互斥驅散）
          </div>
          {state.civTags.length === 0 ? (
            <div className="gov-card empty">
              目前民風質樸純真，隨著歷史抉擇將逐漸長出啟蒙、迷信、尚武、奢靡、狂想或詩意風氣。
            </div>
          ) : (
            <div className="gov-list">
              {state.civTags.map((tag) => {
                const def = CIV_TAG_MAP[tag];
                if (!def) return null;
                return (
                  <div key={tag} className="gov-card ethos">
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
            全部 6 種民風：
            {CIV_TAG_DEFS.map((t) => `${t.icon}${t.name}`).join(' · ')}
          </div>
        </div>

        <button type="button" className="primary-btn" onClick={onClose}>
          合上國政奏摺
        </button>
      </div>
    </div>
  );
}
