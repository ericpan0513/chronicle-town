import { FIGURE_MAP } from '../data/figures';
import type { FigureDef, StandeeHeadpiece } from '../engine/types';
import { getCachedPixelSprite, PIXEL_INK, PixelCanvas } from './pixelEngine';

export const CHAR_SPRITE_W = 32;
export const CHAR_SPRITE_H = 44;

type OutfitStyle =
  | 'imperial_dragon'
  | 'armor_cape'
  | 'hanfu_scholar'
  | 'toga_roman'
  | 'egypt_dress'
  | 'tang_lady'
  | 'coat_victorian'
  | 'uniform_napoleon'
  | 'nurse_dress'
  | 'lab_coat'
  | 'modern_jacket'
  | 'monk_dhoti'
  | 'primitive_herbs';

type BeardStyle = 'none' | 'goatee' | 'long_white' | 'full_beard' | 'mustache' | 'chin_beard';

type PropKind =
  | 'none'
  | 'jade_tablet'
  | 'feather_fan'
  | 'wine_gourd'
  | 'herb_basket'
  | 'scroll'
  | 'sword'
  | 'scepter'
  | 'peony_fan'
  | 'brush_palette'
  | 'apple'
  | 'wrench'
  | 'red_book'
  | 'lantern'
  | 'lightbulb'
  | 'glow_flask'
  | 'punch_tape'
  | 'phone'
  | 'rocket'
  | 'petri_dish'
  | 'coin_bag'
  | 'banner'
  | 'compass'
  | 'telescope'
  | 'tesla_coil'
  | 'walking_staff'
  | 'wood_bird'
  | 'steering_wheel';

interface CharacterPixelProfile {
  outfit: OutfitStyle;
  hairColor: string;
  beard: BeardStyle;
  glasses?: boolean;
  eyelashes?: boolean;
  prop: PropKind;
}

