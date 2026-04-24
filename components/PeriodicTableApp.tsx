'use client'

import { useState } from 'react'
import PeriodicTable from './PeriodicTable'
import ElementDrawer from './ElementDrawer'
import { Atom } from 'lucide-react'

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
}

export default function PeriodicTableApp({ elements }: Props) {
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const allElements = elements.map(e => ({
    id: e.id,
    symbol: e.symbol,
    name: e.name,
    atomicNumber: e.atomicNumber,
  }))

  const exploredCount = elements.filter(
    e => e.facts.length > 0 || e.userData?.notes?.trim()
  ).length

  return (
    <div className="min-h-screen" style={{ background: '#0d1117' }}>
      {/* Nav */}
      <header
        className="px-6 py-3 flex items-center justify-between"
        style={{ borderBottom: '1px solid #21262d' }}
      >
        <div className="flex items-center gap-2">
          <Atom size={18} style={{ color: '#60a5fa' }} />
          <span className="font-semibold text-sm" style={{ color: '#e6edf3' }}>
            Chemistry Side Quest
          </span>
        </div>
        <div className="text-xs" style={{ color: '#484f58' }}>
          {exploredCount} / 118 elements explored
        </div>
      </header>

      {/* Main */}
      <main
        className="p-4 transition-all duration-200"
        style={{ paddingRight: selectedId ? 'min(436px, 100vw)' : undefined }}
      >
        <PeriodicTable
          elements={elements}
          selectedId={selectedId}
          onSelect={id => setSelectedId(prev => prev === id ? null : id)}
        />
      </main>

      {/* Drawer */}
      <ElementDrawer
        elementId={selectedId}
        allElements={allElements}
        onClose={() => setSelectedId(null)}
        onNavigate={id => setSelectedId(id)}
      />
    </div>
  )
}
