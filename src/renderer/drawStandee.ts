import { FIGURE_MAP } from '../data/figures';
import type { FigureInstance, StandeeHeadpiece } from '../engine/types';

const INK = '#382618';
const CUTOUT_WHITE = '#fcf7eb';

export function drawPaperStandee(
  ctx: CanvasRenderingContext2D,
  fig: FigureInstance,
  x: number,
  y: number,
  scale: number,
  timeSec: number,
  isSelected: boolean,
): void {
  const def = FIGURE_MAP[fig.figureId];
  if (!def) return;

  const isElder = !fig.immortal && fig.maxLifespan - fig.age <= 12;
  const wobble = Math.sin(timeSec * 4.5 + fig.spawnYear * 1.7) * 0.055;
  const bob = Math.abs(Math.sin(timeSec * 4.5 + fig.spawnYear * 1.7)) * 1.8;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Selected ring glow
  if (isSelected) {
    ctx.strokeStyle = '#c83e32';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 1, 15, 7.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Soft paper drop shadow
  ctx.fillStyle = 'rgba(48, 32, 16, 0.25)';
  ctx.beginPath();
  ctx.ellipse(2, 3, 12, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Iconic circular wooden standee base (from approved mockup!)
  ctx.fillStyle = '#c59d63';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, 2, 11.5, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#dfc18e';
  ctx.beginPath();
  ctx.ellipse(0, 0.5, 11.5, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Standee upright die-cut body with slight playful rock
  ctx.save();
  ctx.translate(0, -bob);
  ctx.rotate(isElder ? wobble + 0.06 : wobble);

  // White die-cut paper silhouette backing
  ctx.fillStyle = CUTOUT_WHITE;
  ctx.strokeStyle = '#9c8669';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.roundRect(-11, -34, 22, 34, [11, 11, 4, 4]);
  ctx.fill();
  ctx.stroke();

  // Robe / Torso
  ctx.fillStyle = def.visual.robeColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-7.5, -18, 15, 17, [5, 5, 2, 2]);
  ctx.fill();
  ctx.stroke();

  // Collar / Trim stripe
  ctx.fillStyle = def.visual.trimColor;
  ctx.fillRect(-2, -17, 4, 15);

  // Chibi Head
  ctx.fillStyle = def.visual.skinTone;
  ctx.beginPath();
  ctx.arc(0, -24, 7.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rosy cheeks & cute eyes
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-2.6, -24.2, 1.1, 0, Math.PI * 2);
  ctx.arc(2.6, -24.2, 1.1, 0, Math.PI * 2);
  ctx.fill();

  // Happy smile or focused line
  ctx.beginPath();
  ctx.arc(0, -21.5, 2, 0.15, Math.PI - 0.15);
  ctx.stroke();

  // Aging silver hair halo if elder
  if (isElder) {
    ctx.strokeStyle = '#e9e5dc';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -25, 7.4, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }

  // Immortal golden halo!
  if (fig.immortal) {
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, -37, 7, 2.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Iconic headpiece silhouette
  drawHeadpiece(ctx, def.visual.headpiece, def.visual.trimColor, isElder);

  ctx.restore();

  // Crisp tiny name tag under wooden base
  ctx.font = 'bold 9.5px "Noto Serif TC", "PingFang TC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const label = fig.name;
  const tw = ctx.measureText(label).width + 8;
  ctx.fillStyle = 'rgba(251, 245, 230, 0.92)';
  ctx.strokeStyle = 'rgba(63, 46, 31, 0.55)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.roundRect(-tw / 2, 6, tw, 13, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.fillText(label, 0, 7.5);

  ctx.restore();
}

function drawHeadpiece(
  ctx: CanvasRenderingContext2D,
  piece: StandeeHeadpiece,
  accent: string,
  isElder: boolean,
): void {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;

  switch (piece) {
    case 'emperor_crown': {
      // Flat-top beaded Mian crown (Qin Shi Huang!)
      ctx.fillStyle = '#231c18';
      ctx.fillRect(-10, -34, 20, 3.2);
      ctx.strokeRect(-10, -34, 20, 3.2);
      ctx.fillStyle = '#e5b84b';
      for (const bx of [-7, -3, 3, 7]) {
        ctx.fillRect(bx - 0.6, -30.5, 1.2, 4.5);
      }
      break;
    }
    case 'tang_crown':
    case 'scholar_hat':
    case 'poet_gourd': {
      // Classical Chinese Futou cap
      ctx.fillStyle = '#2c2623';
      ctx.beginPath();
      ctx.roundRect(-6, -34, 12, 5, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(-11, -31.5, 22, 2);
      break;
    }
    case 'bicorne': {
      // Napoleon's bicorne hat
      ctx.fillStyle = '#202a3d';
      ctx.beginPath();
      ctx.moveTo(-11, -29);
      ctx.quadraticCurveTo(0, -38, 11, -29);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d9483b';
      ctx.beginPath();
      ctx.arc(0, -32, 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'wild_hair': {
      // Einstein iconic fluffy white hair
      ctx.fillStyle = '#ece9e1';
      for (const [hx, hy] of [
        [-7, -28],
        [-5, -32],
        [0, -33],
        [5, -32],
        [7, -28],
      ]) {
        ctx.beginPath();
        ctx.arc(hx, hy, 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }
    case 'powdered_wig': {
      ctx.fillStyle = '#f2ede2';
      ctx.beginPath();
      ctx.arc(-6, -26, 3.2, 0, Math.PI * 2);
      ctx.arc(6, -26, 3.2, 0, Math.PI * 2);
      ctx.arc(0, -31, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'laurel_wreath': {
      ctx.strokeStyle = '#4e8a48';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, -25, 7.8, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      break;
    }
    case 'empress_phoenix':
    case 'egypt_crown': {
      ctx.fillStyle = '#e5b84b';
      ctx.beginPath();
      ctx.moveTo(-7, -30);
      ctx.lineTo(-4, -36);
      ctx.lineTo(0, -33);
      ctx.lineTo(4, -36);
      ctx.lineTo(7, -30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'top_hat': {
      ctx.fillStyle = '#2c2926';
      ctx.fillRect(-9, -31, 18, 2.5);
      ctx.fillRect(-6, -38, 12, 8);
      ctx.strokeRect(-6, -38, 12, 8);
      break;
    }
    case 'beret': {
      ctx.fillStyle = '#8b2f2f';
      ctx.beginPath();
      ctx.ellipse(-1, -31, 8.5, 3.8, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'nurse_cap': {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(-6.5, -34, 13, 5, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c83e32';
      ctx.fillRect(-1, -33, 2, 3);
      ctx.fillRect(-1.8, -32.2, 3.6, 1.4);
      break;
    }
    case 'nomad_fur': {
      ctx.fillStyle = '#754e32';
      ctx.beginPath();
      ctx.arc(0, -30, 8, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'jacket_tablet':
    case 'turtleneck':
    case 'lab_coat': {
      // Modern hair + tiny glowing tablet/blueprint in hand
      ctx.fillStyle = isElder ? '#dedad0' : '#4a3525';
      ctx.beginPath();
      ctx.arc(0, -27.5, 7.2, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill();
      // Blueprint/tablet prop on side
      ctx.fillStyle = piece === 'jacket_tablet' ? '#d4e8f2' : '#3a404a';
      ctx.fillRect(6, -15, 6, 8);
      ctx.strokeRect(6, -15, 6, 8);
      break;
    }
    default: {
      ctx.fillStyle = isElder ? '#dedad0' : accent;
      ctx.beginPath();
      ctx.arc(0, -28.5, 6.8, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      break;
    }
  }
}

export function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  canvasWidth: number,
): void {
  ctx.save();
  ctx.font = 'bold 11px "PingFang TC", "Noto Sans TC", sans-serif';
  const maxChars = 16;
  const display = text.length > maxChars ? `${text.slice(0, maxChars - 1)}…` : text;
  const padX = 8;
  const w = ctx.measureText(display).width + padX * 2;
  const h = 22;

  // Clamp X inside mobile viewport so bubbles never clip off screen edges
  const bx = Math.max(8, Math.min(canvasWidth - w - 8, x - w / 2));
  const by = Math.max(8, y - h - 6);

  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = '#5a4028';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(bx, by, w, h, 8);
  ctx.fill();
  ctx.stroke();

  // Pointer triangle
  const tipX = Math.max(bx + 10, Math.min(bx + w - 10, x));
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.moveTo(tipX - 4, by + h - 1);
  ctx.lineTo(tipX, by + h + 5);
  ctx.lineTo(tipX + 4, by + h - 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#332215';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(display, bx + w / 2, by + h / 2 + 0.5);
  ctx.restore();
}
