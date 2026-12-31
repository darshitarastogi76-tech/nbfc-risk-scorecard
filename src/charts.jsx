import { useEffect, useRef, useState } from 'react'
import { f2 } from './score.js'

export const LEVEL = {
  Low: { fill: '#9be3c3', line: '#14805a' },
  Moderate: { fill: '#ffd88a', line: '#a86a00' },
  High: { fill: '#ffa9b8', line: '#c5304d' },
}
export const SERIES = [
  { fill: '#a9d0ff', line: '#257de0' },
  { fill: '#ffc6a5', line: '#e0601c' },
  { fill: '#9fe5d8', line: '#008f74' },
]

function useWidth() {
  const ref = useRef(null)
  const [w, setW] = useState(0)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.floor(e.contentRect.width)))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, w]
}

const H = 270, L = 24, T = 26, B = 28
const y = v => T + (H - T - B) * (1 - v / 5)
const Grid = ({ w }) => [0, 1, 2, 3, 4, 5].map(v => (
  <g key={v}>
    <line x1={L} x2={w} y1={y(v)} y2={y(v)} stroke={v ? 'rgba(39,54,92,.12)' : 'rgba(39,54,92,.45)'} />
    <text x={L - 8} y={y(v) + 4} textAnchor="end">{v}</text>
  </g>
))

// series: [{ name, line, points: [{ x, s, tip }] }], ticks: x labels in order
export function Lines({ series, ticks, label, tip }) {
  const [ref, w] = useWidth()
  const x = t => L + 30 + (w - L - 60) * (ticks.indexOf(t) / Math.max(1, ticks.length - 1))
  const small = w < 520 && ticks.length > 4
  return (
    <div ref={ref} className="chart">{w > 0 && (
      <svg height={H} viewBox={`0 0 ${w} ${H}`} role="img" aria-label={label}>
        <Grid w={w} />
        {ticks.map(t => <text key={t} x={x(t)} y={H - 6} textAnchor="middle">{small ? '’' + t.slice(-2) : ticks.length > 4 ? t.slice(-4) : t}</text>)}
        {series.map((s, k) => (
          <g key={s.name}>
            <polyline points={s.points.map(p => `${x(p.x)},${y(p.s)}`).join(' ')} fill="none" stroke={s.line} strokeWidth="2.5" strokeLinejoin="round" />
            {s.points.map((p, i) => {
              const ends = i === 0 || i === s.points.length - 1
              const near = series.some((o, j) => j !== k && o.points.some(q => q.x === p.x && (q.s > p.s || (q.s === p.s && j < k)) && q.s - p.s < 0.7))
              return (
                <g key={p.x}>
                  <circle cx={x(p.x)} cy={y(p.s)} r="5.5" fill={s.line} stroke="#fff" strokeWidth="2" />
                  {(ticks.length <= 4 || ends) && <text className="v" x={x(p.x)} y={y(p.s) + (near ? 22 : -12)} textAnchor="middle">{f2(p.s)}</text>}
                  <circle cx={x(p.x)} cy={y(p.s)} r="16" fill="transparent" {...tip(`${s.name}, ${p.x}: ${p.tip}`)} />
                </g>
              )
            })}
          </g>
        ))}
      </svg>)}
    </div>
  )
}

export function Columns({ points, label, tip }) {
  const [ref, w] = useWidth()
  const step = (w - L) / points.length, bw = Math.min(60, step * 0.56)
  return (
    <div ref={ref} className="chart">{w > 0 && (
      <svg height={H} viewBox={`0 0 ${w} ${H}`} role="img" aria-label={label}>
        <Grid w={w} />
        {points.map((p, i) => {
          const c = L + step * (i + 0.5), t = y(p.s), b = y(0)
          return (
            <g key={p.x}>
              <path d={`M${c - bw / 2} ${b}V${t + 6}q0-6 6-6h${bw - 12}q6 0 6 6V${b}z`} fill={LEVEL[p.l].fill} stroke={LEVEL[p.l].line} strokeWidth="1.5" {...tip(`${p.x}: ${p.tip}`)} />
              <text className="v" x={c} y={t - 8} textAnchor="middle">{f2(p.s)}</text>
              <text x={c} y={H - 6} textAnchor="middle">{p.x}</text>
            </g>
          )
        })}
      </svg>)}
    </div>
  )
}

const pt = (v, r) => { const a = Math.PI * (1 - (v - 1) / 4); return [130 + r * Math.cos(a), 128 - r * Math.sin(a)] }
const arc = (a, b, r) => { const [x1, y1] = pt(a, r), [x2, y2] = pt(b, r); return `M${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}` }
export function Gauge({ score, level }) {
  const angle = -90 + ((score - 1) / 4) * 180
  return (
    <svg className="gauge" viewBox="0 0 260 190" role="img" aria-label={`Score ${f2(score)}, ${level} risk`}>
      {[['Low', 1, 2], ['Moderate', 2, 3], ['High', 3, 5]].map(([l, a, b]) => (
        <path key={l} d={arc(a + 0.03, b - 0.03, 104)} fill="none" stroke={LEVEL[l].fill} strokeWidth="24" />
      ))}
      {[1, 2, 3, 4, 5].map(v => { const [x1, y1] = pt(v, 80); return <text key={v} x={x1} y={y1 + 4} textAnchor="middle">{v}</text> })}
      <g className="needle" style={{ transform: `rotate(${angle}deg)` }}><path d="M125 128L130 62L135 128z" fill="#22304f" /></g>
      <circle cx="130" cy="128" r="9" fill="#22304f" />
      <text className="big" x="130" y="178" textAnchor="middle">{f2(score)}</text>
    </svg>
  )
}
