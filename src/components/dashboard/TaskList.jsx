
import { useState } from 'react'
import { Check, Clock3, Circle } from 'lucide-react'
import { initialTasks } from '../../data/dashboardData'

function TaskList() {
  const [tasks, setTasks] = useState(initialTasks)

  const completedTasks = tasks.filter(task => task.completed).length
  const progress = Math.round((completedTasks / tasks.length) * 100)

  const toggleTask = (id) => {
    setTasks(currentTasks =>
      currentTasks.map(task =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    )
  }

  const categoryColors = {
    Fitness: 'text-emerald-400 bg-emerald-400/10',
    Work: 'text-blue-400 bg-blue-400/10',
    Study: 'text-violet-400 bg-violet-400/10',
    Career: 'text-amber-400 bg-amber-400/10',
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#111114] p-5">

      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-white">
            Today's Tasks
          </h3>
          <p className="mt-1 text-xs text-zinc-500">
            Keep moving towards your goals
          </p>
        </div>

        <span className="rounded-lg bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-400">
          {completedTasks}/{tasks.length} Done
        </span>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex justify-between text-xs">
          <span className="text-zinc-400">Daily progress</span>
          <span className="font-semibold text-white">{progress}%</span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-white/5">
          <div
            className="h-full rounded-full bg-indigo-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="mt-5 space-y-2">
        {tasks.map(task => (
          <div
            key={task.id}
            className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3 transition hover:bg-white/[0.05]"
          >
            <button
              onClick={() => toggleTask(task.id)}
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                task.completed
                  ? 'border-indigo-500 bg-indigo-500 text-white'
                  : 'border-zinc-600 text-transparent hover:border-indigo-400'
              }`}
              aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
            >
              {task.completed ? <Check size={13} /> : <Circle size={10} />}
            </button>

            <div className="min-w-0 flex-1">
              <p className={`truncate text-sm ${
                task.completed
                  ? 'text-zinc-500 line-through'
                  : 'text-zinc-200'
              }`}>
                {task.title}
              </p>

              <div className="mt-1 flex items-center gap-2">
                <span className={`rounded-md px-2 py-0.5 text-[10px] ${
                  categoryColors[task.category] || 'bg-zinc-800 text-zinc-400'
                }`}>
                  {task.category}
                </span>

                <span className="flex items-center gap-1 text-[10px] text-zinc-500">
                  <Clock3 size={11} />
                  {task.time}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  )
}

export default TaskList
