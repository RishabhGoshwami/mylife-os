import { useEffect, useMemo, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import {
  TrendingUp,
  CheckCircle2,
  Clock,
  AlertCircle,
  Target,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react'

const STORAGE_KEY = 'mylife-os-schedules'

const getToday = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const getDateString = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const shiftDateString = (dateStr, deltaDays) => {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d + deltaDays)
  return getDateString(date)
}

function StatCard({ title, value, icon: Icon, color, subtitle }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm transition hover:border-indigo-500/30">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          {title}
        </p>
        <div className={`rounded-xl p-2.5 ${color}`}>
          <Icon size={18} />
        </div>
      </div>
      <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
        {value}
      </h2>
      {subtitle && (
        <p className="mt-1 text-xs text-[var(--text-secondary)]">{subtitle}</p>
      )}
    </div>
  )
}

function Analytics() {
  const [activities, setActivities] = useState([])
  const [selectedDate, setSelectedDate] = useState(getToday())

  useEffect(() => {
    const loadActivities = () => {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
        setActivities(saved)
      } catch {
        setActivities([])
      }
    }

    loadActivities()
    window.addEventListener('focus', loadActivities)
    window.addEventListener('storage', loadActivities)
    window.addEventListener('mylife-data-updated', loadActivities)

    return () => {
      window.removeEventListener('focus', loadActivities)
      window.removeEventListener('storage', loadActivities)
      window.removeEventListener('mylife-data-updated', loadActivities)
    }
  }, [])

  const dailyActivities = useMemo(
    () => activities.filter(item => item.date === selectedDate),
    [activities, selectedDate]
  )

  const completed = dailyActivities.filter(
    item => item.status === 'Completed'
  ).length

  const partial = dailyActivities.filter(
    item => item.status === 'Partial'
  ).length

  const missed = dailyActivities.filter(
    item => item.status === 'Missed'
  ).length

  const pending = dailyActivities.filter(
    item => item.status === 'Pending'
  ).length

  const total = dailyActivities.length

  const progress = total
    ? Math.round(((completed + partial * 0.5) / total) * 100)
    : 0

  const weeklyData = useMemo(() => {
    const selected = new Date(`${selectedDate}T12:00:00`)
    const day = selected.getDay()
    const mondayOffset = day === 0 ? -6 : 1 - day

    const monday = new Date(selected)
    monday.setDate(selected.getDate() + mondayOffset)

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday)
      date.setDate(monday.getDate() + index)

      const dateString = getDateString(date)
      const dayActivities = activities.filter(
        item => item.date === dateString
      )

      return {
        day: date.toLocaleDateString('en-IN', {
          weekday: 'short',
        }),
        completed: dayActivities.filter(
          item => item.status === 'Completed'
        ).length,
        pending: dayActivities.filter(
          item => item.status === 'Pending'
        ).length,
        partial: dayActivities.filter(
          item => item.status === 'Partial'
        ).length,
        missed: dayActivities.filter(
          item => item.status === 'Missed'
        ).length,
      }
    })
  }, [activities, selectedDate])

  const categoryData = useMemo(() => {
    const categories = {}

    dailyActivities.forEach(item => {
      if (!categories[item.category]) {
        categories[item.category] = {
          category: item.category,
          completed: 0,
          total: 0,
        }
      }

      categories[item.category].total += 1

      if (item.status === 'Completed') {
        categories[item.category].completed += 1
      }
    })

    return Object.values(categories)
  }, [dailyActivities])

  const tooltipStyle = {
    backgroundColor: 'var(--surface-elevated)',
    border: '1px solid var(--border)',
    borderRadius: '12px',
    color: 'var(--text-primary)',
    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.25)',
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-3 py-4 sm:px-6 sm:py-6">
      {/* Header & Date Control */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-500">
            <BarChart3 size={13} /> Measure your consistency and improve every day.
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Analytics
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Your productivity performance, based on your timetable.
          </p>
        </div>

        <div className="flex flex-col items-stretch gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3.5 sm:items-end">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="analytics-date"
              className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
            >
              Analysis Date
            </label>
            {selectedDate !== getToday() && (
              <button
                type="button"
                onClick={() => setSelectedDate(getToday())}
                className="text-xs font-semibold text-indigo-500 hover:underline"
              >
                Today
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedDate(shiftDateString(selectedDate, -1))}
              title="Previous day"
              aria-label="Previous day"
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--text-secondary)] transition hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]"
            >
              <ChevronLeft size={16} />
            </button>

            <input
              id="analytics-date"
              type="date"
              value={selectedDate}
              onChange={e => e.target.value && setSelectedDate(e.target.value)}
              className="rounded-xl border border-[var(--border)] bg-[var(--input-bg)] px-3 py-1.5 text-sm text-[var(--text-primary)] outline-none transition focus:border-indigo-500"
            />

            <button
              type="button"
              onClick={() => setSelectedDate(shiftDateString(selectedDate, 1))}
              title="Next day"
              aria-label="Next day"
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--text-secondary)] transition hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Daily Achievement"
          value={`${progress}%`}
          subtitle={`${completed} done · ${partial} partial of ${total}`}
          icon={Target}
          color="bg-indigo-500/10 text-indigo-500"
        />

        <StatCard
          title="Completed"
          value={completed}
          subtitle="Finished time blocks"
          icon={CheckCircle2}
          color="bg-emerald-500/10 text-emerald-500"
        />

        <StatCard
          title="Pending"
          value={pending}
          subtitle="Yet to be executed"
          icon={Clock}
          color="bg-amber-500/10 text-amber-500"
        />

        <StatCard
          title="Missed"
          value={missed}
          subtitle="Uncompleted slots"
          icon={AlertCircle}
          color="bg-rose-500/10 text-rose-500"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <div className="mb-6">
            <h2 className="font-semibold text-[var(--text-primary)]">
              Weekly Productivity
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Activity status across the selected week
            </p>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border)"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  stroke="var(--text-muted)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={{ stroke: 'var(--border)' }}
                />
                <YAxis
                  allowDecimals={false}
                  stroke="var(--text-muted)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: 'var(--text-primary)' }}
                  labelStyle={{
                    color: 'var(--text-secondary)',
                    fontWeight: 600,
                    marginBottom: '4px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Bar
                  dataKey="completed"
                  name="Completed"
                  stackId="a"
                  fill="#10b981"
                  radius={[0, 0, 0, 0]}
                />
                <Bar
                  dataKey="partial"
                  name="Partial"
                  stackId="a"
                  fill="#f59e0b"
                />
                <Bar
                  dataKey="missed"
                  name="Missed"
                  stackId="a"
                  fill="#f43f5e"
                />
                <Bar
                  dataKey="pending"
                  name="Pending"
                  stackId="a"
                  fill="#6366f1"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <div className="mb-6">
            <h2 className="font-semibold text-[var(--text-primary)]">
              Category Performance
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Completed activities by category
            </p>
          </div>

          {categoryData.length === 0 ? (
            <div className="flex h-[280px] items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-secondary)] px-4 text-center text-sm text-[var(--text-muted)]">
              No category data available for this date.
            </div>
          ) : (
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryData}
                  layout="vertical"
                  margin={{ left: 10, right: 15 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border)"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    stroke="var(--text-muted)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={{ stroke: 'var(--border)' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={82}
                    stroke="var(--text-secondary)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    itemStyle={{ color: 'var(--text-primary)' }}
                    labelStyle={{
                      color: 'var(--text-secondary)',
                      fontWeight: 600,
                      marginBottom: '4px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                  <Bar
                    dataKey="completed"
                    name="Completed"
                    fill="#10b981"
                    radius={[0, 6, 6, 0]}
                  />
                  <Bar
                    dataKey="total"
                    name="Total"
                    fill="#6366f1"
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Daily Status Breakdown */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-500">
            <TrendingUp size={18} />
          </div>
          <h2 className="font-semibold text-[var(--text-primary)]">
            Daily Status Summary
          </h2>
        </div>

        <div className="mt-5 space-y-4">
          {[
            { label: 'Completed', value: completed, color: 'bg-emerald-500' },
            { label: 'Partial', value: partial, color: 'bg-amber-500' },
            { label: 'Missed', value: missed, color: 'bg-rose-500' },
            { label: 'Pending', value: pending, color: 'bg-indigo-500' },
          ].map(item => (
            <div key={item.label}>
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium text-[var(--text-secondary)]">
                  {item.label}
                </span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {item.value} / {total}
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-[var(--surface-secondary)] ring-1 ring-[var(--border)]">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${item.color}`}
                  style={{
                    width: `${total ? (item.value / total) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Insight Card */}
      <div className="rounded-2xl border border-indigo-500/25 bg-gradient-to-r from-indigo-500/10 via-[var(--surface)] to-[var(--surface)] p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-indigo-500" />
          <h2 className="font-semibold text-[var(--text-primary)]">
            Your Productivity Insight
          </h2>
        </div>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          {total === 0
            ? 'Add activities in My Day to start tracking your productivity.'
            : progress === 100
              ? 'Excellent! You completed all your planned activities for this day.'
              : `${completed} out of ${total} activities completed. Keep working towards your daily target!`}
        </p>
      </div>
    </div>
  )
}

export default Analytics