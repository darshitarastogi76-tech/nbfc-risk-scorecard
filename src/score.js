import rows from './data.json'

// Each row: c = company, y = year, s = score, l = risk level,
// v = [Gross NPA %, CAR %, D/E, rating], p = points for each measure
export const DATA = rows
export const LENDERS = [...new Set(rows.map(r => r.c))]
export const CRISIS = ['DHFL', 'Sammaan Capital']
export const YEARS = ['Mar 2023', 'Mar 2024', 'Mar 2025', 'Mar 2026']
export const WEIGHTS = [30, 25, 25, 20]
export const FACTORS = ['Gross NPA', 'CAR', 'D/E', 'Credit rating']
export const RATINGS = ['AAA', 'AA', 'A', 'BBB', 'Below BBB−']

export const npaPoints = n => (n <= 1.5 ? 1 : n <= 3 ? 2 : n <= 5 ? 3 : n <= 8 ? 4 : 5)
export const carPoints = c => (c >= 25 ? 1 : c >= 21 ? 2 : c >= 18 ? 3 : c >= 15 ? 4 : 5)
export const dePoints = d => (d < 0 ? 5 : d < 3 ? 1 : d < 4 ? 2 : d < 6 ? 3 : d <= 8 ? 4 : 5)
export const scoreOf = p => Math.round(p.reduce((t, x, i) => t + x * WEIGHTS[i], 0)) / 100
export const levelOf = s => (s <= 2 ? 'Low' : s <= 3 ? 'Moderate' : 'High')

export const of = c => rows.filter(r => r.c === c)
export const latest = c => of(c).at(-1)
export const f2 = n => n.toFixed(2)
export const show = (r, i) => (i < 2 ? `${f2(r.v[i])}%` : i === 2 ? `${f2(r.v[2])}x` : r.v[3])
