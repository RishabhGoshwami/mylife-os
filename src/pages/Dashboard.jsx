import { useEffect, useMemo, useState } from 'react'
import {
  CheckSquare,
  Clock3,
  Dumbbell,
  TrendingUp,
  Target,
  Flame,
  ArrowUpRight,
  Sparkles,
  Calendar,
  Pencil,
  Check,
  X,
} from 'lucide-react'

import StatCard from '../components/dashboard/StatCard'
import TaskList from '../components/dashboard/TaskList'
import TodaySchedule from '../components/dashboard/TodaySchedule'

const SCHEDULE_STORAGE_KEY = 'mylife-os-schedules'
const MISSION_STORAGE_KEY = 'mylife-os-daily-mission'

const getTodayISO = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const getTimeGreeting = () => {
  const hour = new Date().getHours()
  if (hour < 5) return 'Burning the midnight oil'
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  if (hour < 21) return 'Good evening'
  return 'Winding down for the night'
}

const getDurationHours = (start, end) => {
  if (!start || !end) return 0
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  const diffMins = eh * 60 + em - (sh * 60 + sm)
  return diffMins > 0 ? diffMins / 60 : 0
}

function Dashboard({ onNavigateToMyDay }) {
  const [schedules, setSchedules] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SCHEDULE_STORAGE_KEY)) || []
    } catch {
      return []
    }
  })

  const [mission, setMission] = useState(() => {
    try {
      return (
        localStorage.getItem(MISSION_STORAGE_KEY) ||
        'Stay consistent. Build the future you want.'
      )
    } catch {
      return 'Stay consistent. Build the future you want.'
    }
  })

  const [isEditingMission, setIsEditingMission] = useState(false)
  const [draftMission, setDraftMission] = useState(mission)

  useEffect(() => {
    const syncStorage = () => {
      try {
        setSchedules(JSON.parse(localStorage.getItem(SCHEDULE_STORAGE_KEY)) || [])
      } catch {
        setSchedules([])
      }
    }
    window.addEventListener('storage', syncStorage)
    window.addEventListener('mylife-data-updated', syncStorage)
    return () => {
      window.removeEventListener('storage', syncStorage)
      window.removeEventListener('mylife-data-updated', syncStorage)
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(MISSION_STORAGE_KEY, mission)
    } catch {
      // Ignore storage quota errors
    }
  }, [mission])

  const todayISO = getTodayISO()

  const formattedDate = useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    })
  }, [])

  const liveStats = useMemo(() => {
    const todayItems = schedules.filter((item) => item.date === todayISO)
    const totalBlocks = todayItems.length
    const completedBlocks = todayItems.filter((i) => i.status === 'Completed').length
    const partialBlocks = todayItems.filter((i) => i.status === 'Partial').length

    const studyHrs = todayItems
      .filter((i) => i.category === 'Study')
      .reduce((acc, item) => acc + getDurationHours(item.startTime, item.endTime), 0)

    const fitnessItems = todayItems.filter((i) => i.category === 'Fitness')
    const fitnessDone = fitnessItems.filter((i) => i.status === 'Completed').length
    const fitnessPercent = fitnessItems.length
      ? Math.round((fitnessDone / fitnessItems.length) * 100)
      : 0

    const productivityScore = totalBlocks
      ? Math.round(((completedBlocks + partialBlocks * 0.5) / totalBlocks) * 100)
      : 85

    return {
      totalBlocks,
      completedBlocks,
      studyHrs: studyHrs > 0 ? `${Number(studyHrs.toFixed(1))} hrs` : '2.5 hrs',
      isStudySample: studyHrs === 0,
      fitnessPercent: `${fitnessPercent}%`,
      fitnessSubtitle:
        fitnessItems.length === 0
          ? 'No workout scheduled today'
          : fitnessDone === fitnessItems.length
          ? 'Workout completed!'
          : `${fitnessDone}/${fitnessItems.length} sessions done`,
      productivityScore: `${productivityScore}%`,
      isProdSample: totalBlocks === 0,
    }
  }, [schedules, todayISO])

  const handleSaveMission = (e) => {
    e.preventDefault()
    if (draftMission.trim()) {
      setMission(draftMission.trim())
    }
    setIsEditingMission(false)
  }

  const handlePlanMyDay = () => {
    if (typeof onNavigateToMyDay === 'function') {
      onNavigateToMyDay()
    } else {
      window.location.hash = '#/my-day'
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7 px-3 py-4 sm:px-6 sm:py-6">
      {/* Welcome & Hero Header */}
      <section className="flex flex-col justify-between gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:flex-row sm:items-center sm:p-7">
        <div className="space-y-2">
          <div className="inline-flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-indigo-500">
              <Sparkles size={13} />
              {getTimeGreeting()} 👋
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-1 text-[var(--text-secondary)]">
              <Calendar size={12} />
              {formattedDate}
            </span>
          </div>

          <h1 className="pt-1 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl lg:text-4xl">
            Let&apos;s make today count.
          </h1>

          <p className="max-w-xl text-sm text-[var(--text-secondary)]">
            Small steps every day lead to big results. Track your blocks, stay focused, and build momentum.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <button
            onClick={handlePlanMyDay}
            className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition-all hover:bg-indigo-500 active:scale-[0.98] sm:w-auto"
          >
            <Sparkles size={17} className="transition-transform group-hover:rotate-12" />
            Plan My Day
            <ArrowUpRight
              size={16}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </button>
        </div>
      </section>

      {/* Statistics Overview */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Overview
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Real-time snapshot of your daily execution
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Today&apos;s performance
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Time Blocks Done"
            value={
              liveStats.totalBlocks > 0
                ? `${liveStats.completedBlocks}/${liveStats.totalBlocks}`
                : '0/5'
            }
            subtitle={
              liveStats.totalBlocks > 0
                ? 'Synced from My Day timetable'
                : 'Daily task progress'
            }
            icon={CheckSquare}
            color="bg-indigo-500/10 text-indigo-500"
            trend="up"
          />

          <StatCard
            title="Study Hours"
            value={liveStats.studyHrs}
            subtitle={
              liveStats.isStudySample
                ? 'Sample study data · Add Study blocks'
                : 'Logged from Study sessions'
            }
            icon={Clock3}
            color="bg-violet-500/10 text-violet-500"
            trend="up"
          />

          <StatCard
            title="Fitness"
            value={liveStats.fitnessPercent}
            subtitle={liveStats.fitnessSubtitle}
            icon={Dumbbell}
            color="bg-emerald-500/10 text-emerald-500"
            trend="up"
          />

          <StatCard
            title="Productivity"
            value={liveStats.productivityScore}
            subtitle={
              liveStats.isProdSample
                ? 'Sample productivity score'
                : 'Based on completed & partial blocks'
            }
            icon={TrendingUp}
            color="bg-amber-500/10 text-amber-500"
            trend="up"
          />
        </div>
      </section>

      {/* Main Dashboard Grid */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <TaskList />
        </div>

        <div className="xl:col-span-5">
          <TodaySchedule />
        </div>
      </section>

      {/* Daily Mission Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-indigo-500/25 bg-gradient-to-r from-indigo-500/10 via-[var(--surface)] to-[var(--surface)] p-5 shadow-sm sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-indigo-500/10 blur-2xl" />

        <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex flex-1 items-start gap-4">
            <div className="shrink-0 rounded-xl border border-indigo-500/20 bg-indigo-500/15 p-3 text-indigo-500">
              <Target size={24} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  Your Daily Mission
                </p>
                {!isEditingMission && (
                  <button
                    onClick={() => {
                      setDraftMission(mission)
                      setIsEditingMission(true)
                    }}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium text-indigo-500 transition hover:bg-[var(--hover-bg)]"
                    title="Edit daily mission"
                  >
                    <Pencil size={12} /> Edit
                  </button>
                )}
              </div>

              {isEditingMission ? (
                <form
                  onSubmit={handleSaveMission}
                  className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center"
                >
                  <input
                    type="text"
                    autoFocus
                    value={draftMission}
                    onChange={(e) => setDraftMission(e.target.value)}
                    placeholder="Write your main focus for today..."
                    className="w-full rounded-xl border border-indigo-500/40 bg-[var(--input-bg)] px-3.5 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-indigo-500"
                  />
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                      <Check size={14} /> Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingMission(false)}
                      className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-xs text-[var(--text-secondary)] hover:bg-[var(--hover-bg)]"
                    >
                      <X size={14} /> Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <p className="mt-1 text-base font-medium text-[var(--text-primary)]">
                  {mission}
                </p>
              )}

              <div className="mt-3 flex items-center gap-2 text-xs text-indigo-500">
                <Flame size={15} className="shrink-0 text-amber-500" />
                Every day is an opportunity to improve.
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[var(--border)] pt-4 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0 lg:text-right">
            <span className="text-xs text-[var(--text-muted)] lg:order-2">
              Your potential
            </span>
            <p className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] lg:order-1">
              100%
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Dashboard