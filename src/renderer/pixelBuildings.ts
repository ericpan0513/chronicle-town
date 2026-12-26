import type { BuildingInstance, EraId, WonderDef } from '../engine/types';
import { getCachedPixelSprite, PIXEL_INK, PixelCanvas } from './pixelEngine';

const BLD_W = 56;
const BLD_H = 64;
const BLD_CX = 28;
const BLD_BASE_Y = 55;

const WONDER_W = 68;
const WONDER_H = 78;
const WONDER_CX = 34;
const WONDER_BASE_Y = 68;

/**
 * Generates and caches a crisp 56x64 true 2.5D isometric pixel sprite for all 25
 * (5 Eras x 5 Building Types) generic city buildings.
 */
export function getGenericBuildingSprite(
  era: EraId,
  kind: Exclude<BuildingInstance['kind'], 'campfire' | 'wonder'>,
): HTMLCanvasElement {
  return getCachedPixelSprite(`bld_e${era}_${kind}`, BLD_W, BLD_H, (pc) => {
    // Subtle isometric ground plinth shadow
    pc.isoDiamond(BLD_CX, BLD_BASE_Y + 1, 21, 10, 'rgba(42, 28, 16, 0.22)');

    if (era === 1) drawEra1PixelBuilding(pc, kind);
    else if (era === 2) drawEra2PixelBuilding(pc, kind);
    else if (era === 3) drawEra3PixelBuilding(pc, kind);
    else if (era === 4) drawEra4PixelBuilding(pc, kind);
    else drawEra5PixelBuilding(pc, kind);
  });
}

// =========================================================================
// ERA 1: Prehistoric / Stone Age (Thatched Huts, Stone Knapping, Megaliths)
// =========================================================================
function drawEra1PixelBuilding(
  pc: PixelCanvas,
  kind: Exclude<BuildingInstance['kind'], 'campfire' | 'wonder'>,
): void {
  const cx = BLD_CX;
  const by = BLD_BASE_Y;

  if (kind === 'housing') {
    // Cozy conical thatched straw hut with timber walls & stacked logs
    pc.isoBox({
      cx,
      baseY: by,
      rx: 13,
      ry: 6,
      h: 9,
      top: '#b38b59',
      left: '#a67b4b',
      right: '#7d5934',
      leftAccent: '#8c6438',
      rightAccent: '#634323',
    });
    // Dark arched doorway on front-left wall
    pc.rect(cx - 7, by - 7, 4, 5, '#3b2414');
    pc.hline(cx - 6, cx - 4, by - 8, '#3b2414');
    // Conical thatched straw roof
    pc.isoConeRoof({
      cx,
      eaveY: by - 11,
      rx: 17,
      ry: 8,
      peakH: 15,
      light: '#e6c373',
      mid: '#cfa352',
      dark: '#9e7634',
    });
    // Stacked firewood logs & rocks in front
    pc.rect(cx + 8, by - 2, 5, 3, '#6e4726');
    pc.hline(cx + 9, cx + 12, by - 2, '#996a3f');
    pc.rect(cx - 15, by - 2, 4, 2, '#8b857b');
  } else if (kind === 'workshop') {
    // Open timber lean-to with stone anvil & glowing ember pit
    pc.isoDiamond(cx, by - 3, 16, 8, '#c2ad8a', '#b39d79', PIXEL_INK);
    // Four wooden support posts
    pc.vline(cx - 12, by - 20, by - 5, '#6b4524');
    pc.vline(cx - 11, by - 20, by - 5, '#8c5e35');
    pc.vline(cx + 11, by - 18, by - 5, '#59371b');
    pc.vline(cx, by - 14, by - 1, '#6b4524');
    // Slanted thatch/bark lean-to roof
    pc.isoPitchedRoof({
      cx,
      eaveY: by - 15,
      rx: 16,
      ry: 7,
      peakH: 8,
      leftCol: '#b88549',
      rightCol: '#8c6030',
      tileAccent: '#9e703b',
      ridgeCol: '#d9b06c',
    });
    // Stone anvil + glowing flint fire
    pc.outlineRect(cx - 6, by - 9, 6, 5, '#7e8082');
    pc.rect(cx + 3, by - 7, 4, 3, '#e86827');
    pc.px(cx + 4, by - 8, '#ffd454');
  } else if (kind === 'market') {
    // Prehistoric Roast & Barter Ground: wooden spit, clay pots, stone slab
    pc.isoDiamond(cx, by - 3, 17, 8, '#ccb58b', '#bfa578', PIXEL_INK);
    // Wooden spit frame
    pc.vline(cx - 9, by - 20, by - 6, '#6e4726');
    pc.vline(cx + 7, by - 16, by - 3, '#57361a');
    pc.line(cx - 9, by - 17, cx + 7, by - 13, '#8f6339');
    // Hanging roasted meat & furs
    pc.outlineRect(cx - 4, by - 16, 6, 5, '#b84a2c');
    pc.px(cx - 2, by - 15, '#e89568');
    // Small fire underneath
    pc.rect(cx - 3, by - 7, 4, 2, '#f27229');
    pc.px(cx - 2, by - 8, '#ffe066');
    // Clay barter pots
    pc.outlineRect(cx + 8, by - 8, 4, 5, '#c46c43');
    pc.outlineRect(cx - 13, by - 6, 4, 4, '#b85c37');
  } else if (kind === 'barracks') {
    // Palisade Watchtower with wooden ladder & red tribal pennant
    pc.isoBox({
      cx,
      baseY: by,
      rx: 12,
      ry: 6,
      h: 7,
      top: '#a88352',
      left: '#8c6338',
      right: '#694726',
      leftAccent: '#75502b',
    });
    // Tall timber legs & upper platform
    for (const lx of [-7, 6]) {
      pc.rect(cx + lx, by - 24, 2, 16, '#5c3c1e');
    }
    pc.isoBox({
      cx,
      baseY: by - 16,
      rx: 10,
      ry: 5,
      h: 6,
      top: '#c9a26b',
      left: '#9e7242',
      right: '#755029',
    });
    // Spear flag pole + crimson banner
    pc.vline(cx + 7, by - 38, by - 22, PIXEL_INK);
    pc.rect(cx + 8, by - 37, 7, 4, '#c7382c');
    pc.rect(cx + 10, by - 36, 3, 2, '#f2c14e');
  } else {
    // Academy: Elder Megalith Council Stones
    pc.isoDiamond(cx, by - 3, 17, 8, '#a4b078', '#909e65', PIXEL_INK);
    // Standing trilithon megalith arch
    pc.isoBox({
      cx: cx - 7,
      baseY: by - 3,
      rx: 4,
      ry: 2,
      h: 16,
      top: '#aba69c',
      left: '#948f84',
      right: '#706c63',
    });
    pc.isoBox({
      cx: cx + 7,
      baseY: by - 3,
      rx: 4,
      ry: 2,
      h: 16,
      top: '#aba69c',
      left: '#948f84',
      right: '#706c63',
    });
    // Lintel stone on top
    pc.isoBox({
      cx,
      baseY: by - 18,
      rx: 13,
      ry: 4,
      h: 5,
      top: '#bab5ab',
      left: '#9e988e',
      right: '#7a756c',
    });
    // Glowing carved rune tablet in center
    pc.outlineRect(cx - 2, by - 12, 5, 8, '#d4cdb8');
    pc.px(cx, by - 10, '#4ba89b');
    pc.px(cx, by - 8, '#4ba89b');
  }
}

