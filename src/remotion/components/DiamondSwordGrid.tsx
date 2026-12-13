import React from 'react';

// 16x16 diagonal diamond sword matrix
// 0=empty, 1=outline, 2=hilt wood, 4=amber guard, 5=deep cyan, 7=cyan blade, 9=bright gleam
export const SWORD_MATRIX: number[][] = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 9, 7, 1],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 9, 7, 5, 1],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 9, 7, 5, 1, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 9, 7, 5, 1, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 1, 9, 7, 5, 1, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 1, 9, 7, 5, 1, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 1, 9, 7, 5, 1, 0, 0, 0, 0, 0],
  [0, 0, 0, 1, 1, 0, 1, 7, 5, 1, 0, 0, 0, 0, 0, 0],
  [0, 0, 1, 4, 4, 1, 7, 5, 1, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 1, 4, 4, 4, 1, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 1, 2, 4, 4, 1, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 1, 2, 2, 1, 4, 4, 1, 0, 0, 0, 0, 0, 0, 0],
  [0, 1, 2, 2, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0],
  [1, 4, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];

const PIXEL_PALETTE: Record<number, string> = {
  0: 'rgba(15, 23, 42, 0.45)',
  1: '#1E293B',
  2: '#92400E',
  4: '#F59E0B',
  5: '#0891B2',
  7: '#06B6D4',
  9: '#A5F3FC',
};

export interface DiamondSwordGridProps {
  size?: number; // px square
  showNumbers?: boolean; // flip pixels into glowing matrix of numbers
  numberRevealProgress?: number; // 0 to 1
  highlightBox?: { row: number; col: number } | null; // 3x3 sliding filter box
  tintColor?: string; // optional override for feature map tint
  edgeOnlyMode?: boolean; // highlights diagonal blade/edge pixels
}

export const DiamondSwordGrid: React.FC<DiamondSwordGridProps> = ({
  size = 480,
  showNumbers = false,
  numberRevealProgress = 0,
  highlightBox = null,
  tintColor,
  edgeOnlyMode = false,
}) => {
  const cellSize = size / 16;

  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        borderRadius: 18,
        padding: 4,
        backgroundColor: 'rgba(9, 13, 22, 0.9)',
        border: `1.5px solid ${tintColor ? `${tintColor}88` : 'rgba(148, 163, 184, 0.25)'}`,
        boxShadow: tintColor
          ? `0 0 36px ${tintColor}33`
          : '0 20px 50px rgba(0, 0, 0, 0.55)',
        boxSizing: 'content-box',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(16, 1fr)',
          gridTemplateRows: 'repeat(16, 1fr)',
          width: size,
          height: size,
          gap: 1.5,
        }}
      >
        {SWORD_MATRIX.map((rowArr, rIdx) =>
          rowArr.map((val, cIdx) => {
            const threshold = (rIdx + cIdx) / 30;
            const flipped = showNumbers && numberRevealProgress >= threshold;

            const isEdge = val === 1 || val === 9;
            let bg = PIXEL_PALETTE[val] ?? PIXEL_PALETTE[0];
            if (tintColor) {
              if (edgeOnlyMode) {
                bg = isEdge ? tintColor : val > 0 ? `${tintColor}33` : 'rgba(9,13,22,0.7)';
              } else {
                bg = val > 0 ? (val >= 7 ? tintColor : `${tintColor}88`) : 'rgba(9,13,22,0.7)';
              }
            }

            if (flipped) {
              bg = val > 0 ? 'rgba(6, 182, 212, 0.16)' : 'rgba(15, 23, 42, 0.4)';
            }

            const numColor =
              val === 9
                ? '#C6F932'
                : val >= 5
                  ? '#22D3EE'
                  : val > 0
                    ? '#F59E0B'
                    : 'rgba(148, 163, 184, 0.35)';

            return (
              <div
                key={`${rIdx}-${cIdx}`}
                style={{
                  borderRadius: 3,
                  backgroundColor: bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'monospace',
                  fontSize: Math.max(10, Math.floor(cellSize * 0.52)),
                  fontWeight: 900,
                  color: numColor,
                  border: flipped && val > 0 ? '1px solid rgba(34, 211, 238, 0.35)' : 'none',
                }}
              >
                {flipped ? val : ''}
              </div>
            );
          })
        )}
      </div>

      {/* Glowing white 3x3 sliding bounding box */}
      {highlightBox && (
        <div
          style={{
            position: 'absolute',
            left: 4 + highlightBox.col * cellSize,
            top: 4 + highlightBox.row * cellSize,
            width: cellSize * 3,
            height: cellSize * 3,
            border: '3px solid #FFFFFF',
            borderRadius: 8,
            backgroundColor: 'rgba(255, 255, 255, 0.14)',
            boxShadow: '0 0 24px rgba(255, 255, 255, 0.85), inset 0 0 12px rgba(198, 249, 50, 0.45)',
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  );
};
