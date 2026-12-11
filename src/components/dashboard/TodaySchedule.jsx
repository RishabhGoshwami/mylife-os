
import {
  Clock3,
  Dumbbell,
  BriefcaseBusiness,
  Utensils,
  BookOpen,
  Code2,
  Circle,
  CheckCircle2,
} from 'lucide-react'

import { scheduleItems } from '../../data/dashboardData'

const iconMap = {
  Fitness: Dumbbell,
  Work: BriefcaseBusiness,
  Personal: Utensils,
  Study: BookOpen,
  Career: Code2,
}

const categoryColors = {
  Fitness: 'text-emerald-400 bg-emerald-400/10',
  Work: 'text-blue-400 bg-blue-400/10',
  Personal: 'text-amber-400 bg-amber-400/10',
  Study: 'text-violet-400 bg-violet-400/10',
  Career: 'text-cyan-400 bg-cyan-400/10',
}

function TodaySchedule() {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#111114] p-5">

      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-white">
            Today's Schedule
          </h3>
          <p className="mt-1 text-xs text-zinc-500">
            Your daily timeline
          </p>
        </div>

        <div className="rounded-lg bg-white/5 p-2 text-zinc-400">
          <Clock3 size={18} />
        </div>
      </div>

      <div className="mt-6 space-y-5">
        {scheduleItems.map((item, index) => {
          const Icon = iconMap[item.category] || Circle

          return (
            <div key={`${item.time}-${index}`} className="flex gap-4">

              <div className="w-[76px] shrink-0 pt-1">
                <p className="text-xs font-medium text-zinc-400">
                  {item.time}
                </p>
              </div>

              <div className="relative flex flex-1 gap-3">
                {index !== scheduleItems.length - 1 && (
                  <div className="absolute -bottom-6 left-[15px] top-9 w-px bg-white/10" />
                )}

                <div className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  categoryColors[item.category] || 'bg-white/5 text-zinc-400'
                }`}>
                  <Icon size={16} />
                </div>

                <div className="min-w-0 flex-1 rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2">
                  <p className="text-sm font-medium text-zinc-200">
                    {item.title}
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-500">
                    {item.category}
                  </p>
                </div>
              </div>

            </div>
          )
        })}
      </div>

    </div>
  )
}

export default TodaySchedule