// =========================================================================
// ERA 2: Bronze & Classical Age (Brick Courtyards, Foundries, Stone Forts)
// =========================================================================
function drawEra2PixelBuilding(
  pc: PixelCanvas,
  kind: Exclude<BuildingInstance['kind'], 'campfire' | 'wonder'>,
): void {
  const cx = BLD_CX;
  const by = BLD_BASE_Y;

  if (kind === 'housing') {
    // Classical brick courtyard house with terracotta tiled roof (matches reference!)
    pc.isoBox({
      cx,
      baseY: by,
      rx: 15,
      ry: 7,
      h: 12,
      top: '#dfd0b4',
      left: '#e0caa4',
      right: '#bfa37a',
      leftAccent: '#cfB58c',
      rightAccent: '#a88c63',
    });
    pc.isoPitchedRoof({
      cx,
      eaveY: by - 14,
      rx: 17,
      ry: 8,
      peakH: 10,
      leftCol: '#d47448',
      rightCol: '#a6502d',
      tileAccent: '#bf6037',
      ridgeCol: '#e8a26b',
    });
    // Wooden doorway & warm window
    pc.rect(cx - 7, by - 8, 4, 6, '#5c3920');
    pc.isoWindow(cx, by, 15, 7, 12, 'right', 0.55, 4, 4, 4, '#f7d87c');
    // Clay amphora by door
    pc.outlineRect(cx - 13, by - 5, 3, 4, '#c76f46');
  } else if (kind === 'workshop') {
    // Bronze Metallurgy Foundry with glowing furnace arch & stone chimney
    pc.isoBox({
      cx,
      baseY: by,
      rx: 15,
      ry: 7,
      h: 13,
      top: '#b8a995',
      left: '#c2b097',
      right: '#94836c',
      leftAccent: '#ab9980',
    });
    pc.isoPitchedRoof({
      cx: cx - 2,
      eaveY: by - 15,
      rx: 14,
      ry: 7,
      peakH: 8,
      leftCol: '#8f694b',
      rightCol: '#694a32',
      tileAccent: '#78553b',
    });
    // Stone furnace stack
    pc.isoBox({
      cx: cx + 9,
      baseY: by - 14,
      rx: 4,
      ry: 2,
      h: 15,
      top: '#4a433d',
      left: '#998977',
      right: '#706355',
    });
    // Glowing molten bronze furnace mouth
    pc.outlineRect(cx - 9, by - 9, 6, 6, '#f06a22');
    pc.rect(cx - 7, by - 7, 3, 3, '#ffe066');
  } else if (kind === 'market') {
    // Classical Colonnade Agora with striped merchant awning
    pc.isoBox({
      cx,
      baseY: by,
      rx: 16,
      ry: 8,
      h: 4,
      top: '#e8dec8',
      left: '#d4c6ab',
      right: '#b0a084',
    });
    // Marble columns
    for (const ox of [-10, -4, 4, 10]) {
      pc.rect(cx + ox, by - 17, 2, 12, '#f2ead9');
      pc.vline(cx + ox + 2, by - 17, by - 6, '#8a7a63');
    }
    // Red & cream striped bazaar canopy
    pc.isoPitchedRoof({
      cx,
      eaveY: by - 17,
      rx: 17,
      ry: 8,
      peakH: 9,
      leftCol: '#c94336',
      rightCol: '#992d24',
      tileAccent: '#f5ebd6',
      ridgeCol: '#e5b84b',
    });
    // Goods crates
    pc.outlineRect(cx - 3, by - 8, 5, 4, '#c48f45');
  } else if (kind === 'barracks') {
    // Stone Gatehouse Bastion with crenellations & bronze shields
    pc.isoBox({
      cx,
      baseY: by,
      rx: 15,
      ry: 7,
      h: 18,
      top: '#d4cab8',
      left: '#bdb29d',
      right: '#918673',
      leftAccent: '#a89c87',
    });
    // Battlement merlons along top
    for (let i = -12; i <= 12; i += 6) {
      pc.outlineRect(cx + i - 1, by - 26 + Math.abs(i) * 0.3, 4, 4, '#cfc4b0');
    }
    // Arched fortress gate
    pc.rect(cx - 8, by - 10, 5, 7, '#3a2719');
    pc.hline(cx - 7, cx - 4, by - 11, '#3a2719');
    // War banner
    pc.vline(cx, by - 36, by - 22, PIXEL_INK);
    pc.rect(cx + 1, by - 35, 8, 5, '#9e2a2b');
    pc.rect(cx + 3, by - 34, 4, 2, '#e5b84b');
  } else {
    // Academy: Bamboo Scroll Classical Hall with marble steps
    pc.isoBox({
      cx,
      baseY: by,
      rx: 16,
      ry: 8,
      h: 4,
      top: '#ebe2cf',
      left: '#d4c8b2',
      right: '#b0a38b',
    });
    pc.isoBox({
      cx,
      baseY: by - 4,
      rx: 13,
      ry: 6,
      h: 13,
      top: '#f2ead9',
      left: '#e8dec9',
      right: '#c4b89f',
    });
    pc.isoPitchedRoof({
      cx,
      eaveY: by - 19,
      rx: 17,
      ry: 8,
      peakH: 10,
      leftCol: '#4c7566',
      rightCol: '#345448',
      tileAccent: '#3d6356',
      ridgeCol: '#e5b84b',
    });
    // Gold plaque above entrance
    pc.outlineRect(cx - 7, by - 16, 6, 3, '#e5b84b');
  }
}

