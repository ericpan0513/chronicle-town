import type { CityState, EraId } from '../engine/types';
import { getCachedPixelSprite, PIXEL_INK } from './pixelEngine';

export type CitizenRole = 'folk' | 'worker' | 'scholar' | 'militia';

export const CITIZEN_SPRITE_W = 20;
export const CITIZEN_SPRITE_H = 28;

const ERA_OUTFIT_PALETTES: Record<EraId, string[]> = {
  1: ['#a37040', '#8c5a32', '#b88856', '#7a5236'], // hides & pelts
  2: ['#d9c7a3', '#c47447', '#5d8270', '#a68256'], // classical linen & ochre
  3: ['#547c9e', '#c75c50', '#679164', '#b88c3e'], // Tang/Song hanfu
  4: ['#4a5766', '#75503b', '#3f6359', '#8a4640'], // Victorian coats & vests
  5: ['#4685b8', '#d45e55', '#4f9c73', '#6e5ca8'], // modern hoodies & jackets
};

const HAIR_COLORS = ['#2e221b', '#453124', '#5c402c', '#3b2b20'];
const SKIN_COLORS = ['#f5d2b3', '#ecc29c', '#f2cba8', '#e3b38a'];

export interface CitizenSpriteOpts {
  era: EraId;
  role: CitizenRole;
  variant: number; // 0..3
  frame: 0 | 1;
  masked: boolean;
  poetic: boolean;
  superstitious: boolean;
}

