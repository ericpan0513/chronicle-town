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

export function updateRelations(
  state: CityState,
  rng: RngFn,
): { newRelations: Relation[]; logs: LogEntry[] } {
  const living = state.figures.filter((f) => f.alive);
  const newRelations: Relation[] = [];
  const logs: LogEntry[] = [];

  for (let i = 0; i < living.length; i += 1) {
    for (let j = i + 1; j < living.length; j += 1) {
      const a = living[i];
      const b = living[j];
      const dist = Math.abs(a.gridX - b.gridX) + Math.abs(a.gridY - b.gridY);
      if (dist > 1) continue;

      const existing = getRelation(state.relations, a.uid, b.uid);
      if (existing) {
        existing.strength = Math.min(100, existing.strength + 4);
        continue;
      }

      // Chance to form a new relation when adjacent
      const hasAcademy = state.wondersBuilt.includes('academy_gate');
      const formChance = hasAcademy ? 0.32 : 0.24;
      if (rng() > formChance) continue;

      const conflicting = arePersonalitiesConflicting(a.figureId, b.figureId);
      const ageDiff = Math.abs(a.age - b.age);

      let type: RelationType = 'ally';
      let mentorUid: string | undefined;

      if (conflicting && rng() < 0.72) {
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
        strength: 50,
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