// =========================================================================
// ERA 3: Feudal & Golden Age (Curved-Eave Pagodas, Waterwheels, Guildhalls)
// =========================================================================
function drawEra3PixelBuilding(
  pc: PixelCanvas,
  kind: Exclude<BuildingInstance['kind'], 'campfire' | 'wonder'>,
): void {
  const cx = BLD_CX;
  const by = BLD_BASE_Y;

  if (kind === 'housing') {
    // Tang/Song curved-eave timber house with glowing red lantern (matches reference!)
    pc.isoBox({
      cx,
      baseY: by,
      rx: 15,
      ry: 7,
      h: 3,
      top: '#c4b8a6',
      left: '#aba08e',
      right: '#857b6c',
    });
    pc.isoBox({
      cx,
      baseY: by - 3,
      rx: 13,
      ry: 6,
      h: 14,
      top: '#e8dcc5',
      left: '#ebdDC3',
      right: '#c4b397',
      leftAccent: '#7d4f2b',
      rightAccent: '#613c1f',
    });
    // Warm lattice windows
    pc.isoWindow(cx, by - 3, 13, 6, 14, 'left', 0.45, 5, 5, 5, '#ffd978', '#6b4122');
    pc.isoWindow(cx, by - 3, 13, 6, 14, 'right', 0.45, 5, 5, 5, '#f2bc52', '#523018');
    // Curved dark-tile roof
    pc.isoPitchedRoof({
      cx,
      eaveY: by - 19,
      rx: 17,
      ry: 8,
      peakH: 12,
      leftCol: '#495461',
      rightCol: '#2e3640',
      tileAccent: '#3b4552',
      ridgeCol: '#d9b562',
      upturned: true,
    });
    // Glowing red paper lantern hanging under right eave!
    pc.vline(cx + 15, by - 18, by - 15, PIXEL_INK);
    pc.outlineRect(cx + 13, by - 15, 4, 5, '#e8412c');
    pc.px(cx + 15, by - 13, '#ffe278');
  } else if (kind === 'workshop') {
    // Waterwheel Silk Mill with wooden waterwheel on right wall
    pc.isoBox({
      cx: cx - 2,
      baseY: by,
      rx: 13,
      ry: 6,
      h: 15,
      top: '#decfa8',
      left: '#d9c49e',
      right: '#ad9974',
      leftAccent: '#78502d',
    });
    pc.isoPitchedRoof({
      cx: cx - 2,
      eaveY: by - 17,
      rx: 15,
      ry: 7,
      peakH: 10,
      leftCol: '#695342',
      rightCol: '#4a392c',
      tileAccent: '#574334',
      upturned: true,
    });
    // Blue millstream & wooden waterwheel on right side
    pc.isoDiamond(cx + 13, by - 2, 7, 4, '#5a9ec2', '#7cb8d6');
    pc.ellipse(cx + 12, by - 10, 5, 6, '#966537', PIXEL_INK);
    pc.ellipse(cx + 12, by - 10, 2, 2, '#5a9ec2', PIXEL_INK);
  } else if (kind === 'market') {
    // Two-story Crimson Silk Road Pavilion with gold signboard
    pc.isoBox({
      cx,
      baseY: by,
      rx: 15,
      ry: 7,
      h: 12,
      top: '#d44c3c',
      left: '#ba3a2c',
      right: '#8c281e',
      leftAccent: '#e5b84b',
    });
    pc.isoPitchedRoof({
      cx,
      eaveY: by - 14,
      rx: 18,
      ry: 8,
      peakH: 7,
      leftCol: '#8f2924',
      rightCol: '#631a16',
      ridgeCol: '#f2c14e',
      upturned: true,
    });
    // Second floor gallery
    pc.isoBox({
      cx,
      baseY: by - 17,
      rx: 10,
      ry: 5,
      h: 9,
      top: '#ebd8b0',
      left: '#f0dfba',
      right: '#c7b38b',
    });
    pc.isoPitchedRoof({
      cx,
      eaveY: by - 27,
      rx: 13,
      ry: 6,
      peakH: 9,
      leftCol: '#b3382d',
      rightCol: '#7d241c',
      ridgeCol: '#ffd454',
      upturned: true,
    });
    // Lanterns
    pc.rect(cx - 15, by - 12, 3, 4, '#ff5938');
    pc.rect(cx + 13, by - 12, 3, 4, '#ff5938');
  } else if (kind === 'barracks') {
    // Stone & Timber Fortress Keep with corner pagoda turret
    pc.isoBox({
      cx,
      baseY: by,
      rx: 15,
      ry: 7,
      h: 13,
      top: '#a8a298',
      left: '#9e978c',
      right: '#756f66',
      leftAccent: '#827c72',
    });
    pc.isoBox({
      cx,
      baseY: by - 13,
      rx: 11,
      ry: 5,
      h: 11,
      top: '#dfd5c3',
      left: '#d4cab8',
      right: '#a89f8e',
    });
    pc.isoPitchedRoof({
      cx,
      eaveY: by - 25,
      rx: 15,
      ry: 7,
      peakH: 10,
      leftCol: '#3f4954',
      rightCol: '#282f38',
      ridgeCol: '#e5b84b',
      upturned: true,
    });
    // Twin battle banners
    pc.vline(cx - 13, by - 24, by - 12, PIXEL_INK);
    pc.rect(cx - 12, by - 23, 5, 4, '#c7382c');
  } else {
    // Imperial Academy (Guozijian) — Vermilion columns + Jade-green glazed roof
    pc.isoBox({
      cx,
      baseY: by,
      rx: 16,
      ry: 8,
      h: 4,
      top: '#ebe3d5',
      left: '#d6cebf',
      right: '#b0a796',
    });
    pc.isoBox({
      cx,
      baseY: by - 4,
      rx: 13,
      ry: 6,
      h: 14,
      top: '#b33b2e',
      left: '#a63326',
      right: '#7a2219',
      leftAccent: '#e8d7b5',
    });
    pc.isoPitchedRoof({
      cx,
      eaveY: by - 20,
      rx: 17,
      ry: 8,
      peakH: 12,
      leftCol: '#387a5e',
      rightCol: '#245440',
      tileAccent: '#2e664e',
      ridgeCol: '#f2c85b',
      upturned: true,
    });
    pc.outlineRect(cx - 6, by - 17, 5, 3, '#f2c85b');
  }
}