export function getCitizenSprite(opts: CitizenSpriteOpts): HTMLCanvasElement {
  const v = ((opts.variant % 4) + 4) % 4;
  const key = `cit_e${opts.era}_${opts.role}_v${v}_f${opts.frame}_m${opts.masked ? 1 : 0}_p${opts.poetic ? 1 : 0}_s${opts.superstitious ? 1 : 0}`;

  return getCachedPixelSprite(key, CITIZEN_SPRITE_W, CITIZEN_SPRITE_H, (pc) => {
    const cx = 10;
    const outfit = ERA_OUTFIT_PALETTES[opts.era][v];
    const hair = HAIR_COLORS[v];
    const skin = SKIN_COLORS[v];
    const bob = opts.frame === 1 ? -1 : 0;

    // Soft ground shadow (no wooden standee base -> clearly distinct from historical legends)
    pc.ellipse(cx, 25, 5, 2, 'rgba(38, 25, 14, 0.25)');

    // 2-frame brisk walking legs
    const leftLegY = opts.frame === 0 ? 22 : 21;
    const rightLegY = opts.frame === 0 ? 21 : 22;
    const pants = opts.era >= 4 ? '#343c47' : opts.era === 1 ? '#6e492a' : '#4f4338';
    pc.rect(cx - 3, leftLegY, 2, 3, pants);
    pc.rect(cx + 1, rightLegY, 2, 3, pants);

    // Body / tunic
    const bodyTop = 14 + bob;
    pc.outlineRect(cx - 4, bodyTop, 8, 8, outfit);
    // Subtle Era trim / sash
    if (opts.era === 1) {
      // Diagonal hide strap
      pc.line(cx - 3, bodyTop + 1, cx + 2, bodyTop + 5, '#59371d');
    } else if (opts.era === 3) {
      // Tang crossed collar + waist sash
      pc.hline(cx - 3, cx + 2, bodyTop + 4, '#f0d799');
    } else if (opts.era === 4) {
      // Victorian shirt lapel / buttons
      pc.vline(cx, bodyTop + 1, bodyTop + 5, '#f2eadc');
    } else if (opts.era === 5) {
      // Modern hoodie pocket / collar
      pc.hline(cx - 2, cx + 1, bodyTop + 1, '#f7f7f7');
    }

    // Head
    const headTop = 7 + bob;
    pc.outlineRect(cx - 3, headTop, 6, 6, skin);
    // Crisp eyes
    pc.px(cx - 2, headTop + 3, PIXEL_INK);
    pc.px(cx + 1, headTop + 3, PIXEL_INK);

    // Hair & Era Headgear
    pc.rect(cx - 3, headTop - 1, 6, 2, hair);
    if (opts.era === 1) {
      pc.px(cx - 3, headTop + 1, hair);
      pc.px(cx + 2, headTop + 1, hair);
    } else if (opts.era === 2) {
      // Classical headband / bun
      pc.hline(cx - 3, cx + 2, headTop, '#e8d8b5');
    } else if (opts.era === 3 && opts.role === 'worker') {
      // Conical bamboo rain hat (斗笠)
      pc.hline(cx - 5, cx + 4, headTop, '#c9a66b');
      pc.hline(cx - 3, cx + 2, headTop - 1, '#dfc084');
      pc.px(cx, headTop - 2, '#a68248');
    } else if (opts.era === 4) {
      // Flat cap / bowler hat
      pc.rect(cx - 3, headTop - 2, 6, 2, '#3a424d');
      pc.hline(cx - 4, cx + 3, headTop, '#262c33');
    } else if (opts.era === 5 && opts.role === 'militia') {
      pc.rect(cx - 3, headTop - 2, 6, 2, '#2d4b73');
      pc.px(cx, headTop - 1, '#f2cc59');
    }

    // Contextual Plague Mask Overlay (`plague_shadow` scar)
    if (opts.masked) {
      if (opts.era <= 4) {
        // Tiny plague beak mask
        pc.rect(cx - 2, headTop + 3, 5, 2, '#e8e2d5');
        pc.px(cx + 3, headTop + 4, '#d1c8b8');
      } else {
        // Crisp white medical face mask
        pc.rect(cx - 2, headTop + 3, 4, 2, '#f7fbff');
      }
    }

    // Role / Ethos Handheld Props (right hand side)
    const handX = cx + 4;
    const handY = bodyTop + 3;
    if (opts.role === 'worker') {
      if (opts.era === 1) {
        // Stone axe
        pc.vline(handX, handY - 3, handY + 3, '#7a5230');
        pc.rect(handX - 1, handY - 4, 3, 2, '#8f8b84');
      } else if (opts.era <= 3) {
        // Wooden hoe / mallet
        pc.vline(handX, handY - 3, handY + 3, '#8c5e35');
        pc.hline(handX - 1, handX + 1, handY - 3, '#b0a99d');
      } else if (opts.era === 4) {
        // Steel wrench
        pc.vline(handX, handY - 3, handY + 2, '#9aa6b2');
        pc.px(handX + 1, handY - 3, '#d6dfe8');
      } else {
        // Modern glowing tablet
        pc.outlineRect(handX - 1, handY - 2, 4, 4, '#7cd9f5');
      }
    } else if (opts.role === 'scholar') {
      if (opts.era <= 3) {
        // Bamboo scroll / book
        pc.outlineRect(handX - 1, handY - 2, 3, 5, '#f2e4c2');
        pc.px(handX, handY, '#9e2a2b');
      } else if (opts.era === 4) {
        // Folded newspaper
        pc.outlineRect(handX - 1, handY - 2, 4, 4, '#ebe8df');
        pc.hline(handX, handX + 1, handY, '#47433e');
      } else {
        // Modern glowing smartphone
        pc.outlineRect(handX, handY - 2, 3, 4, '#242b33');
        pc.px(handX + 1, handY - 1, '#72e6ff');
      }
    } else if (opts.role === 'militia') {
      if (opts.era <= 3) {
        // Tall spear / halberd
        pc.vline(handX, handY - 7, handY + 4, '#7d5430');
        pc.px(handX, handY - 8, '#cfd6de');
        if (opts.era === 3) pc.px(handX + 1, handY - 6, '#c9382b');
      } else if (opts.era === 4) {
        // Musket
        pc.vline(handX, handY - 6, handY + 3, '#543c29');
        pc.vline(handX, handY - 7, handY - 4, '#8d96a1');
      } else {
        // Modern shield/badge
        pc.outlineRect(handX - 1, handY - 2, 3, 4, '#3b6ea5');
        pc.px(handX, handY, '#ffe066');
      }
    } else if (opts.poetic) {
      // Folding fan in poetic ethos
      pc.rect(handX - 1, handY - 2, 3, 3, '#f7e6c4');
      pc.px(handX, handY - 2, '#d46a7e');
    } else if (opts.superstitious) {
      // Glowing incense stick
      pc.vline(handX, handY - 3, handY + 1, '#9c6631');
      pc.px(handX, handY - 4, '#ff7733');
    }
  });
}