const FIGURE_PROFILES: Record<string, CharacterPixelProfile> = {
  // Era 1
  shennong: { outfit: 'primitive_herbs', hairColor: '#3a2b1e', beard: 'chin_beard', prop: 'herb_basket' },
  // Era 2
  qin_shihuang: { outfit: 'imperial_dragon', hairColor: '#231c18', beard: 'goatee', prop: 'jade_tablet' },
  confucius: { outfit: 'hanfu_scholar', hairColor: '#4c4640', beard: 'long_white', prop: 'scroll' },
  laozi: { outfit: 'hanfu_scholar', hairColor: '#e6e1d6', beard: 'long_white', prop: 'scroll' },
  zhuge_liang: { outfit: 'hanfu_scholar', hairColor: '#29221d', beard: 'goatee', prop: 'feather_fan' },
  cao_cao: { outfit: 'armor_cape', hairColor: '#29211c', beard: 'goatee', prop: 'sword' },
  hua_tuo: { outfit: 'hanfu_scholar', hairColor: '#3d342d', beard: 'goatee', prop: 'herb_basket' },
  caesar: { outfit: 'toga_roman', hairColor: '#5c4d40', beard: 'none', prop: 'sword' },
  cleopatra: { outfit: 'egypt_dress', hairColor: '#1f1a18', beard: 'none', eyelashes: true, prop: 'scepter' },
  shang_yang: { outfit: 'hanfu_scholar', hairColor: '#2a221d', beard: 'goatee', prop: 'scroll' },
  mozi: { outfit: 'hanfu_scholar', hairColor: '#382c23', beard: 'chin_beard', prop: 'wood_bird' },
  alexander: { outfit: 'armor_cape', hairColor: '#b5843c', beard: 'none', prop: 'sword' },
  // Era 3
  tang_xuanzong: { outfit: 'imperial_dragon', hairColor: '#261f1a', beard: 'goatee', prop: 'scepter' },
  an_lushan: { outfit: 'armor_cape', hairColor: '#38271c', beard: 'full_beard', prop: 'sword' },
  yang_guifei: { outfit: 'tang_lady', hairColor: '#211917', beard: 'none', eyelashes: true, prop: 'peony_fan' },
  li_bai: { outfit: 'hanfu_scholar', hairColor: '#28211d', beard: 'mustache', prop: 'wine_gourd' },
  wu_zetian: { outfit: 'imperial_dragon', hairColor: '#1f1816', beard: 'none', eyelashes: true, prop: 'scepter' },
  genghis_khan: { outfit: 'armor_cape', hairColor: '#2b221b', beard: 'full_beard', prop: 'sword' },
  da_vinci: { outfit: 'coat_victorian', hairColor: '#d9d2c5', beard: 'long_white', prop: 'brush_palette' },
  wang_anshi: { outfit: 'hanfu_scholar', hairColor: '#332a23', beard: 'goatee', prop: 'scroll' },
  lorenzo_medici: { outfit: 'coat_victorian', hairColor: '#3a271c', beard: 'none', prop: 'coin_bag' },
  su_shi: { outfit: 'hanfu_scholar', hairColor: '#2c241e', beard: 'goatee', prop: 'wine_gourd' },
  zheng_he: { outfit: 'armor_cape', hairColor: '#29221d', beard: 'none', prop: 'compass' },
  joan_of_arc: { outfit: 'armor_cape', hairColor: '#6b492c', beard: 'none', eyelashes: true, prop: 'banner' },
  galileo: { outfit: 'coat_victorian', hairColor: '#c9c4b8', beard: 'full_beard', prop: 'telescope' },
  // Era 4
  newton: { outfit: 'coat_victorian', hairColor: '#eae4d7', beard: 'none', prop: 'apple' },
  louis_xvi: { outfit: 'coat_victorian', hairColor: '#f2ede2', beard: 'none', prop: 'scepter' },
  robespierre: { outfit: 'coat_victorian', hairColor: '#e8e2d5', beard: 'none', prop: 'scroll' },
  napoleon: { outfit: 'uniform_napoleon', hairColor: '#3a2a1e', beard: 'none', prop: 'sword' },
  watt: { outfit: 'coat_victorian', hairColor: '#5c4d40', beard: 'none', prop: 'wrench' },
  marx: { outfit: 'coat_victorian', hairColor: '#c4beb2', beard: 'full_beard', prop: 'red_book' },
  nightingale: { outfit: 'nurse_dress', hairColor: '#593b27', beard: 'none', eyelashes: true, prop: 'lantern' },
  adam_smith: { outfit: 'coat_victorian', hairColor: '#ede6d8', beard: 'none', prop: 'coin_bag' },
  lincoln: { outfit: 'coat_victorian', hairColor: '#2b221c', beard: 'chin_beard', prop: 'scroll' },
  // Era 5
  einstein: { outfit: 'coat_victorian', hairColor: '#ece9e1', beard: 'mustache', prop: 'lightbulb' },
  curie: { outfit: 'lab_coat', hairColor: '#694e38', beard: 'none', eyelashes: true, prop: 'glow_flask' },
  turing: { outfit: 'modern_jacket', hairColor: '#4f3a29', beard: 'none', prop: 'punch_tape' },
  jobs: { outfit: 'modern_jacket', hairColor: '#4a433d', beard: 'goatee', glasses: true, prop: 'phone' },
  musk: { outfit: 'modern_jacket', hairColor: '#4a3322', beard: 'none', prop: 'rocket' },
  fleming: { outfit: 'lab_coat', hairColor: '#d9d4c7', beard: 'none', prop: 'petri_dish' },
  keynes: { outfit: 'coat_victorian', hairColor: '#4a3d33', beard: 'mustache', glasses: true, prop: 'coin_bag' },
  henry_ford: { outfit: 'coat_victorian', hairColor: '#8c8378', beard: 'none', prop: 'steering_wheel' },
  tesla: { outfit: 'coat_victorian', hairColor: '#211c19', beard: 'mustache', prop: 'tesla_coil' },
  gandhi: { outfit: 'monk_dhoti', hairColor: '#c9c2b5', beard: 'mustache', glasses: true, prop: 'walking_staff' },
};

function darken(hex: string, factor = 0.74): string {
  const m = hex.match(/^#([0-9a-f]{6})$/i);
  if (!m) return '#4a3625';
  const n = parseInt(m[1], 16);
  const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((n & 255) * factor)));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