// =========================================================================
// ERA 4: Steam & Industrial Age (Victorian Brick Townhouses, Factories, Banks)
// =========================================================================
function drawEra4PixelBuilding(
  pc: PixelCanvas,
  kind: Exclude<BuildingInstance['kind'], 'campfire' | 'wonder'>,
): void {
  const cx = BLD_CX;
  const by = BLD_BASE_Y;

  if (kind === 'housing') {
    // Victorian Red-Brick Townhouse with glowing windows & chimney (matches reference!)
    pc.isoBox({
      cx,
      baseY: by,
      rx: 14,
      ry: 7,
      h: 22,
      top: '#c46b54',
      left: '#b85642',
      right: '#8c3c2e',
      leftAccent: '#9e4534',
      rightAccent: '#732e22',
    });
    // Slate pitched roof
    pc.isoPitchedRoof({
      cx,
      eaveY: by - 24,
      rx: 15,
      ry: 7,
      peakH: 11,
      leftCol: '#4b5563',
      rightCol: '#323a45',
      tileAccent: '#3d4754',
      ridgeCol: '#9aa3ad',
    });
    // Brick chimney
    pc.isoBox({
      cx: cx + 7,
      baseY: by - 27,
      rx: 3,
      ry: 1,
      h: 11,
      top: '#2e2926',
      left: '#9e4534',
      right: '#732e22',
    });
    // Two rows of warm golden lit windows
    for (const rowY of [4, 12]) {
      pc.isoWindow(cx, by, 14, 7, 22, 'left', 0.3, rowY, 3, 5, '#ffe082');
      pc.isoWindow(cx, by, 14, 7, 22, 'left', 0.72, rowY, 3, 5, '#ffe082');
      pc.isoWindow(cx, by, 14, 7, 22, 'right', 0.35, rowY, 3, 5, '#f2be54');
      pc.isoWindow(cx, by, 14, 7, 22, 'right', 0.72, rowY, 3, 5, '#f2be54');
    }
  } else if (kind === 'workshop') {
    // Red-Brick Steam Factory with twin tall smokestacks & bronze gear wheel!
    pc.isoBox({
      cx,
      baseY: by,
      rx: 16,
      ry: 8,
      h: 18,
      top: '#525b66',
      left: '#a84c3b',
      right: '#7d3427',
      leftAccent: '#8f3d2e',
      rightAccent: '#63271d',
    });
    // Sawtooth industrial roof ridge
    pc.isoPitchedRoof({
      cx: cx - 3,
      eaveY: by - 20,
      rx: 12,
      ry: 6,
      peakH: 7,
      leftCol: '#596370',
      rightCol: '#3b434d',
      ridgeCol: '#8b96a3',
    });
    // Twin tall factory chimneys
    pc.isoBox({
      cx: cx + 8,
      baseY: by - 19,
      rx: 3,
      ry: 2,
      h: 19,
      top: '#2b2623',
      left: '#964435',
      right: '#6e2e22',
    });
    pc.isoBox({
      cx: cx + 1,
      baseY: by - 22,
      rx: 2,
      ry: 1,
      h: 14,
      top: '#2b2623',
      left: '#853c2e',
      right: '#5e271c',
    });
    // Arched bright factory windows + brass gear on right wall
    pc.isoWindow(cx, by, 16, 8, 18, 'left', 0.28, 5, 4, 7, '#ffdf78');
    pc.isoWindow(cx, by, 16, 8, 18, 'left', 0.68, 5, 4, 7, '#ffdf78');
    pc.ellipse(cx + 9, by - 7, 4, 4, '#c78c38', PIXEL_INK);
    pc.px(cx + 9, by - 7, '#593b16');
  } else if (kind === 'market') {
    // Neoclassical Stock Exchange with domed rotunda & clock
    pc.isoBox({
      cx,
      baseY: by,
      rx: 16,
      ry: 8,
      h: 16,
      top: '#e3d9c5',
      left: '#dcd0b8',
      right: '#b3a58c',
      leftAccent: '#ebe2cf',
    });
    // Copper patina dome
    pc.ellipse(cx, by - 25, 10, 8, '#5a947e', PIXEL_INK);
    pc.ellipse(cx - 2, by - 27, 5, 4, '#7bb8a0');
    pc.vline(cx, by - 36, by - 32, '#e5b84b');
    // Tall classical windows & gold clock
    pc.isoWindow(cx, by, 16, 8, 16, 'left', 0.35, 5, 3, 6, '#3a4a5c');
    pc.isoWindow(cx, by, 16, 8, 16, 'left', 0.72, 5, 3, 6, '#3a4a5c');
    pc.ellipse(cx + 7, by - 13, 3, 3, '#fff7dc', '#9e7529');
  } else if (kind === 'barracks') {
    // Industrial Artillery Star Fort with iron cannon barrels
    pc.isoBox({
      cx,
      baseY: by,
      rx: 16,
      ry: 8,
      h: 15,
      top: '#8c8a84',
      left: '#787670',
      right: '#595752',
      leftAccent: '#696761',
    });
    // Armored turret cupola
    pc.isoBox({
      cx,
      baseY: by - 16,
      rx: 9,
      ry: 4,
      h: 8,
      top: '#6e7378',
      left: '#5b6066',
      right: '#41454a',
    });
    // Twin dark iron cannon barrels
    pc.line(cx - 8, by - 21, cx - 16, by - 17, '#26282b');
    pc.line(cx - 8, by - 20, cx - 16, by - 16, '#3c4045');
    pc.vline(cx + 6, by - 36, by - 24, PIXEL_INK);
    pc.rect(cx + 7, by - 35, 7, 4, '#244775');
    pc.rect(cx + 10, by - 35, 4, 4, '#c7382c');
  } else {
    // Royal Science Academy: Cream stone hall + Verdigris Observatory Dome
    pc.isoBox({
      cx,
      baseY: by,
      rx: 15,
      ry: 7,
      h: 17,
      top: '#e8dec8',
      left: '#e0d4bc',
      right: '#b8aa90',
    });
    pc.ellipse(cx, by - 25, 9, 8, '#4f8a78', PIXEL_INK);
    pc.line(cx - 2, by - 32, cx - 2, by - 18, '#2f5c4e');
    pc.isoWindow(cx, by, 15, 7, 17, 'left', 0.35, 5, 3, 6, '#ffe699');
    pc.isoWindow(cx, by, 15, 7, 17, 'right', 0.5, 5, 4, 6, '#f2ca63');
  }
}

