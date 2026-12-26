import { useEffect, useRef } from 'react';
import { drawPixelPortraitToCanvas } from '../renderer/pixelCharacters';

interface PixelPortraitProps {
  figureId: string;
  isElder?: boolean;
  isImmortal?: boolean;
  size?: 'sm' | 'md';
  rarity?: 'R' | 'SR' | 'SSR';
}

export function PixelPortrait({
  figureId,
  isElder = false,
  isImmortal = false,
  size = 'md',
  rarity,
}: PixelPortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const w = size === 'sm' ? 56 : 68;
  const h = size === 'sm' ? 64 : 78;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawPixelPortraitToCanvas(canvas, figureId, { isElder, isImmortal });
  }, [figureId, isElder, isImmortal]);

  return (
    <div className={`pixel-portrait-frame ${size} ${rarity ? `rarity-${rarity}` : ''}`}>
      <canvas
        ref={canvasRef}
        width={w}
        height={h}
        className="pixel-portrait-canvas"
        aria-hidden="true"
      />
    </div>
  );
}