function lighten(hex: string, amount = 26): string {
  const m = hex.match(/^#([0-9a-f]{6})$/i);
  if (!m) return '#f5ecd9';
  const n = parseInt(m[1], 16);
  const r = Math.min(255, ((n >> 16) & 255) + amount);
  const g = Math.min(255, ((n >> 8) & 255) + amount);
  const b = Math.min(255, (n & 255) + amount);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/**
 * Generates & caches a crisp 32x44 HD-2D pixel-art character sprite on a wooden standee base.
 */
export function getCharacterPixelSprite(
  figureId: string,
  options: { isElder: boolean; isImmortal: boolean; frame: 0 | 1; showBase?: boolean },
): HTMLCanvasElement {
  const { isElder, isImmortal, frame, showBase = true } = options;
  const key = `char_${figureId}_e${isElder ? 1 : 0}_i${isImmortal ? 1 : 0}_f${frame}_b${showBase ? 1 : 0}`;
  return getCachedPixelSprite(key, CHAR_SPRITE_W, CHAR_SPRITE_H, (pc) => {
    const def = FIGURE_MAP[figureId];
    if (!def) return;
    const profile: CharacterPixelProfile = FIGURE_PROFILES[figureId] ?? {
      outfit: 'hanfu_scholar',
      hairColor: '#3a2b1e',
      beard: 'none',
      prop: 'scroll',
    };
    drawPixelCharacter(pc, def, profile, isElder, isImmortal, frame, showBase);
  });
}

function drawPixelCharacter(
  pc: PixelCanvas,
  def: FigureDef,
  profile: CharacterPixelProfile,
  isElder: boolean,
  isImmortal: boolean,
  frame: 0 | 1,
  showBase: boolean,
): void {
  const cx = 15;
  const bob = frame === 1 ? -1 : 0;
  const robe = def.visual.robeColor;
  const robeDark = darken(robe, 0.72);
  const robeLight = lighten(robe, 20);
  const trim = def.visual.trimColor;
  const skin = def.visual.skinTone;
  const skinShadow = darken(skin, 0.86);
  const hairCol = isElder ? '#e4dfd4' : profile.hairColor;
  const hairDark = darken(hairCol, 0.75);

  // 1. Iconic Wooden Circular Standee Base (matching Reference Images 1 & 2!)
  if (showBase) {
    pc.ellipse(cx, 40, 10, 3, 'rgba(38, 24, 12, 0.25)');
    pc.ellipse(cx, 39, 9, 3, '#a67b46', PIXEL_INK);
    pc.ellipse(cx, 38, 9, 3, '#d9b578', PIXEL_INK);
    pc.hline(cx - 5, cx + 4, 37, '#ebd09a');
  }

  // 2. Tiny animated shoes / boots
  const leftFootY = frame === 0 ? 35 : 34;
  const rightFootY = frame === 0 ? 35 : 36;
  pc.outlineRect(cx - 4, leftFootY, 4, 3, '#3b281a');
  pc.outlineRect(cx + 1, rightFootY, 4, 3, '#2b1d12');

  // 3. Body & Era-Specific Outfit (y = 21..35)
  const ty = 22 + bob;
  pc.outlineRect(cx - 6, ty, 13, 14, robe, PIXEL_INK);
  // Shaded right side of torso + highlight on left shoulder
  pc.rect(cx + 3, ty + 1, 3, 12, robeDark);
  pc.rect(cx - 5, ty + 1, 2, 10, robeLight);

  switch (profile.outfit) {
    case 'imperial_dragon': {
      // Gold dragon sash, ornate trim & imperial belt
      pc.vline(cx, ty + 1, ty + 12, trim);
      pc.hline(cx - 5, cx + 5, ty + 7, trim);
      pc.rect(cx - 2, ty + 6, 5, 3, '#f2c85b');
      pc.px(cx, ty + 7, '#c7382c');
      // Gold dragon chest motif pixels
      pc.px(cx - 3, ty + 3, '#f2c85b');
      pc.px(cx + 3, ty + 3, '#f2c85b');
      pc.px(cx - 2, ty + 10, '#f2c85b');
      pc.px(cx + 2, ty + 10, '#f2c85b');
      break;
    }
    case 'armor_cape': {
      // Metal chest plates, shoulder pauldrons & flowing cape accent
      pc.outlineRect(cx - 7, ty, 4, 5, trim);
      pc.outlineRect(cx + 4, ty, 4, 5, darken(trim, 0.8));
      pc.hline(cx - 5, cx + 5, ty + 4, '#d9d4c7');
      pc.hline(cx - 5, cx + 5, ty + 8, trim);
      pc.rect(cx - 1, ty + 7, 3, 3, '#e5b84b');
      break;
    }
    case 'hanfu_scholar': {
      // Crossed Y-collar & wide flowing scholar sleeves
      pc.line(cx - 4, ty + 1, cx + 1, ty + 6, trim);
      pc.line(cx + 4, ty + 1, cx - 1, ty + 6, trim);
      pc.hline(cx - 5, cx + 5, ty + 7, trim);
      pc.vline(cx, ty + 8, ty + 12, trim);
      // Wide sleeves
      pc.outlineRect(cx - 8, ty + 2, 3, 7, robe);
      pc.outlineRect(cx + 6, ty + 2, 3, 7, robeDark);
      break;
    }
    case 'toga_roman': {
      // Diagonal crimson senator stripe across white toga
      pc.line(cx - 5, ty + 1, cx + 5, ty + 11, trim);
      pc.line(cx - 4, ty + 1, cx + 5, ty + 10, trim);
      pc.px(cx - 4, ty + 2, '#f2c85b');
      break;
    }
    case 'egypt_dress': {
      // Broad gold & turquoise Egyptian collar
      pc.hline(cx - 5, cx + 5, ty + 1, '#f2c85b');
      pc.hline(cx - 4, cx + 4, ty + 2, '#3db8c4');
      pc.hline(cx - 3, cx + 3, ty + 3, '#f2c85b');
      pc.hline(cx - 5, cx + 5, ty + 7, '#f2c85b');
      break;
    }
    case 'tang_lady': {
      // High-waisted Tang Ruqun skirt + floating silk ribbon
      pc.hline(cx - 5, cx + 5, ty + 3, trim);
      pc.rect(cx - 5, ty + 4, 11, 9, robe);
      pc.vline(cx - 1, ty + 4, ty + 12, '#f5d27a');
      pc.vline(cx + 1, ty + 4, ty + 12, '#f5d27a');
      // Flowing ribbon behind shoulders
      pc.rect(cx - 8, ty + 2, 2, 8, trim);
      pc.rect(cx + 7, ty + 2, 2, 8, trim);
      break;
    }
    case 'uniform_napoleon': {
      // White vest front + gold epaulets & buttons
      pc.rect(cx - 2, ty + 1, 5, 10, '#f5f1e6');
      pc.rect(cx - 7, ty, 3, 3, '#f2c85b');
      pc.rect(cx + 5, ty, 3, 3, '#d9a438');
      pc.px(cx - 3, ty + 3, '#f2c85b');
      pc.px(cx + 3, ty + 3, '#f2c85b');
      pc.px(cx - 3, ty + 6, '#f2c85b');
      pc.px(cx + 3, ty + 6, '#f2c85b');
      break;
    }
    case 'coat_victorian': {
      // Tailored coat with inner shirt/vest & cravat/tie
      pc.rect(cx - 2, ty + 1, 5, 8, trim);
      pc.vline(cx, ty + 2, ty + 8, darken(robe, 0.65));
      pc.px(cx - 3, ty + 4, '#e5b84b');
      pc.px(cx + 3, ty + 4, '#e5b84b');
      // Trousers split
      pc.vline(cx, ty + 11, ty + 13, PIXEL_INK);
      break;
    }
    case 'nurse_dress': {
      // Crisp white nursing apron & red cross
      pc.rect(cx - 4, ty + 2, 9, 11, '#f7f4ec');
      pc.hline(cx - 4, cx + 4, ty + 6, '#dcd6c8');
      pc.px(cx, ty + 4, '#c7382c');
      break;
    }
    case 'lab_coat': {
      // White lab coat open over dark shirt
      pc.rect(cx - 5, ty + 1, 11, 12, '#f2efe8');
      pc.rect(cx - 1, ty + 1, 3, 10, robe);
      pc.rect(cx + 4, ty + 1, 2, 12, '#d4cfc5');
      break;
    }
    case 'modern_jacket': {
      // Sleek dark jacket/turtleneck + jeans
      pc.rect(cx - 2, ty + 1, 5, 8, '#2b2e33');
      pc.rect(cx - 5, ty + 9, 11, 4, '#36465c');
      pc.vline(cx, ty + 10, ty + 13, PIXEL_INK);
      break;
    }
    case 'monk_dhoti': {
      // Draped white cotton shawl over bare right shoulder
      pc.rect(cx - 5, ty + 1, 11, 12, '#f2ece0');
      pc.rect(cx + 1, ty + 1, 5, 4, skin);
      pc.line(cx - 5, ty + 2, cx + 4, ty + 8, '#cfc5b2');
      break;
    }
    case 'primitive_herbs': {
      // Woven leaf collar + rustic hide tunic
      pc.hline(cx - 5, cx + 5, ty + 1, '#5d9448');
      pc.hline(cx - 4, cx + 4, ty + 2, '#7cb55e');
      pc.hline(cx - 5, cx + 5, ty + 7, '#6b4728');
      break;
    }
  }

  // 4. Chibi Head (12x11 px, rich skin shading + crisp dark outline)
  const hy = 11 + bob;
  pc.outlineRect(cx - 5, hy, 11, 11, skin, PIXEL_INK);
  // Top rounded corners
  pc.px(cx - 5, hy, 'rgba(0,0,0,0)');
  pc.px(cx + 5, hy, 'rgba(0,0,0,0)');
  pc.px(cx - 4, hy, PIXEL_INK);
  pc.px(cx + 4, hy, PIXEL_INK);
  // Warm right-side face shading
  pc.vline(cx + 4, hy + 2, hy + 9, skinShadow);
  // Cute rosy cheeks
  pc.px(cx - 3, hy + 7, '#e89b8e');
  pc.px(cx + 3, hy + 7, '#e89b8e');

  // 5. Eyes & Glasses
  pc.rect(cx - 3, hy + 5, 2, 2, PIXEL_INK);
  pc.rect(cx + 2, hy + 5, 2, 2, PIXEL_INK);
  // Crisp white eye catchlights!
  pc.px(cx - 3, hy + 5, '#ffffff');
  pc.px(cx + 2, hy + 5, '#ffffff');
  if (profile.eyelashes) {
    pc.px(cx - 4, hy + 5, PIXEL_INK);
    pc.px(cx + 4, hy + 5, PIXEL_INK);
  }
  if (profile.glasses) {
    // Round retro spectacles (Gandhi, Jobs, Keynes!)
    pc.hline(cx - 4, cx - 1, hy + 4, '#594a3c');
    pc.hline(cx - 4, cx - 1, hy + 7, '#594a3c');
    pc.hline(cx + 1, cx + 4, hy + 4, '#594a3c');
    pc.hline(cx + 1, cx + 4, hy + 7, '#594a3c');
    pc.px(cx, hy + 5, '#594a3c');
  }

  // 6. Mouth & Facial Hair
  pc.hline(cx - 1, cx + 1, hy + 8, '#8a4c3b');
  if (profile.beard === 'goatee') {
    pc.hline(cx - 2, cx + 2, hy + 8, hairCol);
    pc.rect(cx - 1, hy + 9, 3, 3, hairCol);
    pc.px(cx, hy + 12, hairDark);
  } else if (profile.beard === 'mustache') {
    pc.hline(cx - 2, cx + 2, hy + 8, hairCol);
  } else if (profile.beard === 'chin_beard') {
    pc.hline(cx - 4, cx + 4, hy + 9, hairCol);
    pc.hline(cx - 3, cx + 3, hy + 10, hairCol);
  } else if (profile.beard === 'full_beard') {
    pc.rect(cx - 4, hy + 7, 9, 4, hairCol);
    pc.rect(cx - 3, hy + 11, 7, 3, hairCol);
    pc.hline(cx - 2, cx + 2, hy + 14, hairDark);
    pc.hline(cx - 1, cx + 1, hy + 8, skinShadow);
  } else if (profile.beard === 'long_white') {
    pc.rect(cx - 3, hy + 8, 7, 3, '#ece8de');
    pc.rect(cx - 2, hy + 11, 5, 5, '#e2ddd0');
    pc.rect(cx - 1, hy + 16, 3, 2, '#cfc8b8');
  }

  // 7. Base Hairline + Sideburns
  pc.hline(cx - 4, cx + 4, hy + 1, hairCol);
  pc.hline(cx - 4, cx + 4, hy + 2, hairCol);
  pc.vline(cx - 4, hy + 2, hy + 5, hairCol);
  pc.vline(cx + 4, hy + 2, hy + 5, hairDark);

  // 8. Iconic Headpiece (Crisp Pixel Silhouettes!)
  drawPixelHeadpiece(pc, cx, hy, def.visual.headpiece, trim, hairCol, isElder);

  // 9. Right-Hand Iconic Historical Prop! (held at x = cx + 6..13 or cx - 12..-6)
  drawPixelProp(pc, cx, ty, profile.prop);

  // 10. Immortal Golden Pixel Halo!
  if (isImmortal) {
    pc.ellipse(cx, hy - 6, 5, 2, 'rgba(0,0,0,0)', '#ffe066');
    pc.hline(cx - 4, cx + 4, hy - 6, '#ffe066');
  }
}

function drawPixelHeadpiece(
  pc: PixelCanvas,
  cx: number,
  hy: number,
  piece: StandeeHeadpiece,
  accent: string,
  hairCol: string,
  isElder: boolean,
): void {
  switch (piece) {
    case 'emperor_crown': {
      // Flat-top Mian Crown with dangling golden pearl tassels!
      pc.outlineRect(cx - 9, hy - 5, 19, 4, '#241d18');
      pc.hline(cx - 8, cx + 8, hy - 4, '#e5b84b');
      pc.rect(cx - 4, hy - 2, 9, 3, '#241d18');
      for (const tx of [-7, -4, 4, 7]) {
        pc.vline(cx + tx, hy - 1, hy + 3, '#f2c85b');
      }
      break;
    }
    case 'tang_crown':
    case 'scholar_hat':
    case 'poet_gourd':
    case 'doctor_cap': {
      // Tang/Song Futou official / scholar cap with wing tabs
      pc.outlineRect(cx - 5, hy - 5, 11, 6, '#2b2420');
      pc.hline(cx - 4, cx + 4, hy - 3, '#473e38');
      if (piece === 'tang_crown' || piece === 'scholar_hat') {
        pc.hline(cx - 10, cx + 10, hy - 1, '#2b2420');
        pc.px(cx, hy - 3, '#e5b84b');
      } else {
        // Soft cloth scholar tie trailing behind
        pc.rect(cx + 5, hy, 3, 2, '#2b2420');
      }
      break;
    }
    case 'strategist_fan': {
      // Zhuge Liang Daoist Guan tall scholar headpiece
      pc.outlineRect(cx - 4, hy - 6, 9, 7, '#344759');
      pc.hline(cx - 3, cx + 3, hy - 1, '#e5b84b');
      pc.px(cx, hy - 4, '#7bc6c4');
      break;
    }
    case 'warlord_helm': {
      // Bronze/Gold Warlord Helmet + Red Plume!
      pc.outlineRect(cx - 6, hy - 4, 13, 5, '#c9973e');
      pc.rect(cx - 2, hy - 8, 5, 4, '#c7382c');
      pc.px(cx, hy - 9, '#f25749');
      break;
    }
    case 'bicorne': {
      // Napoleon's Iconic Bicorne Hat + Tricolor Cockade!
      pc.outlineRect(cx - 9, hy - 5, 19, 6, '#1e283b');
      pc.rect(cx - 6, hy - 7, 13, 3, '#2b3954');
      pc.hline(cx - 8, cx + 8, hy - 1, '#d9b24c');
      pc.rect(cx - 1, hy - 5, 3, 3, '#d9483b');
      pc.px(cx, hy - 4, '#ffffff');
      break;
    }
    case 'tricorne': {
      pc.outlineRect(cx - 7, hy - 5, 15, 5, '#2b323b');
      pc.rect(cx - 4, hy - 7, 9, 3, '#3b4450');
      pc.px(cx + 2, hy - 4, '#c9433e');
      break;
    }
    case 'wild_hair': {
      // Einstein's iconic fluffy white cloud hair!
      const c = '#f2efe9';
      pc.ellipse(cx - 6, hy + 1, 3, 4, c, PIXEL_INK);
      pc.ellipse(cx + 6, hy + 1, 3, 4, c, PIXEL_INK);
      pc.ellipse(cx - 4, hy - 3, 4, 3, c, PIXEL_INK);
      pc.ellipse(cx + 4, hy - 3, 4, 3, c, PIXEL_INK);
      pc.ellipse(cx, hy - 4, 4, 3, c, PIXEL_INK);
      break;
    }
    case 'powdered_wig': {
      const c = '#f5f0e4';
      pc.ellipse(cx - 6, hy + 3, 3, 4, c, PIXEL_INK);
      pc.ellipse(cx + 6, hy + 3, 3, 4, c, PIXEL_INK);
      pc.outlineRect(cx - 5, hy - 4, 11, 5, c);
      break;
    }
    case 'laurel_wreath': {
      // Caesar's Golden-Green Laurel Wreath!
      pc.hline(cx - 5, cx + 5, hy, '#4e9144');
      pc.px(cx - 6, hy + 1, '#6bb85c');
      pc.px(cx + 6, hy + 1, '#6bb85c');
      pc.px(cx - 3, hy - 1, '#7fd16b');
      pc.px(cx + 3, hy - 1, '#7fd16b');
      break;
    }
    case 'empress_phoenix':
    case 'egypt_crown': {
      // Ornate Golden Phoenix / Pharaoh Crown
      pc.outlineRect(cx - 6, hy - 4, 13, 5, '#f2c85b');
      pc.rect(cx - 2, hy - 7, 5, 4, '#e5b84b');
      pc.px(cx, hy - 5, piece === 'egypt_crown' ? '#2cb5c4' : '#d6332e');
      pc.px(cx - 4, hy - 2, '#d6332e');
      pc.px(cx + 4, hy - 2, '#d6332e');
      break;
    }
    case 'hairpin_flower': {
      // High Tang Chignon Bun + Pink Peony Blossom!
      pc.ellipse(cx, hy - 3, 5, 4, hairCol, PIXEL_INK);
      pc.outlineRect(cx + 2, hy - 5, 5, 4, '#f28599');
      pc.px(cx + 4, hy - 3, '#ffe278');
      pc.line(cx - 7, hy - 2, cx - 3, hy - 2, '#f2c85b');
      break;
    }
    case 'top_hat': {
      // Tall Stovepipe Top Hat (Lincoln / Watt!)
      pc.outlineRect(cx - 8, hy - 1, 17, 3, '#262321');
      pc.outlineRect(cx - 5, hy - 10, 11, 10, '#2e2a27');
      pc.hline(cx - 4, cx + 4, hy - 2, accent);
      break;
    }
    case 'beret': {
      pc.ellipse(cx - 1, hy - 3, 7, 3, '#963131', PIXEL_INK);
      pc.hline(cx - 4, cx + 2, hy - 4, '#ba4545');
      break;
    }
    case 'nurse_cap': {
      pc.outlineRect(cx - 5, hy - 5, 11, 5, '#ffffff');
      pc.px(cx, hy - 3, '#d6332e');
      pc.hline(cx - 1, cx + 1, hy - 3, '#d6332e');
      pc.vline(cx, hy - 4, hy - 2, '#d6332e');
      break;
    }
    case 'nomad_fur': {
      // Mongol Fur-Trimmed War Cap
      pc.outlineRect(cx - 6, hy - 4, 13, 5, '#784e30');
      pc.hline(cx - 6, cx + 6, hy, '#cbb08a');
      pc.px(cx, hy - 5, '#e5b84b');
      break;
    }
    case 'daoist_bun': {
      if (isElder || hairCol === '#c9c2b5') {
        // Bald / wispy elder crown (Gandhi / Laozi)
        pc.hline(cx - 3, cx + 3, hy, hairCol);
      } else {
        pc.ellipse(cx, hy - 3, 4, 3, hairCol, PIXEL_INK);
        pc.hline(cx - 5, cx + 5, hy - 3, '#d9b562');
      }
      break;
    }
    default: {
      // Crisp styled hair tuft (Modern / Thinkers)
      pc.outlineRect(cx - 5, hy - 3, 11, 4, hairCol);
      pc.hline(cx - 3, cx + 2, hy - 2, lighten(hairCol, 18));
      break;
    }
  }
}

function drawPixelProp(pc: PixelCanvas, cx: number, ty: number, prop: PropKind): void {
  const px = cx + 8;
  const py = ty + 4;

  switch (prop) {
    case 'feather_fan': {
      // Zhuge Liang's crisp white feather fan!
      pc.line(px - 2, py + 5, px + 2, py - 1, '#8c6239');
      pc.ellipse(px + 2, py - 2, 4, 4, '#ffffff', '#7a756b');
      pc.line(px + 1, py - 5, px + 3, py - 1, '#d9d4c7');
      break;
    }
    case 'wine_gourd': {
      // Li Bai / Su Shi's golden-brown wine gourd!
      pc.ellipse(px + 1, py + 3, 3, 3, '#c78c38', PIXEL_INK);
      pc.ellipse(px + 1, py - 1, 2, 2, '#deb054', PIXEL_INK);
      pc.hline(px - 1, px + 3, py + 1, '#c7382c');
      break;
    }
    case 'herb_basket': {
      // Hua Tuo / Shennong's herb basket with green leaves!
      pc.outlineRect(px - 2, py + 1, 6, 5, '#b88346');
      pc.hline(px - 1, px + 2, py + 3, '#8f602e');
      pc.rect(px - 1, py - 2, 2, 3, '#4c9952');
      pc.rect(px + 1, py - 3, 2, 4, '#73bd68');
      break;
    }
    case 'rocket': {
      // Musk's mini gleaming white Starship rocket!
      pc.outlineRect(px - 1, py - 5, 5, 9, '#eef5fa');
      pc.px(px + 1, py - 6, '#d9483b');
      pc.px(px + 1, py - 2, '#5cc2e8');
      pc.px(px - 2, py + 2, '#3a424d');
      pc.px(px + 4, py + 2, '#3a424d');
      pc.px(px + 1, py + 4, '#ff8c2b');
      break;
    }
    case 'lightbulb': {
      // Einstein's glowing lightbulb!
      pc.ellipse(px + 1, py - 3, 3, 3, '#ffe866', '#c78c24');
      pc.px(px, py - 4, '#ffffff');
      pc.rect(px, py, 3, 2, '#7d8287');
      break;
    }
    case 'apple': {
      // Newton's crisp red apple!
      pc.ellipse(px + 1, py, 3, 3, '#d9382e', PIXEL_INK);
      pc.px(px, py - 1, '#ff857a');
      pc.px(px + 2, py - 3, '#4c9952');
      break;
    }
    case 'sword': {
      // Gleaming steel sword held upright!
      pc.vline(px + 1, py - 8, py + 2, '#dce6ed');
      pc.vline(px + 2, py - 8, py + 2, '#8fa0ad');
      pc.hline(px - 1, px + 3, py + 2, '#e5b84b');
      pc.vline(px + 1, py + 3, py + 5, '#5c3b20');
      break;
    }
    case 'scepter':
    case 'jade_tablet': {
      pc.rect(px, py - 5, 3, 9, prop === 'jade_tablet' ? '#b8d9c4' : '#f2c85b');
      pc.vline(px - 1, py - 5, py + 3, PIXEL_INK);
      pc.vline(px + 3, py - 5, py + 3, PIXEL_INK);
      if (prop === 'scepter') {
        pc.ellipse(px + 1, py - 6, 2, 2, '#ffe26a', PIXEL_INK);
      }
      break;
    }
    case 'scroll': {
      pc.outlineRect(px - 1, py - 3, 5, 7, '#f7ecd0');
      pc.hline(px, px + 2, py - 1, '#7a5c3c');
      pc.hline(px, px + 2, py + 1, '#7a5c3c');
      break;
    }
    case 'red_book': {
      // Marx's iconic red Das Kapital!
      pc.outlineRect(px - 1, py - 2, 6, 7, '#bd2c24');
      pc.vline(px, py - 1, py + 3, '#f2c85b');
      break;
    }
    case 'lantern': {
      // Nightingale's warm glowing lamp!
      pc.outlineRect(px - 1, py - 1, 5, 6, '#ffe26a', '#6b4d22');
      pc.px(px + 1, py + 1, '#ffffff');
      pc.hline(px, px + 2, py - 2, '#6b4d22');
      break;
    }
    case 'glow_flask': {
      // Marie Curie's glowing radium test tube!
      pc.outlineRect(px, py - 4, 4, 8, '#5cffc8', '#345259');
      pc.px(px + 1, py - 2, '#ffffff');
      break;
    }
    case 'tesla_coil': {
      // Tesla's sparking blue arc coil!
      pc.rect(px, py - 2, 3, 6, '#b87635');
      pc.ellipse(px + 1, py - 4, 3, 2, '#5cebff', '#266d8c');
      pc.px(px - 1, py - 6, '#ffffff');
      pc.px(px + 4, py - 5, '#5cebff');
      break;
    }
    case 'phone': {
      // Jobs' sleek dark smartphone!
      pc.outlineRect(px, py - 3, 4, 7, '#1f262e');
      pc.rect(px + 1, py - 2, 2, 4, '#66d1ff');
      break;
    }
    case 'punch_tape': {
      // Turing's binary paper tape!
      pc.outlineRect(px - 1, py - 4, 5, 9, '#f2ead9');
      pc.px(px + 1, py - 2, PIXEL_INK);
      pc.px(px + 2, py, PIXEL_INK);
      pc.px(px + 1, py + 2, PIXEL_INK);
      break;
    }
    case 'coin_bag': {
      // Gold merchant pouch!
      pc.ellipse(px + 1, py + 2, 3, 3, '#d9a438', PIXEL_INK);
      pc.px(px + 1, py - 1, '#ffe278');
      break;
    }
    case 'banner': {
      // Joan of Arc's white & gold holy banner!
      pc.vline(px, py - 12, py + 7, '#6b4728');
      pc.outlineRect(px + 1, py - 12, 6, 7, '#ffffff');
      pc.px(px + 4, py - 9, '#f2c85b');
      break;
    }
    case 'telescope': {
      pc.line(px - 2, py + 2, px + 4, py - 4, '#c78c38');
      pc.line(px - 1, py + 3, px + 5, py - 3, '#f2d06b');
      break;
    }
    case 'compass': {
      pc.ellipse(px + 1, py + 1, 3, 3, '#f2c85b', PIXEL_INK);
      pc.px(px + 1, py + 1, '#c7382c');
      break;
    }
    case 'walking_staff': {
      pc.vline(px + 1, py - 8, py + 9, '#8c6239');
      pc.vline(px + 2, py - 8, py + 9, '#5c3c1e');
      break;
    }
    case 'peony_fan': {
      pc.ellipse(px + 1, py - 1, 4, 4, '#f7b2c0', '#9e384b');
      pc.px(px + 1, py - 1, '#ffe278');
      break;
    }
    case 'brush_palette': {
      pc.ellipse(px + 1, py + 1, 4, 3, '#c79658', PIXEL_INK);
      pc.px(px, py, '#d6332e');
      pc.px(px + 2, py, '#3875b8');
      pc.px(px + 1, py + 2, '#f2c85b');
      break;
    }
    case 'wrench': {
      pc.line(px - 1, py + 4, px + 3, py - 3, '#8f9aa6');
      pc.outlineRect(px + 2, py - 5, 3, 3, '#b8c4d0');
      break;
    }
    case 'petri_dish': {
      pc.ellipse(px + 1, py + 1, 3, 3, '#d9f2fa', '#4d7687');
      pc.px(px + 1, py + 1, '#4db874');
      break;
    }
    case 'wood_bird': {
      pc.outlineRect(px - 1, py - 1, 5, 4, '#b88549');
      pc.hline(px - 3, px + 5, py, '#cfa366');
      break;
    }
    case 'steering_wheel': {
      pc.ellipse(px + 1, py + 1, 3, 3, 'rgba(0,0,0,0)', '#3a3430');
      pc.hline(px - 1, px + 3, py + 1, '#3a3430');
      break;
    }
    default:
      break;
  }
}

/**
 * Renders a crisp zoomed pixel portrait of any figure into a target canvas (for DraftModal & InspectorSheet!).
 */
export function drawPixelPortraitToCanvas(
  canvas: HTMLCanvasElement,
  figureId: string,
  options?: { isElder?: boolean; isImmortal?: boolean },
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const sprite = getCharacterPixelSprite(figureId, {
    isElder: Boolean(options?.isElder),
    isImmortal: Boolean(options?.isImmortal),
    frame: 0,
    showBase: true,
  });
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;
  // Soft warm parchment radial backdrop
  const grad = ctx.createRadialGradient(
    canvas.width * 0.5,
    canvas.height * 0.45,
    4,
    canvas.width * 0.5,
    canvas.height * 0.5,
    canvas.width * 0.65,
  );
  grad.addColorStop(0, '#fffaf0');
  grad.addColorStop(1, '#e8d4ad');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Integer pixel scale for ultra-crisp edges
  const scale = Math.max(1, Math.floor(Math.min(canvas.width / CHAR_SPRITE_W, canvas.height / CHAR_SPRITE_H)));
  const drawW = CHAR_SPRITE_W * scale;
  const drawH = CHAR_SPRITE_H * scale;
  const dx = Math.round((canvas.width - drawW) * 0.5);
  const dy = Math.round((canvas.height - drawH) * 0.5) + 1;
  ctx.drawImage(sprite, dx, dy, drawW, drawH);
}
