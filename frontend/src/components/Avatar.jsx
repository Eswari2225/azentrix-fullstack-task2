// Consistent color palette for avatar backgrounds
const COLORS = [
  'bg-sky-500',
  'bg-violet-500',
  'bg-emerald-500',
  'bg-pink-500',
  'bg-amber-500',
  'bg-indigo-500',
  'bg-teal-500',
  'bg-rose-500',
  'bg-cyan-500',
  'bg-fuchsia-500',
]

function hashName(name = '') {
  let h = 0
  for (let i = 0; i < name.length; i++) {
    h = (h * 31 + name.charCodeAt(i)) >>> 0
  }
  return COLORS[h % COLORS.length]
}

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0][0]?.toUpperCase() ?? '?'
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

const SIZE_MAP = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-xl',
  xl: 'w-20 h-20 text-3xl',
}

export default function Avatar({ name = '', size = 'md', className = '' }) {
  const initials = getInitials(name)
  const colorClass = hashName(name)
  const sizeClass = SIZE_MAP[size] ?? SIZE_MAP.md

  return (
    <div
      title={name}
      className={`relative inline-flex items-center justify-center rounded-full font-semibold text-white select-none shrink-0 cursor-default ${colorClass} ${sizeClass} ${className}`}
      aria-label={name}
    >
      {initials}
      {/* Tooltip */}
      <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap rounded-md bg-slate-800 dark:bg-slate-700 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 shadow-lg z-50 hidden group-hover:block">
        {name}
      </span>
    </div>
  )
}
