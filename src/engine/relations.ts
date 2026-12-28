import { FIGURE_MAP } from '../data/figures';
import type { CityState, FigureInstance, LogEntry, Relation, RelationType, RngFn } from './types';

export function getRelation(
  relations: Relation[],
  aUid: string,
  bUid: string,
): Relation | undefined {
  return relations.find(
    (r) => (r.aUid === aUid && r.bUid === bUid) || (r.aUid === bUid && r.bUid === aUid),
  );
}

export function findBestApprentice(
  state: CityState,
  masterUid: string,
): FigureInstance | undefined {
  const mentorRelations = state.relations
    .filter((r) => r.type === 'mentor' && r.mentorUid === masterUid)
    .sort((a, b) => b.strength - a.strength);

  for (const rel of mentorRelations) {
    const apprenticeUid = rel.aUid === masterUid ? rel.bUid : rel.aUid;
    const candidate = state.figures.find((f) => f.uid === apprenticeUid && f.alive);
    if (candidate) {
      return candidate;
    }
  }
  return undefined;
}

function arePersonalitiesConflicting(aId: string, bId: string): boolean {
  const aDef = FIGURE_MAP[aId];
  const bDef = FIGURE_MAP[bId];
  if (!aDef || !bDef) return false;

  const aTags = new Set(aDef.personalityTags);
  const bTags = new Set(bDef.personalityTags);

  if (
    (aTags.has('ruler') && bTags.has('revolutionary')) ||
    (bTags.has('ruler') && aTags.has('revolutionary'))
  ) {
    return true;
  }
  if (aTags.has('ambitious') && bTags.has('ambitious')) {
    return true;
  }
  const iconicRivalPairs: Array<[string, string]> = [
    ['cao_cao', 'zhuge_liang'],
    ['tang_xuanzong', 'an_lushan'],
    ['adam_smith', 'marx'],
    ['adam_smith', 'wang_anshi'],
    ['adam_smith', 'shang_yang'],
    ['keynes', 'adam_smith'],
    ['henry_ford', 'jobs'],
    ['tesla', 'musk'],
    ['confucius', 'mozi'],
  ];
  if (
    iconicRivalPairs.some(
      ([x, y]) => (aId === x && bId === y) || (aId === y && bId === x),
    )
  ) {
    return true;
  }
  return false;
}

const VOLATILE_RIVAL_IDS = new Set([
  'qin_shihuang',
  'cao_cao',
  'caesar',
  'wu_zetian',
  'genghis_khan',
  'napoleon',
  'alexander',
  'an_lushan',
  'robespierre',
]);

export function updateRelations(
  state: CityState,
  rng: RngFn,
): { newRelations: Relation[]; logs: LogEntry[] } {
  const living = state.figures.filter((f) => f.alive);
  const newRelations: Relation[] = [];
  const logs: LogEntry[] = [];
  const hasParanoia = (state.activeScars ?? []).some((s) => s.id === 'factional_paranoia');
  const unstableCity = state.stats.stability < 45 || hasParanoia;

  for (let i = 0; i < living.length; i += 1) {
    for (let j = i + 1; j < living.length; j += 1) {
      const a = living[i];
      const b = living[j];
      const dist = Math.abs(a.gridX - b.gridX) + Math.abs(a.gridY - b.gridY);
      const existing = getRelation(state.relations, a.uid, b.uid);

      if (existing) {
        if (existing.type === 'rival') {
          // Living rivals simmer city-wide even when far apart!
          const volatile =
            VOLATILE_RIVAL_IDS.has(a.figureId) ||
            VOLATILE_RIVAL_IDS.has(b.figureId) ||
            FIGURE_MAP[a.figureId]?.personalityTags.includes('revolutionary') ||
            FIGURE_MAP[b.figureId]?.personalityTags.includes('revolutionary');
          existing.strength = Math.min(100, existing.strength + (volatile ? 12 : 8));
        } else if (existing.type === 'ally' && unstableCity && rng() < 0.08) {
          // Allies fracture into bitter rivals under instability or factional paranoia!
          existing.type = 'rival';
          existing.strength = 60;
          logs.push({
            id: `log_${state.nextUid++}`,
            year: state.year,
            era: state.era,
            kind: 'relation',
            highlight: true,
            text: `⚡ 猜忌生變：${a.name}與${b.name}因政見不合當街反目，昔日盟友化為死敵！`,
          });
        } else if (dist <= 3) {
          existing.strength = Math.min(100, existing.strength + 4);
        }
        continue;
      }

      const conflicting = arePersonalitiesConflicting(a.figureId, b.figureId);
      const hasAcademy = state.wondersBuilt.includes('academy_gate');

      if (dist > 3) {
        // City-wide ideological clash even across the 9x9 island!
        if (!conflicting || rng() >= 0.14) continue;
        const rel: Relation = {
          id: `rel_${state.nextUid++}`,
          aUid: a.uid,
          bUid: b.uid,
          type: 'rival',
          strength: 55,
          formedYear: state.year,
        };
        state.relations.push(rel);
        newRelations.push(rel);
        logs.push({
          id: `log_${state.nextUid++}`,
          year: state.year,
          era: state.era,
          kind: 'relation',
          text: `🔥 隔空論戰：${a.name}與${b.name}於議事堂針鋒相對，不打照面也結為宿敵！`,
        });
        continue;
      }

      // Widened 9x9 encounter chance (dist <= 3)
      const formChance = hasAcademy ? 0.42 : 0.34;
      if (rng() > formChance) continue;

      const ageDiff = Math.abs(a.age - b.age);

      let type: RelationType = 'ally';
      let mentorUid: string | undefined;

      if (conflicting && rng() < 0.78) {
        type = 'rival';
      } else if (ageDiff >= 10) {
        type = 'mentor';
        mentorUid = a.age >= b.age ? a.uid : b.uid;
      } else {
        type = 'ally';
      }

      const rel: Relation = {
        id: `rel_${state.nextUid++}`,
        aUid: a.uid,
        bUid: b.uid,
        type,
        strength: type === 'rival' ? 55 : 50,
        formedYear: state.year,
        mentorUid,
      };
      state.relations.push(rel);
      newRelations.push(rel);

      const master = mentorUid === a.uid ? a : b;
      const student = mentorUid === a.uid ? b : a;
      const text =
        type === 'mentor'
          ? `${student.name}向${master.name}拜師學藝，準備接棒衣缽！`
          : type === 'rival'
            ? `${a.name}與${b.name}在街口吵到臉紅脖子粗，結為宿敵！`
            : `${a.name}與${b.name}一見如故，在營火邊暢聊到天亮。`;

      logs.push({
        id: `log_${state.nextUid++}`,
        year: state.year,
        era: state.era,
        kind: 'relation',
        text,
      });
    }
  }

  return { newRelations, logs };
}
