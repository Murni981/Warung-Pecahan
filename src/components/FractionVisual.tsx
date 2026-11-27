import React from 'react';
import { VisualShape } from '../types';

interface FractionVisualProps {
  whole?: number;
  numerator: number;
  denominator: number;
  shape: VisualShape;
  color?: string;
  size?: number;
}

function PieSvg({
  filled,
  total,
  color,
  size,
}: {
  filled: number;
  total: number;
  color: string;
  size: number;
}) {
  const cx = 50;
  const cy = 50;
  const r = 44;

  if (total <= 1) {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill={filled >= 1 ? color : '#F1F5F9'}
          stroke="#1E293B"
          strokeWidth="3"
        />
      </svg>
    );
  }

  const slices = Array.from({ length: total }, (_, idx) => {
    const startAngle = (idx * 2 * Math.PI) / total - Math.PI / 2;
    const endAngle = ((idx + 1) * 2 * Math.PI) / total - Math.PI / 2;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0;
    const d = [
      `M ${cx} ${cy}`,
      `L ${x1.toFixed(2)} ${y1.toFixed(2)}`,
      `A ${r} ${r} 0 ${largeArcFlag} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
      'Z',
    ].join(' ');
    const isFilled = idx < filled;
    return (
      <path
        key={idx}
        d={d}
        fill={isFilled ? color : '#F8FAFC'}
        stroke="#1E293B"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    );
  });

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx={cx} cy={cy} r={r} fill="#F8FAFC" stroke="#1E293B" strokeWidth="2.5" />
      {slices}
    </svg>
  );
}

function BarSvg({
  filled,
  total,
  color,
  width,
  height,
}: {
  filled: number;
  total: number;
  color: string;
  width: number;
  height: number;
}) {
  const safeTotal = Math.max(1, total);
  const cellW = 100 / safeTotal;

  return (
    <svg width={width} height={height} viewBox="0 0 104 42" aria-hidden="true">
      <rect x="2" y="4" width="100" height="34" rx="5" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2.5" />
      {Array.from({ length: safeTotal }, (_, idx) => {
        const isFilled = idx < filled;
        return (
          <rect
            key={idx}
            x={2 + idx * cellW}
            y="4"
            width={cellW}
            height="34"
            fill={isFilled ? color : '#F8FAFC'}
            stroke="#1E293B"
            strokeWidth="2"
          />
        );
      })}
    </svg>
  );
}

function CupSvg({
  filled,
  total,
  color,
  size,
}: {
  filled: number;
  total: number;
  color: string;
  size: number;
}) {
  const clipId = React.useId();
  const safeTotal = Math.max(1, total);
  const ratio = Math.min(1, Math.max(0, filled / safeTotal));
  const innerTop = 18;
  const innerBottom = 86;
  const innerHeight = innerBottom - innerTop;
  const fillHeight = innerHeight * ratio;
  const fillY = innerBottom - fillHeight;

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <path d="M 24 18 L 76 18 L 69 86 Q 68 90 64 90 L 36 90 Q 32 90 31 86 Z" />
        </clipPath>
      </defs>
      <path
        d="M 24 18 L 76 18 L 69 86 Q 68 90 64 90 L 36 90 Q 32 90 31 86 Z"
        fill="#F8FAFC"
      />
      <g clipPath={`url(#${clipId})`}>
        <rect x="20" y={fillY} width="60" height={fillHeight + 8} fill={color} opacity="0.88" />
        {ratio > 0 && (
          <line x1="20" y1={fillY} x2="80" y2={fillY} stroke="#0F172A" strokeWidth="2" opacity="0.35" />
        )}
      </g>
      <path
        d="M 24 18 L 76 18 L 69 86 Q 68 90 64 90 L 36 90 Q 32 90 31 86 Z"
        fill="none"
        stroke="#1E293B"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {Array.from({ length: safeTotal - 1 }, (_, idx) => {
        const y = innerBottom - ((idx + 1) / safeTotal) * innerHeight;
        return <line key={idx} x1="28" y1={y} x2="40" y2={y} stroke="#1E293B" strokeWidth="2" />;
      })}
    </svg>
  );
}

export const FractionVisual: React.FC<FractionVisualProps> = ({
  whole = 0,
  numerator,
  denominator,
  shape,
  color = '#EA580C',
  size = 84,
}) => {
  const wholeCount = Math.max(0, Math.floor(whole));
  const unitSize = wholeCount > 0 ? Math.round(size * 0.72) : size;

  return (
    <div className="inline-flex flex-wrap items-center justify-center gap-1.5">
      {Array.from({ length: wholeCount }, (_, idx) => (
        <div key={`whole-${idx}`} className="shrink-0">
          {shape === 'pie' && <PieSvg filled={denominator} total={denominator} color={color} size={unitSize} />}
          {shape === 'bar' && (
            <BarSvg
              filled={denominator}
              total={denominator}
              color={color}
              width={Math.round(unitSize * 1.3)}
              height={Math.round(unitSize * 0.52)}
            />
          )}
          {shape === 'cup' && <CupSvg filled={denominator} total={denominator} color={color} size={unitSize} />}
        </div>
      ))}

      {(numerator > 0 || wholeCount === 0) && (
        <div className="shrink-0">
          {shape === 'pie' && <PieSvg filled={numerator} total={denominator} color={color} size={unitSize} />}
          {shape === 'bar' && (
            <BarSvg
              filled={numerator}
              total={denominator}
              color={color}
              width={Math.round(unitSize * 1.3)}
              height={Math.round(unitSize * 0.52)}
            />
          )}
          {shape === 'cup' && <CupSvg filled={numerator} total={denominator} color={color} size={unitSize} />}
        </div>
      )}
    </div>
  );
};

export const StackedFraction: React.FC<{
  whole?: number;
  numerator: number;
  denominator: number;
  className?: string;
}> = ({ whole, numerator, denominator, className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-1 font-mono-num font-bold ${className}`}>
      {whole && whole > 0 ? <span className="text-[1.15em] leading-none">{whole}</span> : null}
      <span className="inline-flex flex-col items-center leading-none text-[0.88em]">
        <span className="px-1 border-b-2 border-current pb-0.5">{numerator}</span>
        <span className="px-1 pt-0.5">{denominator}</span>
      </span>
    </span>
  );
};
