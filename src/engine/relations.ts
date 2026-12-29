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

export function arePersonalitiesConflicting(aId: string, bId: string): boolean {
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

export interface RelationSynergySummary {
  allyCount: number;
  mentorCount: number;
  rivalCount: number;
  cappedAlly: number;
  cappedMentor: number;
  cappedRival: number;
  techDelta: number;
  prosperityDelta: number;
  militaryDelta: number;
  stabilityDelta: number;
  techTreeSpeedBonus: number;
}

/**
 * Computes capped live B2 relation synergies so economy remains balanced while relations matter.
 * Caps: ally <= 3 (+0.28 pros / +0.10 stab each), mentor <= 2 (+0.30 tech / +4% tree speed each),
 * rival <= 3 (+0.18 mil / +0.22 tech / -0.22 stab each).
 */
export function computeRelationSynergies(state: CityState): RelationSynergySummary {
  const livingUids = new Set(state.figures.filter((f) => f.alive).map((f) => f.uid));
  let allyCount = 0;
  let mentorCount = 0;
  let rivalCount = 0;

  for (const r of state.relations) {
    if (!livingUids.has(r.aUid) || !livingUids.has(r.bUid)) continue;
    if (r.type === 'ally') allyCount += 1;
    else if (r.type === 'mentor') mentorCount += 1;
    else if (r.type === 'rival') rivalCount += 1;
  }

  const cappedAlly = Math.min(3, allyCount);
  const cappedMentor = Math.min(2, mentorCount);
  const cappedRival = Math.min(3, rivalCount);

  return {
    allyCount,
    mentorCount,
    rivalCount,
    cappedAlly,
    cappedMentor,
    cappedRival,
    techDelta: Number((cappedMentor * 0.3 + cappedRival * 0.22).toFixed(2)),
    prosperityDelta: Number((cappedAlly * 0.28).toFixed(2)),
    militaryDelta: Number((cappedRival * 0.18).toFixed(2)),
    stabilityDelta: Number((cappedAlly * 0.1 - cappedRival * 0.22).toFixed(2)),
    techTreeSpeedBonus: Math.min(0.08, Number((cappedMentor * 0.04).toFixed(2))),
  };
}

export function moveWithSocialGravity(state: CityState, rng: RngFn, gridSize = 9): void {
  const living = state.figures.filter((f) => f.alive);
  if (living.length === 0) return;
  const livingByUid = new Map(living.map((f) => [f.uid, f]));
  const occupied = new Set(living.map((f) => `${f.gridX},${f.gridY}`));
  const blockedBuildings = new Set(
    state.buildings
      .filter((b) => b.kind !== 'campfire')
      .map((b) => `${b.gridX},${b.gridY}`),
  );

  const dirs: Array<[number, number]> = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  for (const fig of living) {
    if ((fig.sceneLockTicks ?? 0) > 0) continue;

    // Pick strongest living relational partner to gravitate toward (adjacent 1-tile, no stacking)
    const partners = state.relations
      .filter((r) => r.aUid === fig.uid || r.bUid === fig.uid)
      .map((r) => {
        const otherUid = r.aUid === fig.uid ? r.bUid : r.aUid;
        return { rel: r, other: livingByUid.get(otherUid) };
      })
      .filter((x): x is { rel: Relation; other: FigureInstance } => Boolean(x.other))
      .sort((a, b) => b.rel.strength - a.rel.strength);

    const targetPartner = partners[0]?.other;
    const oldKey = `${fig.gridX},${fig.gridY}`;

    let moved = false;
    if (targetPartner) {
      const dist = Math.abs(fig.gridX - targetPartner.gridX) + Math.abs(fig.gridY - targetPartner.gridY);
      if (dist > 1 && rng() < 0.72) {
        const candidates = dirs
          .map(([dx, dy]) => ({ nx: fig.gridX + dx, ny: fig.gridY + dy }))
          .filter(
            ({ nx, ny }) =>
              nx >= 0 &&
              nx < gridSize &&
              ny >= 0 &&
              ny < gridSize &&
              !occupied.has(`${nx},${ny}`),
          )
          .map((c) => ({
            ...c,
            nd: Math.abs(c.nx - targetPartner.gridX) + Math.abs(c.ny - targetPartner.gridY),
            blocked: blockedBuildings.has(`${c.nx},${c.ny}`),
          }))
          .filter((c) => c.nd >= 1 && c.nd < dist)
          .sort((a, b) => Number(a.blocked) - Number(b.blocked) || a.nd - b.nd);

        if (candidates.length > 0) {
          const best = candidates[0];
          occupied.delete(oldKey);
          fig.gridX = best.nx;
          fig.gridY = best.ny;
          fig.targetX = best.nx;
          fig.targetY = best.ny;
          occupied.add(`${best.nx},${best.ny}`);
          moved = true;
        }
      }
    }

    if (!moved && rng() < 0.55) {
      const candidates = dirs
        .map(([dx, dy]) => ({ nx: fig.gridX + dx, ny: fig.gridY + dy }))
        .filter(
          ({ nx, ny }) =>
            nx >= 0 &&
            nx < gridSize &&
            ny >= 0 &&
            ny < gridSize &&
            !occupied.has(`${nx},${ny}`),
        );
      if (candidates.length > 0) {
        const open = candidates.filter((c) => !blockedBuildings.has(`${c.nx},${c.ny}`));
        const pool = open.length > 0 ? open : candidates;
        const pick = pool[Math.floor(rng() * pool.length)];
        occupied.delete(oldKey);
        fig.gridX = pick.nx;
        fig.gridY = pick.ny;
        fig.targetX = pick.nx;
        fig.targetY = pick.ny;
        occupied.add(`${pick.nx},${pick.ny}`);
      }
    }
  }
}

export interface FigureRelationDetail {
  rel: Relation;
  partner: FigureInstance;
  roleLabel: string;
  effectText: string;
  isLiving: boolean;
}

export function getFigureRelationSummary(
  state: CityState,
  figUid: string,
): FigureRelationDetail[] {
  const figByUid = new Map(state.figures.map((f) => [f.uid, f]));
  const items: FigureRelationDetail[] = [];

  for (const rel of state.relations) {
    if (rel.aUid !== figUid && rel.bUid !== figUid) continue;
    const otherUid = rel.aUid === figUid ? rel.bUid : rel.aUid;
    const partner = figByUid.get(otherUid);
    if (!partner) continue;

    let roleLabel = '盟友';
    let effectText = '繁榮+0.28 · 安定+0.10';
    if (rel.type === 'mentor') {
      if (rel.mentorUid === figUid) {
        roleLabel = '門徒';
      } else {
        roleLabel = '師父';
      }
      effectText = '科技+0.30 · 研發+4%';
    } else if (rel.type === 'rival') {
      roleLabel = '宿敵';
      effectText = '武+0.18 · 科+0.22 · 安-0.22';
    }

    items.push({
      rel,
      partner,
      roleLabel,
      effectText,
      isLiving: partner.alive,
    });
  }

  return items.sort(
    (a, b) => Number(b.isLiving) - Number(a.isLiving) || b.rel.strength - a.rel.strength,
  );
}

