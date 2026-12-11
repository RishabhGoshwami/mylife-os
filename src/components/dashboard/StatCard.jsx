
import {
  TrendingUp,
  TrendingDown,
} from 'lucide-react'

function StatCard({ title, value, subtitle, icon: Icon, color, trend }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#111114] p-5 transition duration-300 hover:-translate-y-1 hover:border-white/20">

      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-zinc-400">{title}</p>
          <h3 className="mt-3 text-3xl font-bold tracking-tight text-white">
            {value}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2">
        {trend === 'up' ? (
          <TrendingUp size={15} className="text-emerald-400" />
        ) : (
          <TrendingDown size={15} className="text-rose-400" />
        )}

        <span className={`text-xs font-medium ${
          trend === 'up' ? 'text-emerald-400' : 'text-rose-400'
        }`}>
          {subtitle}
        </span>
      </div>

    </div>
  )
}

export default StatCard