// =========================================================================
// ERA 5: Modern & Starship Era (Glass Skyscrapers, Superconductors, AI Towers)
// =========================================================================
function drawEra5PixelBuilding(
  pc: PixelCanvas,
  kind: Exclude<BuildingInstance['kind'], 'campfire' | 'wonder'>,
): void {
  const cx = BLD_CX;
  const by = BLD_BASE_Y;

  if (kind === 'housing') {
    // Sleek Cyan-Glass Eco Skyscraper with Rooftop Garden Trees! (matches reference!)
    pc.isoBox({
      cx,
      baseY: by,
      rx: 13,
      ry: 6,
      h: 34,
      top: '#eef5f7',
      left: '#6bb0c9',
      right: '#3e7a96',
      leftAccent: '#9bd8eb',
      rightAccent: '#5496b5',
    });
    // Crisp glass mullion bands & lit interior windows
    for (let floor = 3; floor <= 29; floor += 5) {
      pc.isoWindow(cx, by, 13, 6, 34, 'left', 0.22, floor, 3, 3, '#d9f7ff', '#3a6f87');
      pc.isoWindow(cx, by, 13, 6, 34, 'left', 0.62, floor, 3, 3, floor % 10 === 3 ? '#fff3a8' : '#b8ebfa', '#3a6f87');
      pc.isoWindow(cx, by, 13, 6, 34, 'right', 0.28, floor, 3, 3, floor % 10 === 8 ? '#ffe27a' : '#7ac2db', '#285266');
      pc.isoWindow(cx, by, 13, 6, 34, 'right', 0.68, floor, 3, 3, '#7ac2db', '#285266');
    }
    // White architectural penthouse & lush pixel rooftop trees!
    pc.isoBox({
      cx: cx + 2,
      baseY: by - 36,
      rx: 6,
      ry: 3,
      h: 6,
      top: '#ffffff',
      left: '#dce8ed',
      right: '#b0c6d1',
    });
    pc.ellipse(cx - 5, by - 40, 3, 3, '#4c9952', PIXEL_INK);
    pc.px(cx - 6, by - 41, '#7fd177');
    pc.ellipse(cx + 6, by - 42, 2, 2, '#5ca85e', PIXEL_INK);
  } else if (kind === 'workshop') {
    // Superconductor Research Tower with glowing cyan plasma ring
    pc.isoBox({
      cx,
      baseY: by,
      rx: 14,
      ry: 7,
      h: 24,
      top: '#dce8f0',
      left: '#c8dbe6',
      right: '#8fa9ba',
    });
    // Glowing cyan energy ring band around mid-tower
    for (let dx = -13; dx <= 13; dx += 1) {
      const y = by - 14 + Math.round((1 - Math.abs(dx) / 14) * 6);
      pc.rect(cx + dx, y, 1, 3, dx < 0 ? '#5cebff' : '#2bc0de');
    }
    // Upper antenna spire
    pc.isoBox({
      cx,
      baseY: by - 26,
      rx: 7,
      ry: 3,
      h: 10,
      top: '#ffffff',
      left: '#b8d0de',
      right: '#7e9eb0',
    });
    pc.vline(cx, by - 47, by - 36, '#3b4e5c');
    pc.rect(cx - 1, by - 48, 3, 2, '#5cebff');
  } else if (kind === 'market') {
    // Global Compute Center Twin Neon Skyscrapers
    pc.isoBox({
      cx: cx - 4,
      baseY: by,
      rx: 10,
      ry: 5,
      h: 36,
      top: '#324459',
      left: '#3f5975',
      right: '#26384d',
      leftAccent: '#5fd4f5',
    });
    pc.isoBox({
      cx: cx + 6,
      baseY: by + 1,
      rx: 9,
      ry: 4,
      h: 27,
      top: '#3d5066',
      left: '#4c6987',
      right: '#2e4359',
    });
    // Glowing neon data tickers
    for (let fy = 4; fy <= 30; fy += 5) {
      pc.isoWindow(cx - 4, by, 10, 5, 36, 'left', 0.4, fy, 4, 2, '#69f0ff', '#1b2b3d');
    }
    pc.outlineRect(cx + 2, by - 22, 8, 4, '#ffd24d');
  } else if (kind === 'barracks') {
    // Orbital Defense Station with radar dish & blue energy core
    pc.isoBox({
      cx,
      baseY: by,
      rx: 15,
      ry: 7,
      h: 17,
      top: '#637180',
      left: '#52606e',
      right: '#38434f',
    });
    // Glowing blue shield core
    pc.ellipse(cx - 5, by - 8, 3, 3, '#4ce3ff', PIXEL_INK);
    // Dish antenna on roof
    pc.vline(cx + 2, by - 31, by - 22, '#2d3742');
    pc.ellipse(cx + 3, by - 33, 6, 4, '#dce6f0', PIXEL_INK);
    pc.px(cx + 5, by - 34, '#ff4d4d');
  } else {
    // Singularity Institute: Futuristic White Pyramid Dome
    pc.isoBox({
      cx,
      baseY: by,
      rx: 16,
      ry: 8,
      h: 7,
      top: '#e8f1f5',
      left: '#d4e2eb',
      right: '#a3b8c7',
    });
    pc.isoPitchedRoof({
      cx,
      eaveY: by - 10,
      rx: 14,
      ry: 7,
      peakH: 20,
      leftCol: '#f2f9fc',
      rightCol: '#b7d4e3',
      tileAccent: '#7dd4eb',
      ridgeCol: '#ffe26a',
    });
    pc.rect(cx - 1, by - 33, 3, 3, '#ffe26a');
  }
}

