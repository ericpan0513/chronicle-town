import { useState } from 'react';
import { RANDOM_CITY_NAMES } from '../data/eras';
import { FIGURES, LEGACY_TAG_DEFS } from '../data/figures';
import { DYNASTY_PERKS } from '../data/legacies';
import type { LegacyTagId, MetaSave } from '../engine/types';

interface StartOverlayProps {
  meta: MetaSave;
  onStart: (opts: {
    cityName: string;
    startingTabletTag: LegacyTagId | null;
    startingPerkId: string | null;
  }) => void;
}

export function StartOverlay({ meta, onStart }: StartOverlayProps) {
  const [cityName, setCityName] = useState(
    () => RANDOM_CITY_NAMES[Math.floor(Math.random() * RANDOM_CITY_NAMES.length)],
  );
  const [selectedTag, setSelectedTag] = useState<LegacyTagId | null>(
    meta.unlockedLegacyTags[0] ?? null,
  );
  const [selectedPerk, setSelectedPerk] = useState<string | null>('extra_recruit');

  const shuffleName = () => {
    const next = RANDOM_CITY_NAMES[Math.floor(Math.random() * RANDOM_CITY_NAMES.length)];
    setCityName(next);
  };

  return (
    <div className="modal-backdrop" style={{ background: 'rgba(38, 25, 14, 0.78)' }}>
      <div className="parchment-modal" role="dialog" aria-label="紙上歪史開局設定">
        <div style={{ textAlign: 'center', marginBottom: 10 }}>
          <div style={{ fontSize: 12, color: '#7a5a3a', fontWeight: 700, letterSpacing: 2 }}>
            復古紙片立體書・歷史人物沙盒
          </div>
          <h1
            style={{
              margin: '4px 0',
              fontSize: 30,
              color: '#8a2222',
              letterSpacing: 3,
            }}
          >
            紙上歪史
          </h1>
          <p className="modal-subtitle" style={{ marginBottom: 0 }}>
            抽古今名人丟進石器小島，看歷史怎麼徹底玩歪！
          </p>
        </div>

        <div className="item-card">
          <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 5 }}>
            🏝️ 命名你的紙藝小島
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              type="text"
              value={cityName}
              maxLength={10}
              onChange={(e) => setCityName(e.target.value)}
              style={{
                flex: 1,
                minHeight: 40,
                borderRadius: 8,
                border: '1.5px solid #7c5d3b',
                background: '#fffdf7',
                padding: '4px 10px',
                fontSize: 15,
                fontWeight: 800,
                color: '#352417',
              }}
            />
            <button type="button" className="secondary-btn" onClick={shuffleName}>
              🎲 隨機
            </button>
          </div>
        </div>

        <div style={{ fontSize: 12.5, fontWeight: 800, margin: '8px 0 4px', color: '#5b3f25' }}>
          🪨 開局遺產槽 1｜思想石碑（已解鎖 {meta.unlockedLegacyTags.length} 種）
        </div>
        {meta.unlockedLegacyTags.length === 0 ? (
          <div className="item-card" style={{ fontSize: 11.5, color: '#6b5239' }}>
            首局尚無思想石碑——完成第一局後，遇過的名人思想就能帶進新局主動佈局組合！
          </div>
        ) : (
          <div className="slot-grid scrollable">
            <button
              type="button"
              className={`slot-pick-btn ${selectedTag === null ? 'selected' : ''}`}
              onClick={() => setSelectedTag(null)}
            >
              <strong style={{ fontSize: 12.5 }}>不帶石碑</strong>
              <span style={{ fontSize: 10.5, color: '#6b5239' }}>純粹白手起家</span>
            </button>
            {meta.unlockedLegacyTags.map((tagId) => {
              const t = LEGACY_TAG_DEFS[tagId];
              if (!t) return null;
              return (
                <button
                  key={tagId}
                  type="button"
                  className={`slot-pick-btn ${selectedTag === tagId ? 'selected' : ''}`}
                  onClick={() => setSelectedTag(tagId)}
                >
                  <strong style={{ fontSize: 12.5 }}>
                    {t.icon} {t.name}
                  </strong>
                  <span style={{ fontSize: 10.5, color: '#6b5239' }}>{t.shortBuff}</span>
                </button>
              );
            })}
          </div>
        )}

        <div style={{ fontSize: 12.5, fontWeight: 800, margin: '8px 0 4px', color: '#5b3f25' }}>
          ✨ 開局遺產槽 2｜王朝天賦（擇一啟用）
        </div>
        <div className="slot-grid">
          {DYNASTY_PERKS.map((perk) => {
            const unlocked = perk.isUnlocked(meta);
            return (
              <button
                key={perk.id}
                type="button"
                disabled={!unlocked}
                className={`slot-pick-btn ${selectedPerk === perk.id ? 'selected' : ''}`}
                onClick={() => setSelectedPerk(perk.id)}
              >
                <strong style={{ fontSize: 12.5 }}>
                  {perk.icon} {perk.name}
                </strong>
                <span style={{ fontSize: 10.5, color: '#6b5239' }}>
                  {unlocked ? perk.description.slice(0, 20) + '…' : perk.unlockHint}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="primary-btn"
          onClick={() =>
            onStart({
              cityName,
              startingTabletTag: selectedTag,
              startingPerkId: selectedPerk,
            })
          }
        >
          🕯️ 翻開史冊・開始新局
        </button>

        {meta.runsCompleted > 0 && (
          <div style={{ textAlign: 'center', marginTop: 8, fontSize: 11.5, color: '#6b5239' }}>
            已寫下 {meta.runsCompleted} 本歪史 · 遇見 {meta.seenFigureIds.length}/{FIGURES.length} 位名人 · 最高分 {meta.bestScore}
          </div>
        )}
      </div>
    </div>
  );
}
