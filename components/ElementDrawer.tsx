'use client'

import { useState, useTransition, useEffect, useCallback } from 'react'
import { X, Plus, Trash2, Link, FlaskConical } from 'lucide-react'
import { getCategoryColor } from '@/lib/categoryColors'
import {
  getElement,
  addFact,
  deleteFact,
  updateNotes,
  addConnection,
  deleteConnection,
} from '@/lib/actions'

type ElementDetail = Awaited<ReturnType<typeof getElement>>

type AllElement = { id: number; symbol: string; name: string; atomicNumber: number }

type Props = {
  elementId: number | null
  allElements: AllElement[]
  onClose: () => void
  onNavigate: (id: number) => void
}

export default function ElementDrawer({ elementId, allElements, onClose, onNavigate }: Props) {
  const [el, setEl] = useState<ElementDetail>(null)
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState<'facts' | 'notes' | 'connections'>('facts')
  const [isPending, startTransition] = useTransition()

  // Fact form
  const [newFact, setNewFact] = useState('')
  const [newFactSource, setNewFactSource] = useState('')

  // Notes
  const [notes, setNotes] = useState('')
  const [notesDirty, setNotesDirty] = useState(false)

  // Connection form
  const [connSearch, setConnSearch] = useState('')
  const [connLabel, setConnLabel] = useState('')
  const [connTarget, setConnTarget] = useState<AllElement | null>(null)

  const load = useCallback(async (id: number) => {
    setLoading(true)
    const data = await getElement(id)
    setEl(data)
    setNotes(data?.userData?.notes ?? '')
    setNotesDirty(false)
    setLoading(false)
  }, [])

  useEffect(() => {
    if (elementId) load(elementId)
  }, [elementId, load])

  if (!elementId) return null

  const color = el ? getCategoryColor(el.category) : { bg: '#60a5fa', text: '#fff', glow: '#60a5fa55', label: '' }
  const uses: string[] = el ? JSON.parse(el.commonUses) : []

  const allConnectedIds = el
    ? new Set([
        ...el.connectionsA.map(c => c.elementBId),
        ...el.connectionsB.map(c => c.elementAId),
      ])
    : new Set<number>()

  const filteredSearch = connSearch.length >= 1
    ? allElements.filter(
        e =>
          e.id !== elementId &&
          !allConnectedIds.has(e.id) &&
          (e.name.toLowerCase().includes(connSearch.toLowerCase()) ||
           e.symbol.toLowerCase().includes(connSearch.toLowerCase()))
      ).slice(0, 8)
    : []

  function handleAddFact() {
    if (!newFact.trim() || !elementId) return
    startTransition(async () => {
      await addFact(elementId, newFact.trim(), newFactSource.trim())
      setNewFact('')
      setNewFactSource('')
      await load(elementId)
    })
  }

  function handleDeleteFact(factId: number) {
    if (!elementId) return
    startTransition(async () => {
      await deleteFact(factId)
      await load(elementId)
    })
  }

  function handleSaveNotes() {
    if (!elementId) return
    startTransition(async () => {
      await updateNotes(elementId, notes)
      setNotesDirty(false)
      await load(elementId)
    })
  }

  function handleAddConnection() {
    if (!connTarget || !connLabel.trim() || !elementId) return
    startTransition(async () => {
      await addConnection(elementId, connTarget.id, connLabel.trim())
      setConnTarget(null)
      setConnSearch('')
      setConnLabel('')
      await load(elementId)
    })
  }

  function handleDeleteConnection(connId: number) {
    if (!elementId) return
    startTransition(async () => {
      await deleteConnection(connId)
      await load(elementId)
    })
  }

  const connections = el
    ? [
        ...el.connectionsA.map(c => ({ id: c.id, element: c.elementB, label: c.label })),
        ...el.connectionsB.map(c => ({ id: c.id, element: c.elementA, label: c.label })),
      ]
    : []

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-30"
        onClick={onClose}
      />

      {/* Drawer */}
      <aside
        className="fixed right-0 top-0 bottom-0 z-40 flex flex-col"
        style={{
          width: 'min(420px, 100vw)',
          background: '#161b22',
          borderLeft: `1px solid #30363d`,
          boxShadow: '-8px 0 32px rgba(0,0,0,0.6)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between p-5 shrink-0"
          style={{ borderBottom: '1px solid #30363d' }}
        >
          {loading || !el ? (
            <div className="w-full flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg animate-pulse" style={{ background: '#21262d' }} />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 rounded animate-pulse" style={{ background: '#21262d' }} />
                <div className="h-3 w-20 rounded animate-pulse" style={{ background: '#21262d' }} />
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 min-w-0">
              <div
                className="w-14 h-14 rounded-xl flex flex-col items-center justify-center shrink-0"
                style={{ background: `${color.bg}22`, border: `1px solid ${color.bg}44` }}
              >
                <span className="text-[10px] leading-none" style={{ color: color.bg }}>
                  {el.atomicNumber}
                </span>
                <span className="text-2xl font-bold leading-tight" style={{ color: color.bg }}>
                  {el.symbol}
                </span>
              </div>
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-white leading-tight">{el.name}</h2>
                <p className="text-xs mt-0.5" style={{ color: color.bg }}>{color.label}</p>
                <p className="text-xs mt-1" style={{ color: '#8b949e' }}>
                  {el.atomicMass} u · {el.electronConfig}
                </p>
              </div>
            </div>
          )}
          <button
            onClick={onClose}
            className="ml-2 p-1.5 rounded-md shrink-0 transition-colors"
            style={{ color: '#8b949e' }}
            onMouseEnter={e => (e.currentTarget.style.color = '#e6edf3')}
            onMouseLeave={e => (e.currentTarget.style.color = '#8b949e')}
          >
            <X size={16} />
          </button>
        </div>

        {/* Reference block */}
        {el && (
          <div
            className="px-5 py-3 text-xs grid grid-cols-2 gap-x-4 gap-y-1 shrink-0"
            style={{ borderBottom: '1px solid #30363d', color: '#8b949e' }}
          >
            {el.meltingPoint && <div><span className="text-[#484f58]">Melting pt: </span>{el.meltingPoint}</div>}
            {el.boilingPoint && <div><span className="text-[#484f58]">Boiling pt: </span>{el.boilingPoint}</div>}
            {el.density && <div><span className="text-[#484f58]">Density: </span>{el.density}</div>}
            {el.discoveredBy && (
              <div className="col-span-2 truncate">
                <span className="text-[#484f58]">Discovered by: </span>{el.discoveredBy}
                {el.discoveryYear && ` (${el.discoveryYear})`}
              </div>
            )}
            {uses.length > 0 && (
              <div className="col-span-2">
                <span className="text-[#484f58]">Uses: </span>{uses.join(', ')}
              </div>
            )}
          </div>
        )}

        {/* Tabs */}
        <div className="flex shrink-0" style={{ borderBottom: '1px solid #30363d' }}>
          {(['facts', 'notes', 'connections'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="flex-1 py-2.5 text-xs font-medium capitalize transition-colors"
              style={{
                color: tab === t ? color.bg : '#8b949e',
                borderBottom: tab === t ? `2px solid ${color.bg}` : '2px solid transparent',
              }}
            >
              {t}
              {t === 'facts' && el && el.facts.length > 0 && (
                <span className="ml-1 text-[10px]" style={{ color: '#484f58' }}>({el.facts.length})</span>
              )}
              {t === 'connections' && connections.length > 0 && (
                <span className="ml-1 text-[10px]" style={{ color: '#484f58' }}>({connections.length})</span>
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto">
          {/* ── FACTS ── */}
          {tab === 'facts' && (
            <div className="p-4 space-y-3">
              {/* Seed fact */}
              {el && (
                <div
                  className="rounded-lg p-3 text-xs leading-relaxed"
                  style={{ background: `${color.bg}11`, border: `1px solid ${color.bg}33`, color: '#8b949e' }}
                >
                  <div className="flex items-center gap-1 mb-1.5 text-[10px]" style={{ color: color.bg }}>
                    <FlaskConical size={10} /> Starter fact
                  </div>
                  {el.funFactSeed}
                </div>
              )}

              {/* User facts */}
              {el?.facts.map(fact => (
                <div
                  key={fact.id}
                  className="rounded-lg p-3 text-xs leading-relaxed group relative"
                  style={{ background: '#21262d', border: '1px solid #30363d', color: '#c9d1d9' }}
                >
                  <p className="pr-6">{fact.body}</p>
                  {fact.source && (
                    <p className="mt-1.5 text-[10px]" style={{ color: '#484f58' }}>
                      Source: {fact.source}
                    </p>
                  )}
                  <button
                    onClick={() => handleDeleteFact(fact.id)}
                    disabled={isPending}
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded"
                    style={{ color: '#f87171' }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}

              {/* Add fact form */}
              <div className="space-y-2 pt-1">
                <textarea
                  value={newFact}
                  onChange={e => setNewFact(e.target.value)}
                  placeholder="Add a fun fact…"
                  rows={3}
                  className="w-full text-xs rounded-lg px-3 py-2 resize-none outline-none transition-colors"
                  style={{
                    background: '#21262d',
                    border: '1px solid #30363d',
                    color: '#e6edf3',
                  }}
                  onFocus={e => (e.currentTarget.style.borderColor = color.bg)}
                  onBlur={e => (e.currentTarget.style.borderColor = '#30363d')}
                />
                <input
                  value={newFactSource}
                  onChange={e => setNewFactSource(e.target.value)}
                  placeholder="Source (optional)"
                  className="w-full text-xs rounded-lg px-3 py-2 outline-none"
                  style={{
                    background: '#21262d',
                    border: '1px solid #30363d',
                    color: '#e6edf3',
                  }}
                  onFocus={e => (e.currentTarget.style.borderColor = color.bg)}
                  onBlur={e => (e.currentTarget.style.borderColor = '#30363d')}
                />
                <button
                  onClick={handleAddFact}
                  disabled={!newFact.trim() || isPending}
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium disabled:opacity-40 transition-opacity"
                  style={{ background: `${color.bg}22`, color: color.bg, border: `1px solid ${color.bg}44` }}
                >
                  <Plus size={12} /> Add fact
                </button>
              </div>
            </div>
          )}

          {/* ── NOTES ── */}
          {tab === 'notes' && (
            <div className="p-4 space-y-3">
              <textarea
                value={notes}
                onChange={e => { setNotes(e.target.value); setNotesDirty(true) }}
                placeholder="Your personal scratchpad for this element — questions, observations, things to look up…"
                rows={14}
                className="w-full text-xs rounded-lg px-3 py-3 resize-none outline-none leading-relaxed"
                style={{
                  background: '#21262d',
                  border: '1px solid #30363d',
                  color: '#e6edf3',
                }}
                onFocus={e => (e.currentTarget.style.borderColor = color.bg)}
                onBlur={e => (e.currentTarget.style.borderColor = '#30363d')}
              />
              {notesDirty && (
                <button
                  onClick={handleSaveNotes}
                  disabled={isPending}
                  className="text-xs px-3 py-1.5 rounded-lg font-medium disabled:opacity-40"
                  style={{ background: `${color.bg}22`, color: color.bg, border: `1px solid ${color.bg}44` }}
                >
                  Save notes
                </button>
              )}
            </div>
          )}

          {/* ── CONNECTIONS ── */}
          {tab === 'connections' && (
            <div className="p-4 space-y-4">
              {connections.length === 0 && (
                <p className="text-xs" style={{ color: '#484f58' }}>No connections yet. Link this element to others below.</p>
              )}
              {connections.map(conn => (
                <div
                  key={conn.id}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 group"
                  style={{ background: '#21262d', border: '1px solid #30363d' }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <button
                      onClick={() => onNavigate(conn.element.id)}
                      className="font-mono text-sm font-bold shrink-0 transition-colors"
                      style={{ color: color.bg }}
                      onMouseEnter={e => (e.currentTarget.style.textDecoration = 'underline')}
                      onMouseLeave={e => (e.currentTarget.style.textDecoration = 'none')}
                    >
                      {conn.element.symbol}
                    </button>
                    <div className="min-w-0">
                      <p className="text-xs text-white truncate">{conn.element.name}</p>
                      <p className="text-[10px] truncate" style={{ color: '#8b949e' }}>{conn.label}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteConnection(conn.id)}
                    disabled={isPending}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1 shrink-0"
                    style={{ color: '#f87171' }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}

              {/* Add connection */}
              <div
                className="space-y-2 pt-2"
                style={{ borderTop: '1px solid #30363d' }}
              >
                <p className="text-[10px] uppercase tracking-wider" style={{ color: '#484f58' }}>Add connection</p>
                <div className="relative">
                  <input
                    value={connTarget ? `${connTarget.symbol} – ${connTarget.name}` : connSearch}
                    onChange={e => { setConnSearch(e.target.value); setConnTarget(null) }}
                    placeholder="Search element…"
                    className="w-full text-xs rounded-lg px-3 py-2 outline-none"
                    style={{
                      background: '#21262d',
                      border: '1px solid #30363d',
                      color: '#e6edf3',
                    }}
                    onFocus={e => (e.currentTarget.style.borderColor = color.bg)}
                    onBlur={e => (e.currentTarget.style.borderColor = '#30363d')}
                  />
                  {filteredSearch.length > 0 && !connTarget && (
                    <div
                      className="absolute left-0 right-0 top-full mt-1 rounded-lg overflow-hidden z-10"
                      style={{ background: '#21262d', border: '1px solid #30363d' }}
                    >
                      {filteredSearch.map(e => (
                        <button
                          key={e.id}
                          onClick={() => { setConnTarget(e); setConnSearch('') }}
                          className="w-full text-left px-3 py-2 text-xs flex items-center gap-2 transition-colors"
                          style={{ color: '#c9d1d9' }}
                          onMouseEnter={ev => (ev.currentTarget.style.background = '#30363d')}
                          onMouseLeave={ev => (ev.currentTarget.style.background = 'transparent')}
                        >
                          <span className="font-mono font-bold w-6 shrink-0" style={{ color: color.bg }}>{e.symbol}</span>
                          {e.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <input
                  value={connLabel}
                  onChange={e => setConnLabel(e.target.value)}
                  placeholder="Relationship (e.g. same group, reacts with…)"
                  className="w-full text-xs rounded-lg px-3 py-2 outline-none"
                  style={{
                    background: '#21262d',
                    border: '1px solid #30363d',
                    color: '#e6edf3',
                  }}
                  onFocus={e => (e.currentTarget.style.borderColor = color.bg)}
                  onBlur={e => (e.currentTarget.style.borderColor = '#30363d')}
                />
                <button
                  onClick={handleAddConnection}
                  disabled={!connTarget || !connLabel.trim() || isPending}
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium disabled:opacity-40"
                  style={{ background: `${color.bg}22`, color: color.bg, border: `1px solid ${color.bg}44` }}
                >
                  <Link size={12} /> Connect
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  )
}