// =========================================================================
// 18 ICONIC HISTORICAL WONDERS (68x78 High-Detail Isometric Pixel Landmarks!)
// =========================================================================
export function getWonderSprite(visualType: WonderDef['visualType']): HTMLCanvasElement {
  return getCachedPixelSprite(`wonder_${visualType}`, WONDER_W, WONDER_H, (pc) => {
    const cx = WONDER_CX;
    const by = WONDER_BASE_Y;
    // Golden-rimmed landmark plinth shadow
    pc.isoDiamond(cx, by + 1, 25, 12, 'rgba(42, 26, 12, 0.25)');
    pc.isoDiamond(cx, by - 1, 22, 10, '#dfd0b0', '#d1bfa0', PIXEL_INK);

    switch (visualType) {
      case 'stone_rocket': {
        // Prehistoric Falcon 0.1 — Giant bound timber rocket on launch stones!
        pc.isoBox({ cx, baseY: by - 1, rx: 14, ry: 7, h: 4, top: '#a89f91', left: '#8f8679', right: '#6b6459' });
        // Timber rocket fuselage
        pc.outlineRect(cx - 5, by - 40, 10, 32, '#9e6b3b');
        pc.rect(cx - 3, by - 39, 3, 30, '#c28b53');
        // Pointed stone/wood nosecone
        for (let i = 0; i < 9; i += 1) {
          const hw = Math.max(0, 5 - Math.floor(i * 0.6));
          pc.hline(cx - hw, cx + hw, by - 41 - i, i % 2 === 0 ? '#d95738' : '#b83e25');
        }
        // Vine lashings
        for (const vy of [by - 16, by - 24, by - 33]) {
          pc.hline(cx - 5, cx + 5, vy, '#52803e');
          pc.hline(cx - 5, cx + 5, vy + 1, '#3a612a');
        }
        // Wooden stabilizer fins
        pc.rect(cx - 11, by - 15, 6, 7, '#754c29');
        pc.rect(cx + 5, by - 15, 6, 7, '#5c3a1e');
        break;
      }
      case 'terracotta': {
        // Terracotta Army Pit — Two crisp rows of pixel clay warriors!
        pc.isoBox({ cx, baseY: by - 1, rx: 19, ry: 9, h: 5, top: '#8f6948', left: '#755336', right: '#593d26' });
        const spots = [
          [-9, -12], [-2, -15], [5, -12],
          [-6, -7], [1, -10], [8, -7],
          [-2, -4], [4, -4],
        ];
        for (const [ox, oy] of spots) {
          pc.outlineRect(cx + ox - 2, by + oy - 9, 4, 8, '#c9976b');
          pc.outlineRect(cx + ox - 1, by + oy - 13, 3, 4, '#d9ab80');
          pc.vline(cx + ox + 2, by + oy - 14, by + oy - 3, '#524b46');
        }
        break;
      }
      case 'academy_gate': {
        // Confucian Apricot Altar Gate + Flowering Apricot Tree
        pc.isoBox({ cx, baseY: by - 1, rx: 18, ry: 9, h: 4, top: '#ebe1cc', left: '#d4c8b0', right: '#b0a38b' });
        for (const pxX of [-11, -3, 5, 12]) {
          pc.rect(cx + pxX, by - 26, 3, 21, '#a62f26');
        }
        pc.isoPitchedRoof({ cx, eaveY: by - 26, rx: 19, ry: 8, peakH: 10, leftCol: '#3c7a5c', rightCol: '#26543e', ridgeCol: '#f2c85b', upturned: true });
        pc.outlineRect(cx - 5, by - 23, 10, 4, '#f2c85b');
        // Blossom tree on left
        pc.rect(cx - 19, by - 18, 3, 12, '#694425');
        pc.ellipse(cx - 18, by - 22, 6, 5, '#f2a2b3', PIXEL_INK);
        pc.px(cx - 19, by - 23, '#ffd9e1');
        break;
      }
      case 'chibi_array': {
        // Bagua Wind Altar — Octagonal stone dais + Bagua emblem + burning braziers
        pc.isoBox({ cx, baseY: by - 1, rx: 18, ry: 9, h: 10, top: '#e3d9c5', left: '#bdb29c', right: '#8f8470' });
        pc.isoDiamond(cx, by - 14, 11, 5, '#2b2926', '#f2ece1', '#c99438');
        // Four red war banners & flame braziers
        for (const [bx, byOff] of [[-14, -14], [14, -14]]) {
          pc.vline(cx + bx, by + byOff - 16, by + byOff, PIXEL_INK);
          pc.rect(cx + bx + 1, by + byOff - 15, 6, 4, '#c7382c');
          pc.rect(cx + bx - 1, by + byOff - 3, 3, 3, '#f27824');
        }
        break;
      }
      case 'colosseum': {
        // Multi-tiered Arched Roman Colosseum
        for (let tier = 0; tier < 3; tier += 1) {
          const y = by - 5 - tier * 8;
          const rx = 20 - tier * 1;
          const ry = 10 - tier * 1;
          pc.ellipse(cx, y, rx, ry, '#decba8', PIXEL_INK);
          pc.rect(cx - rx, y - 6, rx * 2, 7, '#d1ba92');
          pc.vline(cx - rx, y - 6, y, PIXEL_INK);
          pc.vline(cx + rx, y - 6, y, PIXEL_INK);
          // Dark arches around front rim
          for (let ax = -rx + 4; ax <= rx - 5; ax += 6) {
            pc.rect(cx + ax, y - 4, 3, 5, '#473423');
          }
        }
        pc.ellipse(cx, by - 27, 18, 8, '#a68d65', PIXEL_INK);
        pc.ellipse(cx, by - 26, 13, 5, '#c9b38b');
        break;
      }
      case 'grand_library': {
        // Alexandria Grand Library + Pharos Beacon Tower
        pc.isoBox({ cx: cx - 3, baseY: by - 1, rx: 16, ry: 8, h: 15, top: '#f2ead9', left: '#e8dec9', right: '#bfb39b' });
        pc.isoPitchedRoof({ cx: cx - 3, eaveY: by - 18, rx: 17, ry: 8, peakH: 9, leftCol: '#c78c3c', rightCol: '#966424', ridgeCol: '#ffe278' });
        // Pharos lighthouse side tower
        pc.isoBox({ cx: cx + 14, baseY: by - 3, rx: 5, ry: 3, h: 28, top: '#fff4d4', left: '#ebe2cf', right: '#c2b69e' });
        pc.ellipse(cx + 14, by - 36, 4, 4, '#ffe066', '#e07a22');
        break;
      }
      case 'guanghan_pavilion': {
        // 3-Tier Tang Moon Pavilion with glowing lanterns & crescent gold finial!
        pc.isoBox({ cx, baseY: by - 1, rx: 17, ry: 8, h: 11, top: '#b8382c', left: '#a62f24', right: '#781f17' });
        pc.isoPitchedRoof({ cx, eaveY: by - 13, rx: 20, ry: 9, peakH: 7, leftCol: '#384654', rightCol: '#242e38', ridgeCol: '#f2c85b', upturned: true });
        pc.isoBox({ cx, baseY: by - 17, rx: 12, ry: 6, h: 10, top: '#f0dfba', left: '#ebd8b0', right: '#bfa982' });
        pc.isoPitchedRoof({ cx, eaveY: by - 28, rx: 16, ry: 7, peakH: 8, leftCol: '#384654', rightCol: '#242e38', ridgeCol: '#f2c85b', upturned: true });
        pc.isoBox({ cx, baseY: by - 32, rx: 8, ry: 4, h: 8, top: '#c43d31', left: '#b33429', right: '#80231b' });
        pc.isoPitchedRoof({ cx, eaveY: by - 41, rx: 12, ry: 5, peakH: 9, leftCol: '#455769', rightCol: '#2b3742', ridgeCol: '#ffe066', upturned: true });
        // Hanging warm red lanterns
        for (const [lx, ly] of [[-17, -11], [16, -11], [-13, -26], [12, -26]]) {
          pc.rect(cx + lx, by + ly, 3, 4, '#ff4d36');
          pc.px(cx + lx + 1, by + ly + 1, '#ffe878');
        }
        break;
      }
      case 'imperial_palace': {
        // Daming Imperial Palace + Wordless Grand Stele
        pc.isoBox({ cx: cx - 3, baseY: by - 1, rx: 18, ry: 9, h: 6, top: '#f2ece1', left: '#ded6c8', right: '#bab1a2' });
        pc.isoBox({ cx: cx - 3, baseY: by - 7, rx: 14, ry: 7, h: 13, top: '#a82b24', left: '#9e261f', right: '#701914' });
        pc.isoPitchedRoof({ cx: cx - 3, eaveY: by - 22, rx: 18, ry: 8, peakH: 13, leftCol: '#e0a938', rightCol: '#b07d20', tileAccent: '#c9932c', ridgeCol: '#fff099', upturned: true });
        // Tall Wordless Stele on front-right
        pc.isoBox({ cx: cx + 16, baseY: by - 2, rx: 4, ry: 2, h: 20, top: '#ebe5d8', left: '#dbd3c5', right: '#b0a798' });
        break;
      }
      case 'nomad_tent': {
        // Golden Horde Royal Ger + Horse-tail Banner
        pc.ellipse(cx, by - 8, 17, 9, '#ebe2ce', PIXEL_INK);
        pc.rect(cx - 17, by - 16, 34, 9, '#e3d8c1');
        pc.hline(cx - 17, cx + 17, by - 12, '#c9382b');
        pc.isoConeRoof({ cx, eaveY: by - 16, rx: 18, ry: 8, peakH: 13, light: '#f2c85b', mid: '#d9a438', dark: '#a67721' });
        pc.rect(cx - 4, by - 12, 6, 8, '#7a2c22');
        pc.vline(cx + 18, by - 36, by - 6, PIXEL_INK);
        pc.rect(cx + 19, by - 35, 7, 5, '#e5b84b');
        break;
      }
      case 'davinci_wing': {
        // Renaissance Brick Tower with giant spread wooden Glider Wings!
        pc.isoBox({ cx, baseY: by - 1, rx: 11, ry: 6, h: 28, top: '#d9c8ab', left: '#cfa882', right: '#a37e5b', leftAccent: '#b8916c' });
        pc.isoPitchedRoof({ cx, eaveY: by - 30, rx: 13, ry: 6, peakH: 9, leftCol: '#b84b39', rightCol: '#8a3426' });
        // Spread wooden ornithopter glider wings!
        pc.line(cx - 26, by - 32, cx - 8, by - 24, '#6e4726');
        pc.line(cx - 26, by - 31, cx - 8, by - 20, '#e8d9b5');
        pc.line(cx - 24, by - 28, cx - 8, by - 19, '#d4c196');
        pc.line(cx + 8, by - 24, cx + 26, by - 32, '#6e4726');
        pc.line(cx + 8, by - 20, cx + 26, by - 31, '#e8d9b5');
        pc.line(cx + 8, by - 19, cx + 24, by - 28, '#d4c196');
        break;
      }
      case 'observatory': {
        // Newton/Galileo Brass Telescope Observatory
        pc.isoBox({ cx, baseY: by - 1, rx: 14, ry: 7, h: 18, top: '#dfd5c3', left: '#d4cab6', right: '#ab9f8a' });
        pc.ellipse(cx, by - 27, 13, 11, '#588c7e', PIXEL_INK);
        pc.ellipse(cx - 3, by - 30, 6, 5, '#78b0a0');
        // Protruding brass telescope
        pc.line(cx + 4, by - 32, cx + 20, by - 44, '#c99438');
        pc.line(cx + 5, by - 31, cx + 21, by - 43, '#f2d06b');
        pc.line(cx + 6, by - 30, cx + 22, by - 42, PIXEL_INK);
        break;
      }
      case 'liberty_plaza': {
        // Republic Obelisk & Tricolor Banner Plaza
        pc.isoBox({ cx, baseY: by - 1, rx: 19, ry: 9, h: 4, top: '#d9d4c9', left: '#bab4a8', right: '#948f84' });
        pc.isoBox({ cx, baseY: by - 5, rx: 6, ry: 3, h: 32, top: '#ffffff', left: '#ebe5d8', right: '#c4bdb0' });
        pc.isoPitchedRoof({ cx, eaveY: by - 38, rx: 6, ry: 3, peakH: 8, leftCol: '#ffe278', rightCol: '#c99438' });
        // Tricolor flag
        pc.vline(cx + 12, by - 30, by - 6, PIXEL_INK);
        pc.rect(cx + 13, by - 29, 3, 5, '#2c5899');
        pc.rect(cx + 16, by - 29, 3, 5, '#ffffff');
        pc.rect(cx + 19, by - 29, 3, 5, '#c9382e');
        break;
      }
      case 'steam_tower': {
        // Giant Steam Clocktower (Big Ben meets Steampunk!)
        pc.isoBox({ cx, baseY: by - 1, rx: 13, ry: 6, h: 36, top: '#596370', left: '#a84e3d', right: '#7d3629', leftAccent: '#8f3f30' });
        pc.isoPitchedRoof({ cx, eaveY: by - 39, rx: 14, ry: 7, peakH: 14, leftCol: '#3f4954', rightCol: '#282f38', ridgeCol: '#e5b84b' });
        // Glowing clock face on left wall
        pc.ellipse(cx - 6, by - 27, 5, 5, '#fff8dc', '#9e7226');
        pc.vline(cx - 6, by - 30, by - 27, PIXEL_INK);
        pc.hline(cx - 6, cx - 3, by - 27, PIXEL_INK);
        // Brass steam exhaust pipe
        pc.rect(cx + 11, by - 26, 3, 20, '#c78c38');
        break;
      }
      case 'printing_press': {
        // Enlightenment Grand Press Building + Rooftop Sign
        pc.isoBox({ cx, baseY: by - 1, rx: 16, ry: 8, h: 20, top: '#d4cab6', left: '#9e4738', right: '#753126' });
        pc.isoWindow(cx, by - 1, 16, 8, 20, 'left', 0.3, 6, 4, 6, '#ffe68c');
        pc.isoWindow(cx, by - 1, 16, 8, 20, 'left', 0.7, 6, 4, 6, '#ffe68c');
        // Rooftop newspaper sign frame
        pc.outlineRect(cx - 10, by - 36, 20, 10, '#fffaf0', '#3b2818');
        pc.hline(cx - 7, cx + 7, by - 33, '#9e2a2b');
        pc.hline(cx - 7, cx + 4, by - 30, '#3b2818');
        pc.hline(cx - 7, cx + 6, by - 28, '#3b2818');
        break;
      }
      case 'penicillin_clinic': {
        // Lamp & Penicillin Public Health Clinic with crisp Red Cross!
        pc.isoBox({ cx, baseY: by - 1, rx: 16, ry: 8, h: 18, top: '#f7f5f0', left: '#f0ece4', right: '#ccc6bc' });
        pc.isoPitchedRoof({ cx, eaveY: by - 20, rx: 17, ry: 8, peakH: 9, leftCol: '#4e7a99', rightCol: '#34556e', ridgeCol: '#ffffff' });
        // Bold Red Cross emblem
        pc.rect(cx - 9, by - 16, 3, 9, '#d6332e');
        pc.rect(cx - 12, by - 13, 9, 3, '#d6332e');
        // Warm Nightingale lamp at entrance
        pc.rect(cx + 6, by - 9, 3, 4, '#ffe26a');
        break;
      }
      case 'turing_hall': {
        // Turing Compute Sanctuary with glowing matrix consoles
        pc.isoBox({ cx, baseY: by - 1, rx: 17, ry: 8, h: 22, top: '#3c4c5c', left: '#344454', right: '#232f3b' });
        // Matrix glowing LEDs
        for (let row = 4; row <= 16; row += 4) {
          for (let col = 0; col < 3; col += 1) {
            const c = (row + col) % 2 === 0 ? '#5cffb0' : '#4ce3ff';
            pc.isoWindow(cx, by - 1, 17, 8, 22, 'left', 0.25 + col * 0.25, row, 3, 2, c, '#16202b');
          }
        }
        // Rotating-look golden tape reel dome on roof
        pc.ellipse(cx - 5, by - 28, 5, 5, '#e5b84b', PIXEL_INK);
        pc.ellipse(cx + 6, by - 28, 5, 5, '#e5b84b', PIXEL_INK);
        break;
      }
      case 'minimalist_cube': {
        // Iconic Minimalist Glass Cube Flagship!
        pc.isoBox({
          cx,
          baseY: by - 1,
          rx: 16,
          ry: 8,
          h: 24,
          top: '#e3f5fc',
          left: '#a6d9ed',
          right: '#76b5cf',
          leftAccent: '#d6f2fc',
          rightAccent: '#91cce3',
          outline: '#3e6d82',
        });
        // Glowing white minimalist emblem floating inside
        pc.ellipse(cx, by - 16, 4, 4, '#ffffff');
        pc.px(cx + 1, by - 21, '#7fd177');
        break;
      }
      case 'starship_pad': {
        // Paper Starship Launchpad — Red Gantry + Gleaming Silver Rocket!
        pc.isoBox({ cx, baseY: by - 1, rx: 19, ry: 9, h: 5, top: '#788087', left: '#60676e', right: '#464c52' });
        // Red steel launch gantry tower on left
        pc.rect(cx - 14, by - 52, 5, 44, '#b8352a');
        for (let gy = by - 50; gy < by - 10; gy += 6) {
          pc.hline(cx - 14, cx - 5, gy, '#d9483b');
        }
        // Gleaming silver stainless-steel Starship!
        pc.outlineRect(cx + 2, by - 46, 10, 36, '#dce6ed');
        pc.rect(cx + 4, by - 45, 3, 34, '#ffffff');
        pc.rect(cx + 9, by - 45, 2, 34, '#9eb0bd');
        // Pointed nose cone
        for (let i = 0; i < 10; i += 1) {
          const hw = Math.max(0, 5 - Math.floor(i * 0.55));
          pc.hline(cx + 7 - hw, cx + 7 + hw, by - 47 - i, '#eef5fa');
        }
        // Black aero fins
        pc.rect(cx - 2, by - 16, 4, 7, '#2a3036');
        pc.rect(cx + 12, by - 16, 4, 7, '#2a3036');
        break;
      }
    }
  });
}

