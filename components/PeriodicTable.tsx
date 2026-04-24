'use client'

import ElementTile from './ElementTile'
import { getCategoryColor } from '@/lib/categoryColors'

type TileElement = {
  id: number
  symbol: string
  name: string
  atomicNumber: number
  category: string
  group: number | null
  period: number
  facts: { id: number }[]
  connectionsA: { id: number }[]
  connectionsB: { id: number }[]
  userData: { notes: string } | null
}

type Props = {
  elements: TileElement[]
  selectedId: number | null
  onSelect: (id: number) => void
}

// Maps atomicNumber to [col, row] in the 18-wide grid (1-indexed)
// Lanthanides (57-71) → row 8, cols 3-17
// Actinides  (89-103) → row 9, cols 3-17
function getGridPosition(el: TileElement): [number, number] {
  const n = el.atomicNumber
  if (n >= 57 && n <= 71) return [n - 57 + 3, 8]
  if (n >= 89 && n <= 103) return [n - 89 + 3, 9]
  if (el.group && el.period) return [el.group, el.period]
  return [1, 1]
}

const LEGEND_CATEGORIES = [
  'alkali-metal', 'alkaline-earth-metal', 'transition-metal', 'post-transition-metal',
  'metalloid', 'nonmetal', 'halogen', 'noble-gas', 'lanthanide', 'actinide',
]

export default function PeriodicTable({ elements, selectedId, onSelect }: Props) {
  return (
    <div className="w-full overflow-x-auto pb-4">
      {/* Legend */}
      <div className="flex flex-wrap gap-2 mb-4 px-1">
        {LEGEND_CATEGORIES.map(cat => {
          const color = getCategoryColor(cat)
          return (
            <span key={cat} className="flex items-center gap-1 text-[10px]" style={{ color: '#8b949e' }}>
              <span className="w-2 h-2 rounded-sm inline-block" style={{ backgroundColor: color.bg }} />
              {color.label}
            </span>
          )
        })}
      </div>

      {/* Grid */}
      <div
        className="grid gap-1"
        style={{
          gridTemplateColumns: 'repeat(18, minmax(44px, 1fr))',
          gridTemplateRows: 'repeat(9, auto)',
        }}
      >
        {elements.map(el => {
          const [col, row] = getGridPosition(el)
          return (
            <div
              key={el.id}
              style={{ gridColumn: col, gridRow: row }}
            >
              <ElementTile
                element={el}
                onClick={onSelect}
                isSelected={selectedId === el.id}
              />
            </div>
          )
        })}

        {/* Gap row between main table and lanthanide/actinide rows */}
        <div
          className="col-span-18 h-3"
          style={{ gridColumn: '1 / span 18', gridRow: 7 }}
        />

        {/* La/Ac placeholder labels */}
        <div
          style={{ gridColumn: 3, gridRow: 8 }}
          className="flex items-center justify-center text-[8px] text-[#484f58]"
        >
          La–Lu
        </div>
        <div
          style={{ gridColumn: 3, gridRow: 9 }}
          className="flex items-center justify-center text-[8px] text-[#484f58]"
        >
          Ac–Lr
        </div>
      </div>
    </div>
  )
}