export function pickCitizenStreetBubble(state: CityState, rng: () => number = Math.random): string {
  const pool: string[] = [];
  const scars = new Set((state.activeScars ?? []).map((s) => s.id));

  if (scars.has('plague_shadow')) {
    pool.push('快把口罩戴好！', '聽說草藥漲價了…');
  }
  if (scars.has('war_ravaged')) {
    pool.push('什麼時候才停戰啊', '屋頂又漏水了…');
  }
  if (scars.has('volcanic_winter')) {
    pool.push('今年怎麼這麼冷！', '多囤點炭火吧');
  }
  if ((state.citizenStrikeYears ?? 0) > 0) {
    pool.push('關門罷市！抗議重稅！', '大家別開工了！', '官府快聽聽民聲！');
  }
  if ((state.citizenBoomYears ?? 0) > 0) {
    pool.push('🏮 今晚夜市好熱鬧！', '生意興隆數錢手軟！', '住在這座紙島真幸福！');
  }
  if ((state.diplomacy?.blockadeYearsLeft ?? 0) > 0) {
    pool.push('港口被封鎖，物價漲啦！', '鄰邦船隊堵在海峽口…');
  }
  if (state.stats.stability < 38 || (state.citizenMorale ?? 64) < 38) {
    pool.push('這日子快過不下去啦', '大家上街陳情吧！', '稅收別再漲了…');
  }

  if (state.electedLeaderUid) {
    const leader = state.figures.find((f) => f.alive && f.uid === state.electedLeaderUid);
    if (leader) {
      pool.push(`投給${leader.name}真沒錯！`, `${leader.name}大人加油！`);
    }
  }

  if (state.civTags.includes('poetic')) {
    pool.push('月色正好，來首詩！', '街尾新開了詩社');
  }
  if (state.civTags.includes('martial')) {
    pool.push('早起操練保家衛國！', '城防越來越氣派');
  }
  if (state.civTags.includes('enlightened')) {
    pool.push('今晚去書院旁聽！', '剛學會算數真好用');
  }
  if (state.civTags.includes('superstitious')) {
    pool.push('先賢石碑好靈驗！', '燒柱香保平安');
  }

  if (state.regime === 'anarchy_commune') {
    pool.push('自己管自己真快活！', '今晚開里民大會');
  }

  // Era ambient flavor
  const eraLines: Record<EraId, string[]> = {
    1: ['烤肉真香！', '石斧越磨越利了', '部落人越來越多了'],
    2: ['市集好熱鬧啊', '聽說城裡來了大人物', '磚瓦房比草屋暖和'],
    3: ['長安夜市真美！', '飛簷掛紅燈籠真喜氣', '書院天天客滿'],
    4: ['蒸汽機轟隆隆響！', '看今日頭版報紙！', '工廠招人薪水不錯'],
    5: ['摩天樓 Wi-Fi 滿格！', '聽說準備發射火箭了', '外送怎麼還沒到'],
  };
  pool.push(...eraLines[state.era]);

  return pool[Math.floor(rng() * pool.length)] ?? '今天天氣真好！';
}