/**
 * Animated 3-frame pixel campfire for the island center.
 */
export function getCampfireSprite(frame: number): HTMLCanvasElement {
  return getCachedPixelSprite(`campfire_f${frame % 3}`, 32, 32, (pc) => {
    const cx = 16;
    const by = 26;
    pc.isoDiamond(cx, by, 10, 5, 'rgba(42, 26, 12, 0.28)');
    // Stone ring around fire
    for (const [sx, sy] of [[-7, 0], [-4, 2], [0, 3], [4, 2], [7, 0], [-5, -2], [5, -2]]) {
      pc.outlineRect(cx + sx - 1, by + sy - 2, 3, 3, '#8f887d');
    }
    // Crossed logs
    pc.line(cx - 6, by - 1, cx + 6, by + 1, '#6e4523');
    pc.line(cx - 6, by + 1, cx + 6, by - 1, '#8c5a30');
    // Flickering multi-tone pixel flame
    const tipShift = frame % 3 === 0 ? -1 : frame % 3 === 1 ? 1 : 0;
    pc.ellipse(cx, by - 5, 5, 5, '#e85a1c', PIXEL_INK);
    pc.ellipse(cx + tipShift, by - 9, 3, 4, '#f58922');
    pc.ellipse(cx, by - 6, 3, 3, '#ffd94a');
    pc.px(cx + tipShift, by - 14, '#ffe878');
    // Tiny floating pixel spark
    pc.px(cx + (frame % 3) * 2 - 2, by - 17 - (frame % 2), '#ffaa3b');
  });
}
