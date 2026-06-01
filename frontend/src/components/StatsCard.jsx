export default function StatsCard({ icon, label, value, trend, color = 'primary' }) {
  const colorMap = {
    primary: 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400',
    green: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
    amber: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',
    purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
    red: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
    blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
  }

  const trendColors = {
    up: 'text-green-500',
    down: 'text-red-500',
    neutral: 'text-slate-400',
  }

  return (
    <div className="group relative bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-0.5 border border-slate-100 dark:border-slate-700 overflow-hidden">
      {/* Subtle accent gradient */}
      <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-5 -translate-y-8 translate-x-8 bg-gradient-to-br from-primary-400 to-accent-500 group-hover:opacity-10 transition-opacity" />

      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
            {label}
          </p>
          <p className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {value ?? 0}
          </p>
          {trend && (
            <p className={`text-xs mt-1 font-medium ${trendColors[trend.direction ?? 'neutral']}`}>
              {trend.label}
            </p>
          )}
        </div>
        {icon && (
          <div className={`p-3 rounded-xl shrink-0 ${colorMap[color] ?? colorMap.primary}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}
