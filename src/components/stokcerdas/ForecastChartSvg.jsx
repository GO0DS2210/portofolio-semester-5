import React from 'react';

/**
 * Custom responsive SVG line chart plotting historical demand (solid ink)
 * against Holt Double Exponential Smoothing fitted + 7-day forecast trajectory (cobalt dashed + confidence band).
 */
export function ForecastChartSvg({ forecast }) {
  const fitted = forecast?.fitted || [];
  const future = forecast?.forecastDays || [];

  if (fitted.length === 0) {
    return (
      <div className="sheet-subtle" style={{ padding: 24, textAlign: 'center' }}>
        Belum ada riwayat penjualan harian untuk dipetakan.
      </div>
    );
  }

  const W = 720;
  const H = 260;
  const PAD = { top: 24, right: 24, bottom: 40, left: 44 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  const totalPoints = fitted.length + future.length;
  const allVals = [
    ...fitted.map((d) => d.actual),
    ...fitted.map((d) => d.predicted),
    ...future.map((d) => d.upperBound),
  ];
  const maxVal = Math.max(10, Math.ceil(Math.max(...allVals) * 1.15));

  const xAt = (idx) =>
    PAD.left + (totalPoints <= 1 ? 0 : (idx / (totalPoints - 1)) * plotW);
  const yAt = (val) => PAD.top + plotH - (Math.max(0, val) / maxVal) * plotH;

  const actualPath = fitted
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(d.actual).toFixed(1)}`)
    .join(' ');

  const fittedPath = fitted
    .map(
      (d, i) =>
        `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(d.predicted).toFixed(1)}`
    )
    .join(' ');

  const lastHistIdx = fitted.length - 1;
  const futureStartX = xAt(lastHistIdx);
  const futureStartY = yAt(fitted[lastHistIdx].predicted);

  const forecastLinePath = [
    `M ${futureStartX.toFixed(1)} ${futureStartY.toFixed(1)}`,
    ...future.map(
      (d, j) =>
        `L ${xAt(fitted.length + j).toFixed(1)} ${yAt(d.holtForecast).toFixed(1)}`
    ),
  ].join(' ');

  const upperPoints = [
    `${futureStartX.toFixed(1)},${futureStartY.toFixed(1)}`,
    ...future.map(
      (d, j) =>
        `${xAt(fitted.length + j).toFixed(1)},${yAt(d.upperBound).toFixed(1)}`
    ),
  ];
  const lowerPoints = [
    ...future
      .slice()
      .reverse()
      .map((d, revJ) => {
        const j = future.length - 1 - revJ;
        return `${xAt(fitted.length + j).toFixed(1)},${yAt(d.lowerBound).toFixed(1)}`;
      }),
    `${futureStartX.toFixed(1)},${futureStartY.toFixed(1)}`,
  ];
  const bandPoints = [...upperPoints, ...lowerPoints].join(' ');

  const yTicks = [0, Math.round(maxVal * 0.5), maxVal];
  const splitX = xAt(lastHistIdx);

  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label="Grafik riwayat penjualan aktual dan proyeksi Holt 7 hari ke depan"
        style={{ display: 'block', height: 'auto', maxHeight: 280 }}
      >
        {/* Horizontal Gridlines */}
        {yTicks.map((tick) => {
          const y = yAt(tick);
          return (
            <g key={tick}>
              <line
                x1={PAD.left}
                y1={y}
                x2={W - PAD.right}
                y2={y}
                stroke="#D6DCE3"
                strokeDasharray={tick === 0 ? undefined : '3 3'}
              />
              <text
                x={PAD.left - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#52606D"
                fontFamily="JetBrains Mono, monospace"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Forecast Zone Boundary */}
        <line
          x1={splitX}
          y1={PAD.top}
          x2={splitX}
          y2={PAD.top + plotH}
          stroke="#9FB0C0"
          strokeDasharray="4 4"
        />
        <text
          x={Math.min(W - PAD.right - 6, splitX + 8)}
          y={PAD.top + 12}
          fontSize="11"
          fontWeight="600"
          fill="#0D47A1"
          fontFamily="Hanken Grotesk, sans-serif"
        >
          Proyeksi 7 Hari (Holt)
        </text>

        {/* Confidence Band */}
        {future.length > 0 ? (
          <polygon points={bandPoints} fill="rgba(13, 71, 161, 0.12)" />
        ) : null}

        {/* Fitted Line (subtle) */}
        <path d={fittedPath} fill="none" stroke="#9FB0C0" strokeWidth="1.5" />

        {/* Actual Sales Line */}
        <path d={actualPath} fill="none" stroke="#101820" strokeWidth="2.4" />

        {/* Forecast Line */}
        {future.length > 0 ? (
          <path
            d={forecastLinePath}
            fill="none"
            stroke="#0D47A1"
            strokeWidth="2.4"
            strokeDasharray="6 4"
          />
        ) : null}

        {/* Data Nodes */}
        {fitted.map((d, i) => (
          <circle
            key={d.date}
            cx={xAt(i)}
            cy={yAt(d.actual)}
            r="3"
            fill="#101820"
          >
            <title>{`${d.date}: Aktual ${d.actual}, Fit Holt ${d.predicted}`}</title>
          </circle>
        ))}

        {future.map((d, j) => (
          <circle
            key={d.date}
            cx={xAt(fitted.length + j)}
            cy={yAt(d.holtForecast)}
            r="3.5"
            fill="#0D47A1"
          >
            <title>
              {`${d.date}: Proyeksi ${d.holtForecast} (rentang ${d.lowerBound}–${d.upperBound})`}
            </title>
          </circle>
        ))}

        {/* X Axis Date Anchors */}
        <text
          x={xAt(0)}
          y={H - 12}
          fontSize="11"
          fill="#52606D"
          fontFamily="JetBrains Mono, monospace"
        >
          {fitted[0].date.slice(5)}
        </text>
        <text
          x={splitX}
          y={H - 12}
          textAnchor="middle"
          fontSize="11"
          fill="#101820"
          fontWeight="600"
          fontFamily="JetBrains Mono, monospace"
        >
          {fitted[lastHistIdx].date.slice(5)}
        </text>
        {future.length > 0 ? (
          <text
            x={xAt(totalPoints - 1)}
            y={H - 12}
            textAnchor="end"
            fontSize="11"
            fill="#0D47A1"
            fontWeight="600"
            fontFamily="JetBrains Mono, monospace"
          >
            {future[future.length - 1].date.slice(5)}
          </text>
        ) : null}
      </svg>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 18,
          marginTop: 8,
          fontSize: '0.8rem',
          color: 'var(--ink-secondary)',
        }}
      >
        <span>
          <strong style={{ color: '#101820' }}>—</strong> Penjualan Aktual
        </span>
        <span>
          <strong style={{ color: '#9FB0C0' }}>—</strong> Fit In-Sample Holt
        </span>
        <span>
          <strong style={{ color: '#0D47A1' }}>--</strong> Proyeksi 7 Hari &amp; Pita
          Deviasi MAE
        </span>
      </div>
    </div>
  );
}
