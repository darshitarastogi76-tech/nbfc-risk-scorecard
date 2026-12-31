import { useEffect, useState } from 'react'
import { DATA, LENDERS, CRISIS, YEARS, WEIGHTS, FACTORS, RATINGS, npaPoints, carPoints, dePoints, scoreOf, levelOf, of, latest, f2, show } from './score.js'
import { Lines, Columns, Gauge, LEVEL, SERIES } from './charts.jsx'

const VIEWS = [
  ['overview', 'Overview', 'M4 13h6V4H4zM14 20h6V4h-6zM4 20h6v-3H4z'],
  ['compare', 'Compare', 'M4 18l5-7 4 4 7-10M4 21h16'],
  ['lender', 'Lender', 'M4 20V9l8-5 8 5v11M9 20v-6h6v6M3 20h18'],
  ['lab', 'Score lab', 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M9 14v6'],
  ['method', 'Method', 'M6 4h12v16H6zM9 8h6M9 12h6M9 16h4'],
]
const FACTOR_FILL = ['#8fc1ff', '#ffb68f', '#b9a8ff', '#86dccb']
const facts = r => `score ${f2(r.s)}, ${r.l} risk. NPA ${show(r, 0)}, CAR ${show(r, 1)}, D/E ${show(r, 2)}, ${r.v[3]}`
const viewNow = () => { const h = location.hash.slice(1); return VIEWS.some(v => v[0] === h) ? h : 'overview' }

const Pill = ({ l }) => <span className={`pill ${l}`}>{l} risk</span>
const Seg = ({ items, value, onChange, label }) => (
  <div className="seg" role="group" aria-label={label}>
    {items.map(i => <button key={i} aria-pressed={i === value} onClick={() => onChange(i)}>{i}</button>)}
  </div>
)
const Pick = ({ id, label, value, onChange }) => (
  <label className="pick" htmlFor={id}>{label}
    <select id={id} value={value} onChange={e => onChange(e.target.value)}>{LENDERS.map(l => <option key={l}>{l}</option>)}</select>
  </label>
)
const Dots = ({ n }) => <span className="dots"><span aria-hidden="true">{[1, 2, 3, 4, 5].map(k => <i key={k} className={k <= n ? 'on' : ''} />)}</span>{n} of 5</span>

function Overview({ year, setYear, open, tip }) {
  const [mode, setMode] = useState('Risk level')
  const list = DATA.filter(r => r.y === year).sort((a, b) => b.s - a.s)
  const before = YEARS[YEARS.indexOf(year) - 1]
  const prev = DATA.filter(r => r.y === before)
  const count = (a, l) => a.filter(r => r.l === l).length
  const avg = a => f2(a.reduce((t, r) => t + r.s, 0) / a.length)
  const cards = [...['High', 'Moderate', 'Low'].map(l => [`${l} risk`, count(list, l), before && count(prev, l), l]), ['Average score', avg(list), before && avg(prev), 'Avg']]
  return <>
    <div className="head"><div><h1>{list[0].c} scores highest in this model</h1><p>Eight lenders in {year}, scored from 1 (safe) to 5 (risky)</p></div><Seg items={YEARS} value={year} onChange={setYear} label="Choose a year" /></div>
    <div className="kpis">{cards.map(([n, v, p, c]) => <div key={n} className={`glass kpi ${c}`}><span>{n}</span><b>{v}</b><small>{before ? `${before}: ${p}` : 'First year of data'}</small></div>)}</div>
    <div className="two">
      <section className="glass">
        <div className="top"><h2>Risk ranking</h2><Seg items={['Risk level', 'By measure']} value={mode} onChange={setMode} label="Colour the bars" /></div>
        {list.map(r => (
          <button className="rank" key={r.c} onClick={() => open(r.c)} {...tip(`${r.c}: ${facts(r)}`)}>
            <span>{r.c}</span>
            <span className="track">
              <span className="bar" style={{ width: `calc((100% - 46px) * ${r.s / 5})`, ...(mode === 'Risk level' && { background: LEVEL[r.l].fill, boxShadow: `inset 0 0 0 1.5px ${LEVEL[r.l].line}` }) }}>
                {mode !== 'Risk level' && r.p.map((p, i) => <i key={i} style={{ flex: p * WEIGHTS[i], background: FACTOR_FILL[i] }} />)}
              </span><b>{f2(r.s)}</b>
            </span>
          </button>
        ))}
        <div className="key">{mode === 'Risk level'
          ? [['Low', 'Low, up to 2'], ['Moderate', 'Moderate, up to 3'], ['High', 'High, above 3']].map(([l, t]) => <span key={l}><i style={{ background: LEVEL[l].fill, boxShadow: `inset 0 0 0 1.5px ${LEVEL[l].line}` }} />{t}</span>)
          : FACTORS.map((f, i) => <span key={f}><i style={{ background: FACTOR_FILL[i] }} />{f}</span>)}</div>
      </section>
      <section className="glass">
        <h2>The score tracked DHFL’s collapse but missed Sammaan’s downgrade</h2>
        <Lines tip={tip} ticks={['Mar 2018', 'Mar 2019', 'Mar 2020', 'Mar 2021']} label="DHFL rose from 2.75 to 5.00. Sammaan Capital scored 2.25, 1.75, 2.25 and 2.25."
          series={CRISIS.map((c, i) => ({ name: c, line: SERIES[i].line, points: of(c).map(r => ({ x: r.y, s: r.s, tip: facts(r) })) }))} />
        <div className="key"><span><i style={{ background: SERIES[0].line }} />DHFL (rated D by Mar 2020)</span><span><i style={{ background: SERIES[1].line }} />Sammaan Capital (cut to AA in Mar 2020)</span></div>
      </section>
    </div>
    <section className="glass">
      <h2>All scores</h2><p className="sub">Select a lender to open it</p>
      <div className="heats">{[[YEARS, LENDERS.filter(l => !CRISIS.includes(l))], [['Mar 2018', 'Mar 2019', 'Mar 2020', 'Mar 2021'], CRISIS]].map(([ys, ls]) => (
        <div key={ys[0]}><div className="scroll"><table className="heat"><thead><tr><th>Lender</th>{ys.map(t => <th key={t}>{t}</th>)}</tr></thead>
          <tbody>{ls.map(l => <tr key={l}><td><button className="link" onClick={() => open(l)}>{l}</button></td>{ys.map(t => { const r = DATA.find(d => d.c === l && d.y === t); return <td key={t}>{r ? <span className={`cell ${r.l}`} {...tip(`${l}, ${t}: ${facts(r)}`)}>{f2(r.s)}</span> : <span className="cell none">No data</span>}</td> })}</tr>)}</tbody></table></div>
          {ls === CRISIS && <div className="out"><h3>What stands out</h3><ul><li><b>Bajaj Finance</b> stays at 1.50 in all four years.</li><li><b>PNB Housing</b> improves from 2.55 to 1.45 as bad loans fall.</li><li><b>Cholamandalam</b> scores High mainly because of its debt, although it is rated AA+.</li></ul></div>}</div>
      ))}</div>
    </section>
  </>
}

function Compare({ picks, setPicks, tip }) {
  const toggle = l => setPicks(picks.includes(l) ? (picks.length > 1 ? picks.filter(p => p !== l) : picks) : picks.length < 3 ? [...picks, l] : picks)
  const ticks = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026].map(n => `Mar ${n}`)
  const used = picks.flatMap(l => of(l).map(r => r.y)), a = ticks.findIndex(t => used.includes(t)), b = ticks.findLastIndex(t => used.includes(t))
  return <>
    <div className="head"><div><h1>Compare lenders side by side</h1><p>Choose up to three. Remove one to add another.</p></div></div>
    <div className="chips">{LENDERS.map(l => { const i = picks.indexOf(l); return <button key={l} aria-pressed={i >= 0} disabled={i < 0 && picks.length === 3} style={i >= 0 ? { background: SERIES[i].fill, borderColor: SERIES[i].line } : undefined} onClick={() => toggle(l)}>{l}</button> })}</div>
    <div className="two">
      <section className="glass"><h2>Risk score over time</h2><p className="sub">Each lender’s own years of data</p>
        <Lines tip={tip} ticks={ticks.slice(a, b + 1)} label={`Risk scores of ${picks.join(', ')}`} series={picks.map((c, i) => ({ name: c, line: SERIES[i].line, points: of(c).map(r => ({ x: r.y, s: r.s, tip: facts(r) })) }))} />
        <div className="key">{picks.map((p, i) => <span key={p}><i style={{ background: SERIES[i].line }} />{p}</span>)}</div></section>
      <section className="glass"><h2>Where the points come from</h2><p className="sub">Latest year, 1 (safe) to 5 (risky)</p>
        {FACTORS.map((f, k) => <div className="group" key={f}><h3>{f}</h3>{picks.map((c, i) => { const r = latest(c); return <div className="gbar" key={c} {...tip(`${c}, ${r.y}: ${f} ${show(r, k)} gives ${r.p[k]} points`)}><span style={{ width: `${r.p[k] * 20}%`, background: SERIES[i].fill, boxShadow: `inset 0 0 0 1.5px ${SERIES[i].line}` }}>{r.p[k]}</span></div> })}</div>)}</section>
    </div>
    <section className="glass"><h2>Latest figures</h2><div className="scroll"><table><thead><tr><th>Lender</th><th>Year</th>{FACTORS.map(f => <th key={f}>{f}</th>)}<th>Score</th><th>Level</th></tr></thead>
      <tbody>{picks.map(c => { const r = latest(c); return <tr key={c}><td><b>{c}</b></td><td>{r.y}</td>{FACTORS.map((f, i) => <td key={f}>{show(r, i)}</td>)}<td><b>{f2(r.s)}</b></td><td><Pill l={r.l} /></td></tr> })}</tbody></table></div></section>
  </>
}

