import { WONDER_MAP } from '../data/events';
import type { BuildingInstance, EraId, WonderDef } from '../engine/types';

const INK = '#3b291a';
const PAPER_WHITE = '#fbf5e6';

function springScale(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped >= 1) return 1;
  return 1 - Math.pow(2, -8 * clamped) * Math.cos(clamped * Math.PI * 2.5);
}

export function drawBuilding(
  ctx: CanvasRenderingContext2D,
  b: BuildingInstance,
  x: number,
  y: number,
  scaleFactor: number,
  timeSec: number,
): void {
  const pop = springScale(b.popAnim);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scaleFactor * pop, scaleFactor * pop);

  // Soft cast paper shadow
  ctx.fillStyle = 'rgba(52, 34, 18, 0.24)';
  ctx.beginPath();
  ctx.ellipse(2, 2, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  if (b.kind === 'campfire') {
    drawCampfire(ctx, timeSec);
  } else if (b.kind === 'wonder' && b.wonderId) {
    const wDef = WONDER_MAP[b.wonderId];
    drawWonderCutout(ctx, wDef?.visualType ?? 'stone_rocket', timeSec);
  } else {
    drawEraGenericBuilding(ctx, b.eraBuilt, b.kind);
  }

  ctx.restore();
}

function drawCampfire(ctx: CanvasRenderingContext2D, timeSec: number): void {
  // Logs
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillStyle = '#8b5e34';
  ctx.beginPath();
  ctx.roundRect(-10, -2, 20, 4.5, 2);
  ctx.fill();
  ctx.stroke();

  // Animated paper flame
  const flicker = Math.sin(timeSec * 8) * 1.4;
  ctx.fillStyle = '#e86a2c';
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.quadraticCurveTo(-8, -11, 0 + flicker * 0.5, -16 + flicker);
  ctx.quadraticCurveTo(8, -10, 6, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8ca4d';
  ctx.beginPath();
  ctx.moveTo(-3, 0);
  ctx.quadraticCurveTo(-3, -7, flicker * 0.4, -10 + flicker * 0.6);
  ctx.quadraticCurveTo(3, -7, 3, 0);
  ctx.closePath();
  ctx.fill();
}

function drawEraGenericBuilding(
  ctx: CanvasRenderingContext2D,
  era: EraId,
  kind: BuildingInstance['kind'],
): void {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;

  // White die-cut paper halo behind folded building
  ctx.fillStyle = PAPER_WHITE;
  ctx.beginPath();
  ctx.roundRect(-16, -28, 32, 30, 5);
  ctx.fill();

  if (era === 1) {
    // Stone Age thatched hut
    ctx.fillStyle = '#d4b483';
    ctx.fillRect(-11, -11, 22, 12);
    ctx.strokeRect(-11, -11, 22, 12);
    // Conical thatched roof
    ctx.fillStyle = kind === 'workshop' ? '#b88b58' : '#cfa866';
    ctx.beginPath();
    ctx.moveTo(-15, -10);
    ctx.lineTo(0, -26);
    ctx.lineTo(15, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Door
    ctx.fillStyle = '#5a3d24';
    ctx.beginPath();
    ctx.roundRect(-3.5, -7, 7, 8, [3, 3, 0, 0]);
    ctx.fill();
  } else if (era === 2) {
    // Bronze Classical columned hall / temple
    ctx.fillStyle = '#e5d4b1';
    ctx.fillRect(-13, -15, 26, 16);
    ctx.strokeRect(-13, -15, 26, 16);
    // Columns
    ctx.fillStyle = '#f4ead2';
    for (const cx of [-9, -3, 3, 9]) {
      ctx.fillRect(cx - 1.5, -15, 3, 15);
      ctx.strokeRect(cx - 1.5, -15, 3, 15);
    }
    // Pediment roof
    ctx.fillStyle = kind === 'barracks' ? '#9c5b3e' : '#c68d45';
    ctx.beginPath();
    ctx.moveTo(-16, -15);
    ctx.lineTo(0, -26);
    ctx.lineTo(16, -15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (era === 3) {
    // Feudal upturned-eave pagoda / stone keep
    ctx.fillStyle = '#dfd0b8';
    ctx.fillRect(-12, -16, 24, 17);
    ctx.strokeRect(-12, -16, 24, 17);
    ctx.fillStyle = kind === 'market' ? '#b84233' : '#7b392e';
    ctx.beginPath();
    ctx.moveTo(-17, -14);
    ctx.quadraticCurveTo(-8, -18, 0, -27);
    ctx.quadraticCurveTo(8, -18, 17, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f5d27a';
    ctx.fillRect(-3, -10, 6, 6);
    ctx.strokeRect(-3, -10, 6, 6);
  } else if (era === 4) {
    // Industrial red-brick factory / townhouse
    ctx.fillStyle = kind === 'academy' ? '#c8b89d' : '#a85242';
    ctx.fillRect(-13, -21, 26, 22);
    ctx.strokeRect(-13, -21, 26, 22);
    // Chimney
    ctx.fillStyle = '#6c5d52';
    ctx.fillRect(6, -30, 5, 11);
    ctx.strokeRect(6, -30, 5, 11);
    // Windows
    ctx.fillStyle = '#f7e5a8';
    for (const wx of [-8, -1, 5]) {
      ctx.fillRect(wx, -16, 4, 5);
      ctx.fillRect(wx, -8, 4, 5);
    }
  } else {
    // Era 5 Modern sleek glass tower
    ctx.fillStyle = '#8db3c7';
    ctx.fillRect(-11, -30, 22, 31);
    ctx.strokeRect(-11, -30, 22, 31);
    ctx.fillStyle = '#d8eef5';
    for (let wy = -26; wy <= -8; wy += 6) {
      ctx.fillRect(-8, wy, 16, 3.2);
    }
    ctx.fillStyle = '#d95d39';
    ctx.fillRect(-1, -36, 2, 6);
  }
}

function drawWonderCutout(
  ctx: CanvasRenderingContext2D,
  visual: WonderDef['visualType'],
  timeSec: number,
): void {
  // Golden base plaque for Wonders
  ctx.fillStyle = '#e5bd62';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, 1, 18, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // White die-cut aura
  ctx.save();
  ctx.strokeStyle = PAPER_WHITE;
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.restore();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;

  switch (visual) {
    case 'stone_rocket': {
      // Iconic Stone Age Musk Wooden Rocket-Catapult from mockup!
      ctx.fillStyle = '#9c6e3b';
      ctx.fillRect(-12, -10, 24, 5);
      ctx.strokeRect(-12, -10, 24, 5);
      // Wooden A-frame
      ctx.beginPath();
      ctx.moveTo(-9, -6);
      ctx.lineTo(0, -22);
      ctx.lineTo(9, -6);
      ctx.stroke();
      // Tilted wooden rocket!
      ctx.save();
      ctx.translate(2, -20);
      ctx.rotate(0.45);
      ctx.fillStyle = PAPER_WHITE;
      ctx.beginPath();
      ctx.roundRect(-7, -18, 14, 24, 5);
      ctx.fill();
      ctx.fillStyle = '#b98b56';
      ctx.fillRect(-5, -12, 10, 16);
      ctx.strokeRect(-5, -12, 10, 16);
      ctx.fillStyle = '#c84b31';
      ctx.beginPath();
      ctx.moveTo(-6, -12);
      ctx.lineTo(0, -22);
      ctx.lineTo(6, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Little flame puff
      const fl = Math.sin(timeSec * 10) * 2;
      ctx.fillStyle = '#f4a236';
      ctx.beginPath();
      ctx.arc(0, 8 + fl * 0.4, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }
    case 'terracotta': {
      // 3 miniature terracotta paper warriors
      for (const ox of [-9, 0, 9]) {
        ctx.fillStyle = '#b87653';
        ctx.fillRect(ox - 3.5, -16, 7, 15);
        ctx.strokeRect(ox - 3.5, -16, 7, 15);
        ctx.fillStyle = '#d39a76';
        ctx.beginPath();
        ctx.arc(ox, -20, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }
    case 'liberty_plaza': {
      // Tricolor arch + raised revolutionary banner
      ctx.fillStyle = '#e5dcc8';
      ctx.fillRect(-13, -22, 26, 22);
      ctx.strokeRect(-13, -22, 26, 22);
      ctx.fillStyle = '#4e3c2e';
      ctx.beginPath();
      ctx.arc(0, 0, 7, Math.PI, 0);
      ctx.fill();
      // Flagpole + tricolor
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(0, -35);
      ctx.stroke();
      ctx.fillStyle = '#2d4b8c';
      ctx.fillRect(0, -35, 5, 8);
      ctx.fillStyle = '#f7f3eb';
      ctx.fillRect(5, -35, 5, 8);
      ctx.fillStyle = '#c93b32';
      ctx.fillRect(10, -35, 5, 8);
      ctx.strokeRect(0, -35, 15, 8);
      break;
    }
    case 'chibi_array': {
      // Octagonal Bagua pavilion
      ctx.fillStyle = '#d5c7a3';
      ctx.beginPath();
      ctx.roundRect(-13, -14, 26, 14, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#334e5e';
      ctx.beginPath();
      ctx.moveTo(-16, -14);
      ctx.lineTo(0, -28);
      ctx.lineTo(16, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f5d27a';
      ctx.beginPath();
      ctx.arc(0, -8, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'colosseum': {
      ctx.fillStyle = '#e4cfa6';
      ctx.beginPath();
      ctx.ellipse(0, -14, 15, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(-15, -14, 30, 14);
      ctx.strokeRect(-15, -14, 30, 14);
      ctx.fillStyle = '#6c4d35';
      for (const ax of [-10, -3, 4, 10]) {
        ctx.fillRect(ax - 1.5, -11, 3, 6);
      }
      break;
    }
    case 'guanghan_pavilion': {
      // Two-story Tang poetic pagoda with red eaves
      ctx.fillStyle = '#efe2c6';
      ctx.fillRect(-11, -14, 22, 14);
      ctx.strokeRect(-11, -14, 22, 14);
      ctx.fillStyle = '#b83c32';
      ctx.beginPath();
      ctx.moveTo(-17, -12);
      ctx.lineTo(0, -21);
      ctx.lineTo(17, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#efe2c6';
      ctx.fillRect(-7, -26, 14, 9);
      ctx.strokeRect(-7, -26, 14, 9);
      ctx.fillStyle = '#b83c32';
      ctx.beginPath();
      ctx.moveTo(-12, -25);
      ctx.lineTo(0, -34);
      ctx.lineTo(12, -25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'starship_pad': {
      // Full modern Starship on launchpad!
      ctx.fillStyle = '#6f7c87';
      ctx.fillRect(-14, -6, 28, 6);
      ctx.strokeRect(-14, -6, 28, 6);
      // Launch tower gantry
      ctx.strokeStyle = '#c84b31';
      ctx.lineWidth = 2;
      ctx.strokeRect(-12, -36, 6, 30);
      // Sleek silver rocket
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.fillStyle = '#eef3f7';
      ctx.beginPath();
      ctx.moveTo(4, -40);
      ctx.quadraticCurveTo(10, -30, 10, -8);
      ctx.lineTo(-2, -8);
      ctx.quadraticCurveTo(-2, -30, 4, -40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Pulsing thruster glow
      const glow = 3 + Math.sin(timeSec * 12) * 1.5;
      ctx.fillStyle = '#ff9233';
      ctx.beginPath();
      ctx.arc(4, -5, glow, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'observatory': {
      ctx.fillStyle = '#dcd4c0';
      ctx.fillRect(-12, -16, 24, 16);
      ctx.strokeRect(-12, -16, 24, 16);
      ctx.fillStyle = '#5b7b8c';
      ctx.beginPath();
      ctx.arc(0, -16, 12, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      // Brass telescope poking out
      ctx.strokeStyle = '#c79b3b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(4, -22);
      ctx.lineTo(16, -32);
      ctx.stroke();
      break;
    }
    case 'steam_tower': {
      ctx.fillStyle = '#9c4e3e';
      ctx.fillRect(-9, -32, 18, 32);
      ctx.strokeRect(-9, -32, 18, 32);
      ctx.fillStyle = '#f7ebd0';
      ctx.beginPath();
      ctx.arc(0, -23, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Animated steam puff
      const py = -36 - ((timeSec * 8) % 8);
      ctx.fillStyle = 'rgba(255,250,240,0.85)';
      ctx.beginPath();
      ctx.arc(5, py, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'minimalist_cube': {
      ctx.fillStyle = 'rgba(218, 240, 248, 0.9)';
      ctx.fillRect(-12, -26, 24, 26);
      ctx.strokeRect(-12, -26, 24, 26);
      ctx.fillStyle = '#26292e';
      ctx.beginPath();
      ctx.arc(0, -13, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'turing_hall': {
      ctx.fillStyle = '#485b6e';
      ctx.fillRect(-13, -24, 26, 24);
      ctx.strokeRect(-13, -24, 26, 24);
      // Glowing tape reels
      for (const rx of [-5, 5]) {
        ctx.fillStyle = '#f2d06b';
        ctx.beginPath();
        ctx.arc(rx, -14, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }
    case 'davinci_wing': {
      ctx.fillStyle = '#d8c29d';
      ctx.fillRect(-11, -16, 22, 16);
      ctx.strokeRect(-11, -16, 22, 16);
      // Giant glider wings on roof
      ctx.fillStyle = '#f4ebd5';
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(-19, -18);
      ctx.lineTo(-10, -13);
      ctx.lineTo(0, -19);
      ctx.lineTo(10, -13);
      ctx.lineTo(19, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'nomad_tent': {
      ctx.fillStyle = '#e7c46b';
      ctx.beginPath();
      ctx.moveTo(-15, 0);
      ctx.lineTo(-11, -14);
      ctx.lineTo(0, -26);
      ctx.lineTo(11, -14);
      ctx.lineTo(15, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#9e2a2b';
      ctx.fillRect(-4, -9, 8, 9);
      break;
    }
    case 'penicillin_clinic': {
      ctx.fillStyle = '#f6f2e8';
      ctx.fillRect(-13, -20, 26, 20);
      ctx.strokeRect(-13, -20, 26, 20);
      ctx.fillStyle = '#c93b32';
      ctx.fillRect(-2, -16, 4, 10);
      ctx.fillRect(-5, -13, 10, 4);
      break;
    }
    default: {
      // academy_gate, grand_library, imperial_palace, printing_press
      ctx.fillStyle = visual === 'imperial_palace' ? '#9e2a2b' : '#d8c196';
      ctx.fillRect(-13, -22, 26, 22);
      ctx.strokeRect(-13, -22, 26, 22);
      ctx.fillStyle = '#e6bd57';
      ctx.beginPath();
      ctx.moveTo(-16, -22);
      ctx.lineTo(0, -32);
      ctx.lineTo(16, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
  }
}
