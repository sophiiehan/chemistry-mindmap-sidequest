'use client'

import { getCategoryColor } from '@/lib/categoryColors'

type TileElement = {
  id: number
  symbol: string
  name: string
  atomicNumber: number
  category: string
  facts: { id: number }[]
  connectionsA: { id: number }[]
  connectionsB: { id: number }[]
  userData: { notes: string } | null
}

type Props = {
  element: TileElement
  onClick: (id: number) => void
  isSelected: boolean
}

export default function ElementTile({ element, onClick, isSelected }: Props) {
  const color = getCategoryColor(element.category)
  const hasFacts = element.facts.length > 0
  const hasConnections = element.connectionsA.length + element.connectionsB.length > 0
  const hasNotes = !!element.userData?.notes?.trim()
  const isExplored = hasFacts || hasNotes

  return (
    <button
      onClick={() => onClick(element.id)}
      title={element.name}
      style={{
        backgroundColor: isExplored || isSelected
          ? `${color.bg}22`
          : '#161b2299',
        borderColor: isSelected
          ? color.bg
          : isExplored
          ? `${color.bg}66`
          : '#30363d',
        boxShadow: isSelected
          ? `0 0 0 2px ${color.bg}, 0 0 16px ${color.glow}`
          : isExplored
          ? `0 0 8px ${color.glow}`
          : 'none',
      }}
      className="
        relative flex flex-col items-center justify-center
        w-full aspect-square rounded-lg border
        transition-all duration-150 cursor-pointer
        hover:scale-110 hover:z-10
        group
      "
    >
      <span
        className="text-[9px] leading-none absolute top-1 left-1.5 opacity-60"
        style={{ color: isExplored ? color.bg : '#8b949e' }}
      >
        {element.atomicNumber}
      </span>

      <span
        className="text-lg font-bold leading-none"
        style={{ color: isExplored || isSelected ? color.bg : '#8b949e' }}
      >
        {element.symbol}
      </span>

      <span
        className="text-[7px] leading-none mt-0.5 truncate max-w-full px-0.5 opacity-70"
        style={{ color: isExplored || isSelected ? color.text : '#8b949e' }}
      >
        {element.name}
      </span>

      {hasConnections && (
        <span
          className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: color.bg }}
        />
      )}
    </button>
  )
}