function Lender({ name, setName, tip, test }) {
  const all = of(name), [yr, setYr] = useState(null)
  const r = all.find(d => d.y === yr) || all.at(-1)
  const parts = r.p.map((p, i) => p * WEIGHTS[i]), top = Math.max(...parts)
  return <>
    <div className="head"><div><h1>{name}</h1><p>Biggest part of the score in {r.y}: {FACTORS.filter((_, i) => parts[i] === top).join(' and ')}</p></div><Pick id="lender" label="Lender" value={name} onChange={setName} /></div>
    <div className="two side">
      <section className="glass centre"><Gauge score={r.s} level={r.l} /><Pill l={r.l} /><Seg items={all.map(d => d.y)} value={r.y} onChange={setYr} label="Choose a year" /></section>
      <section className="glass"><h2>What makes up the score</h2><div className="scroll"><table><thead><tr><th>Measure</th><th>Actual</th><th>Points</th><th>Weight</th></tr></thead>
        <tbody>{FACTORS.map((f, i) => <tr key={f}><td><b>{f}</b></td><td>{show(r, i)}</td><td><Dots n={r.p[i]} /></td><td>{WEIGHTS[i]}%</td></tr>)}</tbody></table></div>
        <p className="calc">{r.p.map((p, i) => `${p} × ${WEIGHTS[i]}%`).join(' + ')} = <b>{f2(r.s)}</b></p>
        <button className="cta" onClick={() => test(name)}>Test changes in the Score lab</button></section>
    </div>
    <section className="glass"><h2>Risk score by year</h2><Columns tip={tip} label={`${name}: ${all.map(d => `${d.y} ${f2(d.s)}`).join(', ')}`} points={all.map(d => ({ x: d.y, s: d.s, l: d.l, tip: facts(d) }))} /></section>
  </>
}

