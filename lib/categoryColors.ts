export const CATEGORY_COLORS: Record<string, { bg: string; text: string; glow: string; label: string }> = {
  'alkali-metal':          { bg: '#f87171', text: '#fff1f1', glow: '#f8717155', label: 'Alkali Metal' },
  'alkaline-earth-metal':  { bg: '#fb923c', text: '#fff7ed', glow: '#fb923c55', label: 'Alkaline Earth Metal' },
  'transition-metal':      { bg: '#60a5fa', text: '#eff6ff', glow: '#60a5fa55', label: 'Transition Metal' },
  'post-transition-metal': { bg: '#4ade80', text: '#f0fdf4', glow: '#4ade8055', label: 'Post-Transition Metal' },
  'metalloid':             { bg: '#a78bfa', text: '#faf5ff', glow: '#a78bfa55', label: 'Metalloid' },
  'nonmetal':              { bg: '#2dd4bf', text: '#f0fdfa', glow: '#2dd4bf55', label: 'Nonmetal' },
  'halogen':               { bg: '#34d399', text: '#f0fdf4', glow: '#34d39955', label: 'Halogen' },
  'noble-gas':             { bg: '#c084fc', text: '#faf5ff', glow: '#c084fc55', label: 'Noble Gas' },
  'lanthanide':            { bg: '#fbbf24', text: '#fffbeb', glow: '#fbbf2455', label: 'Lanthanide' },
  'actinide':              { bg: '#f472b6', text: '#fdf2f8', glow: '#f472b655', label: 'Actinide' },
}

export function getCategoryColor(category: string) {
  return CATEGORY_COLORS[category] ?? { bg: '#94a3b8', text: '#f8fafc', glow: '#94a3b855', label: 'Unknown' }
}
