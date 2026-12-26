import { ERAS } from '../data/eras';
import { LEGACY_TAG_DEFS } from '../data/figures';
import { TECH_NODES } from '../data/techTree';
import { evaluateTechNode } from '../engine/techTree';
import type { CityState, TechNodeDef } from '../engine/types';

interface TechTreeDrawerProps {
  state: CityState;
  onClose: () => void;
}

export function TechTreeDrawer({ state, onClose }: TechTreeDrawerProps) {
  const unlockedCount = state.unlockedTechNodes.length;

  const renderNodeCard = (node: TechNodeDef, isGate: boolean) => {
    const ev = evaluateTechNode(state, node);
    const statusClass = ev.status;

    return (
      <div
        key={node.id}
        className={`tech-node-card ${statusClass} ${isGate ? 'gate' : ''}`}
      >
        <div className="tech-node-head">
          <span className="tech-node-title">
            {node.icon} {node.name}
          </span>
          <span className={`tech-status-badge ${statusClass}`}>
            {ev.status === 'unlocked' && '✓ 已點亮'}
            {ev.status === 'researching' && `研發 ${ev.progress}%`}
            {ev.status === 'waiting_conditions' && '條件未齊'}
            {ev.status === 'locked' && '未開啟'}
          </span>
        </div>

        <div className="tech-node-desc">{node.description}</div>

        {ev.status === 'researching' && (
          <>
            <div className="tech-progress-track">
              <div className="tech-progress-fill" style={{ width: `${ev.progress}%` }} />
            </div>
            <div className="tech-meta-line researching">
              ⚡ 研發推進中（加速 {ev.speedMultiplier.toFixed(2)}x · 基礎 {node.baseResearchYears} 年）
            </div>
          </>
        )}

        {ev.status === 'waiting_conditions' && (
          <div className="tech-meta-line waiting">
            ⏳ {ev.missingReasons.join(' · ')}
          </div>
        )}

        {ev.status === 'locked' && (
          <div className="tech-meta-line locked">
            🔒 {ev.missingReasons[0]} · 需第 {node.minYear} 年起
          </div>
        )}

        {ev.status === 'unlocked' && node.advancesToEra && (
          <div className="tech-meta-line unlocked">
            🏛️ 已開啟「{ERAS[node.advancesToEra - 1].name}」門檻
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="modal-backdrop sheet-align" onClick={onClose}>
      <div
        className="parchment-sheet"
        role="dialog"
        aria-label="文明發展樹"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="modal-title">
          <span>🌳 文明發展樹（{unlockedCount}/15）</span>
          <button type="button" className="secondary-btn" onClick={onClose}>
            關閉
          </button>
        </h3>
        <p className="modal-subtitle">
          每個重大發展都需要前置技術、城市條件與歷史年份沉澱；相符名人與思想遺碑可加速研發，重大歷史事件可破格點亮！
        </p>

        {state.legacyMonuments.length > 0 && (
          <div className="item-card" style={{ marginBottom: 10 }}>
            <strong>🪨 城市思想遺碑（{state.legacyMonuments.length}/5）：</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 5 }}>
              {state.legacyMonuments.map((m) => {
                const t = LEGACY_TAG_DEFS[m.tagId];
                return (
                  <span key={m.id} className="civ-tag-badge">
                    {t.icon} {t.name}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        <div className="tech-tree-flow">
          {ERAS.map((eraDef) => {
            const eraNodes = TECH_NODES.filter((n) => n.era === eraDef.id);
            const gateNode = eraNodes.find((n) => n.branch === 'gate');
            const leftNode = eraNodes.find((n) => n.branch === 'left');
            const rightNode = eraNodes.find((n) => n.branch === 'right');
            const isCurrent = state.era === eraDef.id;
            const isReached = state.era >= eraDef.id;

            return (
              <div
                key={eraDef.id}
                className={`tech-era-section ${isCurrent ? 'current' : ''} ${!isReached ? 'future' : ''}`}
              >
                <div className="tech-era-banner">
                  <span>
                    Era {eraDef.id} · {eraDef.name}
                  </span>
                  <span>
                    {gateNode && gateNode.minYear > 1
                      ? `歷史門檻：第 ${gateNode.minYear} 年起`
                      : '紀元起點'}
                  </span>
                </div>

                {gateNode && renderNodeCard(gateNode, true)}

                <div className="tech-branch-connector" aria-hidden="true">
                  <div className="tech-branch-stem" />
                  <div className="tech-branch-split" />
                </div>

                <div className="tech-pillar-grid">
                  {leftNode && renderNodeCard(leftNode, false)}
                  {rightNode && renderNodeCard(rightNode, false)}
                </div>

                {eraDef.id < 5 && (
                  <div className="tech-merge-connector" aria-hidden="true">
                    <div className="tech-branch-merge" />
                    <div className="tech-branch-stem" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