const startOf = c => { const r = latest(c); return { npa: r.v[0], car: r.v[1], de: r.v[2], rate: r.p[3] } }
function Lab({ name, setName }) {
  const [v, setV] = useState(() => startOf(name))
  const base = latest(name), p = [npaPoints(v.npa), carPoints(v.car), dePoints(v.de), v.rate], s = scoreOf(p), diff = Math.round((s - base.s) * 100) / 100
  const start = c => { setName(c); setV(startOf(c)) }
  const slide = (k, label, min, max, unit, i) => (
    <div className="slide"><label htmlFor={k}>{label}<b>{f2(v[k])}{unit}</b></label>
      <input id={k} type="range" min={Math.min(min, Math.floor(startOf(name)[k]))} max={Math.max(max, Math.ceil(startOf(name)[k]))} step="0.01" value={v[k]} onChange={e => setV({ ...v, [k]: +e.target.value })} /><Dots n={p[i]} /></div>)
  return <>
    <div className="head"><div><h1>What if the numbers change?</h1><p>Move a slider and the score updates. This does not change the project data.</p></div><Pick id="base" label="Start from" value={name} onChange={start} /></div>
    <div className="two side">
      <section className="glass centre"><Gauge score={s} level={levelOf(s)} /><Pill l={levelOf(s)} />
        <p className="delta" aria-live="polite">{diff === 0 ? `Same as ${name} in ${base.y} (${f2(base.s)})` : `${diff > 0 ? 'Up' : 'Down'} ${f2(Math.abs(diff))} from ${name} in ${base.y} (${f2(base.s)})`}</p>
        <button className="cta" onClick={() => setV(startOf(name))}>Reset</button></section>
      <section className="glass">
        {slide('npa', 'Gross NPA (loans gone bad)', 0, 15, '%', 0)}{slide('car', 'CAR (capital cushion)', 5, 40, '%', 1)}{slide('de', 'D/E (debt against own money)', 0, 12, 'x', 2)}
        <div className="slide"><label htmlFor="rate">Credit rating group</label><select id="rate" value={v.rate} onChange={e => setV({ ...v, rate: +e.target.value })}>{RATINGS.map((r, i) => <option key={r} value={i + 1}>{r}</option>)}</select><Dots n={v.rate} /></div>
        <p className="calc">{p.map((x, i) => `${x} × ${WEIGHTS[i]}%`).join(' + ')} = <b>{f2(s)}</b></p></section>
    </div>
  </>
}

