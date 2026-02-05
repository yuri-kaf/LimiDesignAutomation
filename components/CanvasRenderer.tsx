
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { MenuItem } from '../types';

interface CanvasRendererProps {
  items: MenuItem[];
  backgroundUrl: string | null;
  numberIcons: (string | null)[];
  isExporting: boolean;
  onExportComplete: () => void;
}

export const CanvasRenderer: React.FC<CanvasRendererProps> = ({ 
  items, 
  backgroundUrl, 
  numberIcons,
  isExporting,
  onExportComplete
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    document.fonts.ready.then(() => {
      setFontsReady(true);
    });
  }, []);

  const draw = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 1080;
    canvas.width = size;
    canvas.height = size;

    // 1. Draw Background Context
    if (backgroundUrl) {
      const bgImg = new Image();
      bgImg.src = backgroundUrl;
      await new Promise((resolve) => {
        bgImg.onload = resolve;
      });
      ctx.drawImage(bgImg, 0, 0, size, size);
    } else {
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, size, size);
      
      // Feature Branding
      ctx.fillStyle = '#FFB800';
      ctx.font = '700 120px "Caveat Brush"';
      ctx.textAlign = 'center';
      ctx.fillText("Bhatti Chulo", size / 2, 180);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.font = '400 60px "Caveat Brush"';
      ctx.fillText("Today's Special", size / 2, 260);
    }

    // 2. Constraints & Layout Intelligence
    const leftPadding = 80;
    const rightPadding = 40; // STRICT MARGIN
    const rightBoundary = size - rightPadding;
    const rowYStart = 420; // SHIFTED DOWN 20PX AS REQUESTED (from 400)
    const rowGap = 130; 
    const numIconSize = 130;
    const textOffsetFromIcon = 135;
    
    // Column 1 Logic
    const col1BaseX = leftPadding;
    const col1MaxPossibleWidth = 400; // Do not let Col 1 dominate too much
    const gutter = 80; // Minimum space between columns

    ctx.font = '400 56px "Caveat Brush"';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    // Measure Column 1 strictly to find how much space it actually needs
    let col1WidthNeeded = 0;
    for (let i = 0; i < 3; i++) {
      const text = items[i]?.text || '';
      const wrappedLines = getWrappedLines(ctx, text, col1MaxPossibleWidth, 2);
      wrappedLines.forEach(line => {
        const w = ctx.measureText(line).width;
        if (w > col1WidthNeeded) col1WidthNeeded = w;
      });
    }

    // Dynamic Column 2 placement
    const col2IconX = col1BaseX + textOffsetFromIcon + col1WidthNeeded + gutter;
    const col2TextX = col2IconX + textOffsetFromIcon;
    
    // Final check for Col 2 width against right boundary
    const col2MaxTextWidth = Math.max(rightBoundary - col2TextX, 150);

    // 3. Render Items
    for (let i = 0; i < 6; i++) {
      const item = items[i];
      const isCol2 = i >= 3;
      const colIdx = isCol2 ? 1 : 0;
      const rowIdx = i % 3;
      
      const x = isCol2 ? col2IconX : col1BaseX;
      const y = rowYStart + rowIdx * rowGap;
      const currentMaxWidth = isCol2 ? col2MaxTextWidth : col1MaxPossibleWidth;

      // Render Manual Brush Graphic
      const iconUrl = numberIcons[i];
      if (iconUrl) {
        const iconImg = new Image();
        iconImg.src = iconUrl;
        await new Promise((resolve) => {
          iconImg.onload = resolve;
          iconImg.onerror = resolve;
        });
        
        if (iconImg.complete && iconImg.naturalWidth > 0) {
          ctx.drawImage(iconImg, x, y - numIconSize/2, numIconSize, numIconSize);
        } else {
          drawPlaceholder(ctx, i + 1, x, y, numIconSize);
        }
      } else {
        drawPlaceholder(ctx, i + 1, x, y, numIconSize);
      }

      // Render Specially Formatted Text
      const text = item?.text || '';
      
      // Artistic Shadows for readability
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetX = 3;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = 'white';
      
      renderWrappedText(ctx, text, x + textOffsetFromIcon, y, currentMaxWidth, 55, 2);
      
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
    }

    // 4. Branding Watermark
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.font = '700 12px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText("BHATTI CHULO TODAY SPECIAL", size - 40, size - 40);

    if (isExporting) {
      const fileName = `BhattiChulo_Special_${new Date().toISOString().slice(0,10)}.png`;
      const link = document.createElement('a');
      link.download = fileName;
      link.href = canvas.toDataURL('image/png', 1.0);
      link.click();
      onExportComplete();
    }
  }, [items, backgroundUrl, numberIcons, isExporting, onExportComplete, fontsReady]);

  function drawPlaceholder(ctx: CanvasRenderingContext2D, num: number, x: number, y: number, size: number) {
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.beginPath();
    ctx.arc(x + size/2, y, size/2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.font = '700 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${num}`, x + size/2, y + 12);
    ctx.textAlign = 'left';
    ctx.font = '400 56px "Caveat Brush"';
  }

  function getWrappedLines(context: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number) {
    const words = text.split(/\s+/);
    let currentLine = '';
    const resultLines: string[] = [];

    for (let i = 0; i < words.length; i++) {
      const testLine = currentLine + (currentLine ? ' ' : '') + words[i];
      const metrics = context.measureText(testLine);
      if (metrics.width > maxWidth && i > 0) {
        resultLines.push(currentLine);
        currentLine = words[i];
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) resultLines.push(currentLine);

    if (resultLines.length > maxLines) {
      const finalLine = resultLines[maxLines - 1];
      resultLines.splice(maxLines);
      if (words.length > maxLines) {
         resultLines[maxLines - 1] = finalLine.length > 3 ? finalLine.slice(0, -3) + "..." : finalLine + "...";
      }
    }
    return resultLines;
  }

  function renderWrappedText(context: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines: number) {
    const lines = getWrappedLines(context, text, maxWidth, maxLines);
    const blockHeight = (lines.length - 1) * lineHeight;
    const startY = y - blockHeight / 2;
    
    lines.forEach((line, index) => {
      context.fillText(line, x, startY + (index * lineHeight));
    });
  }

  useEffect(() => {
    draw();
  }, [draw]);

  return (
    <canvas 
      ref={canvasRef} 
      className="w-full h-full object-contain bg-[#050505] selection:bg-transparent"
    />
  );
};
