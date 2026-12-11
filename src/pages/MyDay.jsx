import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Trash2,
  Pencil,
  Clock,
  CalendarDays,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Flame,
  Filter,
} from 'lucide-react'

const STORAGE_KEY = 'mylife-os-schedules'

const getToday = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const shiftDate = (dateStr, days) => {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d + days)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const formatReadableDate = (dateStr) => {
  const today = getToday()
  if (dateStr === today) return 'Today'
  if (dateStr === shiftDate(today, -1)) return 'Yesterday'
  if (dateStr === shiftDate(today, 1)) return 'Tomorrow'

  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

const getDurationLabel = (start, end) => {
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  const diff = eh * 60 + em - (sh * 60 + sm)
  if (diff <= 0) return ''
  const hrs = Math.floor(diff / 60)
  const mins = diff % 60
  if (hrs > 0 && mins > 0) return `${hrs}h ${mins}m`
  if (hrs > 0) return `${hrs}h`
  return `${mins}m`
}

const isHappeningNow = (dateStr, start, end) => {
  if (dateStr !== getToday()) return false
  const now = new Date()
  const currentMins = now.getHours() * 60 + now.getMinutes()
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  return currentMins >= sh * 60 + sm && currentMins <= eh * 60 + em
}

const emptyForm = {
  title: '',
  date: getToday(),
  startTime: '07:00',
  endTime: '08:00',
  category: 'Study',
}

const statusConfig = {
  Pending: {
    badge: 'bg-zinc-500/15 text-[var(--text-secondary)] border-[var(--border)]',
    dot: 'bg-zinc-400',
  },
  Completed: {
    badge: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30',
    dot: 'bg-emerald-500',
  },
  Partial: {
    badge: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
    dot: 'bg-amber-500',
  },
  Missed: {
    badge: 'bg-rose-500/15 text-rose-500 border-rose-500/30',
    dot: 'bg-rose-500',
  },
}

const categoryColors = {
  Study: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20',
  Work: 'text-sky-500 bg-sky-500/10 border-sky-500/20',
  Fitness: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
  Personal: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
  Career: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
  Other: 'text-[var(--text-secondary)] bg-[var(--surface-secondary)] border-[var(--border)]',
}

function MyDay() {
  const [activities, setActivities] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
    } catch {
      return []
    }
  })

  const [selectedDate, setSelectedDate] = useState(getToday())
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(activities))
    window.dispatchEvent(new Event('mylife-data-updated'))
  }, [activities])

  const triggerToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const todaysActivities = useMemo(() => {
    return activities
      .filter((item) => item.date === selectedDate)
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
  }, [activities, selectedDate])

  const filteredActivities = useMemo(() => {
    if (selectedCategory === 'All') return todaysActivities
    return todaysActivities.filter((item) => item.category === selectedCategory)
  }, [todaysActivities, selectedCategory])

  const stats = useMemo(() => {
    const total = todaysActivities.length
    const completed = todaysActivities.filter((i) => i.status === 'Completed').length
    const partial = todaysActivities.filter((i) => i.status === 'Partial').length
    const progress = total ? Math.round(((completed + partial * 0.5) / total) * 100) : 0
    return { total, completed, partial, progress }
  }, [todaysActivities])

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const openNewForm = () => {
    setEditingId(null)
    setForm({ ...emptyForm, date: selectedDate })
    setShowForm(true)
  }

  const saveActivity = (event) => {
    event.preventDefault()

    if (!form.title.trim()) {
      triggerToast('Please enter an activity name.', 'error')
      return
    }

    if (form.endTime <= form.startTime) {
      triggerToast('End time must be later than start time.', 'error')
      return
    }

    if (editingId !== null) {
      setActivities((current) =>
        current.map((item) =>
          item.id === editingId
            ? { ...item, ...form, title: form.title.trim() }
            : item
        )
      )
      triggerToast('Activity updated successfully')
    } else {
      setActivities((current) => [
        ...current,
        {
          ...form,
          title: form.title.trim(),
          id: crypto.randomUUID(),
          status: 'Pending',
        },
      ])
      triggerToast('Activity added to your schedule')
    }

    setSelectedDate(form.date)
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
  }

  const editActivity = (activity) => {
    setForm({
      title: activity.title,
      date: activity.date,
      startTime: activity.startTime,
      endTime: activity.endTime,
      category: activity.category,
    })
    setEditingId(activity.id)
    setShowForm(true)
  }

  const updateStatus = (id, status) => {
    setActivities((current) =>
      current.map((item) => (item.id === id ? { ...item, status } : item))
    )
    if (status === 'Completed') {
      triggerToast('Great job! Task marked as completed 🎉')
    }
  }

  const deleteActivity = (id) => {
    setActivities((current) => current.filter((item) => item.id !== id))
    setConfirmDeleteId(null)
    triggerToast('Activity removed', 'error')
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-3 py-4 sm:px-6 sm:py-6">
      {/* Floating Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur-md transition-all ${
            toast.type === 'error'
              ? 'border-rose-500/30 bg-rose-950/95 text-rose-100'
              : 'border-emerald-500/30 bg-emerald-950/95 text-emerald-100'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle size={18} className="text-rose-400" />
          ) : (
            <CheckCircle2 size={18} className="text-emerald-400" />
          )}
          {toast.message}
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-500">
            <Sparkles size={13} /> Plan it. Follow it. Improve it.
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            My Day
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Organize your time blocks and track daily execution.
          </p>
        </div>

        <button
          onClick={openNewForm}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all hover:bg-indigo-500 active:scale-[0.98] sm:w-auto"
        >
          <Plus size={18} /> Add Activity
        </button>
      </div>

      {/* Date Navigation & Progress Dashboard */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        {/* Date Selector Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm md:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Schedule Date
            </span>
            {selectedDate !== getToday() && (
              <button
                onClick={() => setSelectedDate(getToday())}
                className="text-xs font-semibold text-indigo-500 hover:underline"
              >
                Jump to Today
              </button>
            )}
          </div>

          <div className="my-4 flex items-center justify-between gap-2">
            <button
              onClick={() => setSelectedDate(shiftDate(selectedDate, -1))}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-2.5 text-[var(--text-secondary)] transition hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]"
              title="Previous Day"
            >
              <ChevronLeft size={18} />
            </button>

            <div className="text-center">
              <p className="text-lg font-bold text-[var(--text-primary)]">
                {formatReadableDate(selectedDate)}
              </p>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                className="mt-1 cursor-pointer rounded-md bg-transparent text-center text-xs text-[var(--text-secondary)] outline-none hover:text-[var(--text-primary)]"
              />
            </div>

            <button
              onClick={() => setSelectedDate(shiftDate(selectedDate, 1))}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-2.5 text-[var(--text-secondary)] transition hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]"
              title="Next Day"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-1">
            {[-1, 0, 1].map((offset) => {
              const d = shiftDate(getToday(), offset)
              const label = offset === -1 ? 'Yesterday' : offset === 0 ? 'Today' : 'Tomorrow'
              const isActive = selectedDate === d
              return (
                <button
                  key={offset}
                  onClick={() => setSelectedDate(d)}
                  className={`rounded-lg py-1.5 text-xs font-medium transition ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Daily Progress Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm md:col-span-7">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Daily Momentum
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <h2 className="text-4xl font-extrabold text-[var(--text-primary)]">
                  {stats.progress}%
                </h2>
                {stats.progress === 100 && stats.total > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-500">
                    <Flame size={13} /> All Done!
                  </span>
                )}
              </div>
            </div>

            <div className="flex gap-3 text-right">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2">
                <p className="text-lg font-bold text-emerald-500">{stats.completed}</p>
                <p className="text-[11px] text-[var(--text-muted)]">Done</p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2">
                <p className="text-lg font-bold text-[var(--text-primary)]">{stats.total}</p>
                <p className="text-[11px] text-[var(--text-muted)]">Planned</p>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex justify-between text-xs text-[var(--text-secondary)]">
              <span>Completion Rate</span>
              <span>
                {stats.completed} of {stats.total} tasks completed
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-[var(--surface-secondary)] p-0.5 ring-1 ring-[var(--border)]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 transition-all duration-500"
                style={{ width: `${stats.progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Responsive Modal for Create / Edit */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <form
            onSubmit={saveActivity}
            className="w-full max-w-md space-y-4 rounded-t-3xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 shadow-2xl sm:rounded-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                {editingId ? 'Edit Activity' : 'New Time Block'}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]"
              >
                <X size={20} />
              </button>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Activity Name
              </label>
              <input
                required
                autoFocus
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g. Deep Work: System Design"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--input-bg)] p-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none transition focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Date
                </label>
                <input
                  required
                  type="date"
                  value={form.date}
                  onChange={(e) => updateField('date', e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--input-bg)] p-3 text-sm text-[var(--text-primary)] outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => updateField('category', e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--input-bg)] p-3 text-sm text-[var(--text-primary)] outline-none focus:border-indigo-500"
                >
                  {Object.keys(categoryColors).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Start Time
                </label>
                <input
                  required
                  type="time"
                  value={form.startTime}
                  onChange={(e) => updateField('startTime', e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--input-bg)] p-3 text-sm text-[var(--text-primary)] outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  End Time
                </label>
                <input
                  required
                  type="time"
                  value={form.endTime}
                  onChange={(e) => updateField('endTime', e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--input-bg)] p-3 text-sm text-[var(--text-primary)] outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="w-1/3 rounded-xl border border-[var(--border)] py-3 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-2/3 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 hover:bg-indigo-500"
              >
                {editingId ? 'Save Changes' : 'Add to Timetable'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Timetable Section */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-500">
              <CalendarDays size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-[var(--text-primary)]">
                Your Timetable
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {formatReadableDate(selectedDate)} · {filteredActivities.length} items
              </p>
            </div>
          </div>

          {/* Horizontal Scrollable Category Filter */}
          {todaysActivities.length > 0 && (
            <div className="custom-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              <Filter size={14} className="mr-1 shrink-0 text-[var(--text-muted)]" />
              {['All', ...Object.keys(categoryColors)].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white'
                      : 'bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {filteredActivities.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] py-14 text-center">
            <div className="rounded-full bg-[var(--surface-secondary)] p-4 text-[var(--text-muted)]">
              <CalendarDays size={32} />
            </div>
            <p className="mt-4 font-semibold text-[var(--text-primary)]">
              {selectedCategory !== 'All'
                ? `No ${selectedCategory} activities`
                : 'Your schedule is clear'}
            </p>
            <p className="mt-1 max-w-xs text-sm text-[var(--text-muted)]">
              {selectedCategory !== 'All'
                ? 'Try switching the category filter or add a new task.'
                : 'Start structuring your day by adding your first time block.'}
            </p>
            <button
              onClick={openNewForm}
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-xs font-semibold text-indigo-500 hover:bg-indigo-500/20"
            >
              <Plus size={15} /> Create Time Block
            </button>
          </div>
        ) : (
          <div className="relative space-y-3 before:absolute before:bottom-3 before:left-[19px] before:top-3 before:w-[2px] before:bg-[var(--border)] sm:before:left-[23px]">
            {filteredActivities.map((activity) => {
              const activeNow = isHappeningNow(
                activity.date,
                activity.startTime,
                activity.endTime
              )
              const duration = getDurationLabel(activity.startTime, activity.endTime)
              const isCompleted = activity.status === 'Completed'

              return (
                <div
                  key={activity.id}
                  className={`group relative ml-10 rounded-xl border p-4 transition-all sm:ml-12 ${
                    activeNow
                      ? 'border-indigo-500/50 bg-indigo-500/[0.06] shadow-md'
                      : 'border-[var(--border)] bg-[var(--surface-secondary)] hover:bg-[var(--hover-bg)]/50'
                  }`}
                >
                  {/* Timeline Node Dot */}
                  <span
                    className={`absolute -left-[27px] top-6 h-3.5 w-3.5 rounded-full border-2 border-[var(--surface)] sm:-left-[31px] ${
                      activeNow
                        ? 'animate-ping bg-indigo-400'
                        : statusConfig[activity.status].dot
                    }`}
                  />
                  {activeNow && (
                    <span className="absolute -left-[27px] top-6 h-3.5 w-3.5 rounded-full border-2 border-[var(--surface)] bg-indigo-500 sm:-left-[31px]" />
                  )}

                  {/* Top Row: Title & Status Badge */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3
                          className={`text-base font-semibold transition ${
                            isCompleted
                              ? 'text-[var(--text-muted)] line-through'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {activity.title}
                        </h3>
                        {activeNow && (
                          <span className="rounded-md bg-indigo-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                            Happening Now
                          </span>
                        )}
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                          <Clock size={13} className="text-indigo-500" />
                          {activity.startTime} – {activity.endTime}
                        </span>
                        {duration && (
                          <span className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 text-[11px] text-[var(--text-secondary)]">
                            {duration}
                          </span>
                        )}
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                            categoryColors[activity.category] || categoryColors.Other
                          }`}
                        >
                          {activity.category}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                        statusConfig[activity.status].badge
                      }`}
                    >
                      {activity.status}
                    </span>
                  </div>

                  {/* Bottom Row: Status Controls & Edit/Delete */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {['Completed', 'Partial', 'Missed'].map((status) => (
                        <button
                          key={status}
                          onClick={() => updateStatus(activity.id, status)}
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                            activity.status === status
                              ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-500'
                              : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => editActivity(activity)}
                        title="Edit activity"
                        className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--text-secondary)] transition hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]"
                      >
                        <Pencil size={14} />
                      </button>

                      {confirmDeleteId === activity.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => deleteActivity(activity.id)}
                            className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(activity.id)}
                          title="Delete activity"
                          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--text-secondary)] transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-500"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default MyDay