const RULES = [['1', 'Up to 1.5%', '25% or more', 'Below 3', 'AAA'], ['2', 'Above 1.5 to 3%', '21 to below 25%', '3 to below 4', 'AA group'], ['3', 'Above 3 to 5%', '18 to below 21%', '4 to below 6', 'A group'], ['4', 'Above 5 to 8%', '15 to below 18%', '6 to 8', 'BBB group'], ['5', 'Above 8%', 'Below 15%', 'Above 8, or negative', 'Below BBB−']]
const Method = () => <>
  <div className="head"><div><h1>How the score works</h1><p>Four measures get 1 to 5 points each. The points are weighted and added up.</p></div></div>
  <div className="kpis">{[['Gross NPA', 'Share of loans gone bad', 'High'], ['CAR', 'Capital cushion for losses', 'Avg'], ['D/E', 'Debt against own money', 'Moderate'], ['Credit rating', 'The rating agency’s view', 'Low']].map(([n, t, c], i) => <div key={n} className={`glass kpi ${c}`}><span>{n}</span><b>{WEIGHTS[i]}%</b><small>{t}</small></div>)}</div>
  <section className="glass"><h2>Points table</h2><div className="scroll"><table><thead><tr><th>Points</th>{FACTORS.map(f => <th key={f}>{f}</th>)}</tr></thead><tbody>{RULES.map(r => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{i ? c : <b>{c}</b>}</td>)}</tr>)}</tbody></table></div></section>
  <section className="glass"><h2>Limits of this project</h2><ul>
    <li>The point ranges and weights are chosen by judgement, not an official standard.</li>
    <li>Liquidity is not included, although it mattered in DHFL’s collapse.</li>
    <li>DHFL and Sammaan Capital use 2018 to 2021 data, so they are kept out of the current ranking.</li>
    <li>Data comes from Screener.in, annual reports, company results and rating agency reports. For learning only, not investment advice.</li>
    <li>This project is not affiliated with or endorsed by any company or rating agency named here. To report an error, open an issue on the project’s GitHub page.</li></ul></section>
</>

export default function App() {
  const [view, setView] = useState(viewNow), [year, setYear] = useState('Mar 2026'), [name, setName] = useState('Cholamandalam')
  const [picks, setPicks] = useState(['Bajaj Finance', 'Cholamandalam', 'DHFL']), [t, setT] = useState(null)
  useEffect(() => { const f = () => { setView(viewNow()); setT(null); scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  const go = v => { location.hash = v }
  const tip = text => ({ onPointerMove: e => setT({ text, x: e.clientX, y: e.clientY }), onPointerLeave: () => setT(null) })
  return <div className="app">
    <nav className="glass" aria-label="Main"><div className="brand">NBFC risk<br />scorecard</div>
      {VIEWS.map(([id, n, d]) => <a key={id} href={`#${id}`} aria-current={view === id ? 'page' : undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>{n}</a>)}
      <small>Student project by Darshita</small></nav>
    <main>
      {view === 'overview' && <Overview {...{ year, setYear, tip }} open={l => { setName(l); go('lender') }} />}
      {view === 'compare' && <Compare {...{ picks, setPicks, tip }} />}
      {view === 'lender' && <Lender key={name} {...{ name, setName, tip }} test={() => go('lab')} />}
      {view === 'lab' && <Lab {...{ name, setName }} />}
      {view === 'method' && <Method />}
      <footer className="note"><b>Disclaimer:</b> Student project, solely for educational purposes. The scores are the output of a simple model based on the author’s judgement. They are not official credit ratings, investment advice or a statement about any company’s actual financial health, and may contain errors.</footer>
    </main>
    {t && <div className="tip" style={{ left: Math.max(8, Math.min(t.x + 14, innerWidth - 270)), top: t.y > innerHeight - 130 ? t.y - 100 : t.y + 18 }}>{t.text}</div>}
  </div>
}
