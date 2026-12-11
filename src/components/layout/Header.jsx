import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Search,
  Bell,
  Sparkles,
  Menu,
  Sun,
  Moon,
  X,
  CheckCircle2,
  CalendarClock,
} from 'lucide-react'

const SCHEDULE_STORAGE_KEY = 'mylife-os-schedules'

const getTodayISO = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function Header({
  activeItem = 'Dashboard',
  onMenuClick,
  theme = 'dark',
  onToggleTheme,
  onAskAI,
  searchQuery = '',
  onSearchChange,
}) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [localQuery, setLocalQuery] = useState(searchQuery)
  const [notifOpen, setNotifOpen] = useState(false)
  const [aiToast, setAiToast] = useState(false)
  const [todayCount, setTodayCount] = useState(0)

  const searchInputRef = useRef(null)
  const notifRef = useRef(null)

  const formattedDate = useMemo(() => {
    return new Date().toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }, [])

  // Read today's scheduled blocks for notification badge & summary
  useEffect(() => {
    const syncScheduleCount = () => {
      try {
        const items = JSON.parse(localStorage.getItem(SCHEDULE_STORAGE_KEY)) || []
        const todayItems = items.filter((item) => item.date === getTodayISO())
        setTodayCount(todayItems.length)
      } catch {
        setTodayCount(0)
      }
    }

    syncScheduleCount()
    window.addEventListener('storage', syncScheduleCount)
    window.addEventListener('mylife-data-updated', syncScheduleCount)
    return () => {
      window.removeEventListener('storage', syncScheduleCount)
      window.removeEventListener('mylife-data-updated', syncScheduleCount)
    }
  }, [])

  // Focus search input when opened
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40)
    }
  }, [searchOpen])

  // Close notification dropdown on outside click
  useEffect(() => {
    if (!notifOpen) return
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [notifOpen])

  const activeSearchValue =
    typeof onSearchChange === 'function' ? searchQuery : localQuery

  const handleQueryUpdate = (val) => {
    if (typeof onSearchChange === 'function') {
      onSearchChange(val)
    } else {
      setLocalQuery(val)
    }
  }

  const handleAskAIClick = () => {
    if (typeof onAskAI === 'function') {
      onAskAI()
      return
    }
    setAiToast(true)
    setTimeout(() => setAiToast(false), 2800)
  }

  return (
    <>
      {/* Subtle Toast for Ask AI */}
      {aiToast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-indigo-400/30 bg-indigo-950/95 px-4 py-3 text-sm font-medium text-indigo-100 shadow-2xl backdrop-blur-md"
        >
          <Sparkles size={17} className="shrink-0 text-indigo-400" />
          <span>AI Workspace Assistant is coming soon!</span>
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-[var(--border,rgba(255,255,255,0.1))] bg-[var(--surface,#111114)]/90 shadow-sm backdrop-blur-xl transition-colors duration-200">
        <div className="flex h-[76px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Left: Mobile Menu + Active View Title & Date */}
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onMenuClick}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border,rgba(255,255,255,0.1))] bg-[var(--surface-secondary,rgba(255,255,255,0.03))] text-[var(--text-secondary,#a1a1aa)] transition hover:bg-[var(--hover-bg,rgba(255,255,255,0.08))] hover:text-[var(--text-primary,#ffffff)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-lg font-bold tracking-tight text-[var(--text-primary,#ffffff)] sm:text-xl">
                  {activeItem}
                </h2>
              </div>
              <p className="hidden truncate text-xs font-medium text-[var(--text-muted,#71717a)] sm:block">
                {formattedDate}
              </p>
            </div>
          </div>

          {/* Right: Action Controls */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {/* Search Toggle */}
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              title="Search workspace"
              aria-label="Search workspace"
              aria-expanded={searchOpen}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                searchOpen
                  ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-400'
                  : 'border-[var(--border,rgba(255,255,255,0.1))] bg-[var(--surface-secondary,rgba(255,255,255,0.03))] text-[var(--text-secondary,#a1a1aa)] hover:bg-[var(--hover-bg,rgba(255,255,255,0.08))] hover:text-[var(--text-primary,#ffffff)]'
              }`}
            >
              {searchOpen ? <X size={18} /> : <Search size={18} />}
            </button>

            {/* Notifications Button & Popover */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                title="Notifications"
                aria-label="Notifications"
                aria-expanded={notifOpen}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border,rgba(255,255,255,0.1))] bg-[var(--surface-secondary,rgba(255,255,255,0.03))] text-[var(--text-secondary,#a1a1aa)] transition hover:bg-[var(--hover-bg,rgba(255,255,255,0.08))] hover:text-[var(--text-primary,#ffffff)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <Bell size={18} />
                <span
                  className={`absolute right-2.5 top-2.5 h-2 w-2 rounded-full ring-2 ring-[var(--surface,#111114)] ${
                    todayCount > 0 ? 'bg-indigo-400' : 'bg-emerald-400'
                  }`}
                />
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2.5 w-72 rounded-2xl border border-[var(--border,rgba(255,255,255,0.12))] bg-[var(--surface,#141418)] p-4 shadow-2xl sm:w-80">
                  <div className="flex items-center justify-between border-b border-[var(--border,rgba(255,255,255,0.08))] pb-2.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary,#a1a1aa)]">
                      Daily Updates
                    </span>
                    <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-[11px] font-semibold text-indigo-400">
                      {todayCount} Scheduled
                    </span>
                  </div>

                  <div className="mt-3 space-y-2.5 text-xs">
                    <div className="flex items-start gap-2.5 rounded-xl border border-[var(--border,rgba(255,255,255,0.06))] bg-[var(--surface-secondary,rgba(255,255,255,0.02))] p-3">
                      <CalendarClock
                        size={16}
                        className="mt-0.5 shrink-0 text-indigo-400"
                      />
                      <div>
                        <p className="font-semibold text-[var(--text-primary,#ffffff)]">
                          Today&apos;s Timetable
                        </p>
                        <p className="mt-0.5 text-[var(--text-muted,#71717a)]">
                          {todayCount > 0
                            ? `You have ${todayCount} time ${
                                todayCount === 1 ? 'block' : 'blocks'
                              } planned for today.`
                            : 'No time blocks scheduled yet. Head to My Day to plan.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 rounded-xl border border-[var(--border,rgba(255,255,255,0.06))] bg-[var(--surface-secondary,rgba(255,255,255,0.02))] p-3">
                      <CheckCircle2
                        size={16}
                        className="mt-0.5 shrink-0 text-emerald-400"
                      />
                      <div>
                        <p className="font-semibold text-[var(--text-primary,#ffffff)]">
                          Local Sync Active
                        </p>
                        <p className="mt-0.5 text-[var(--text-muted,#71717a)]">
                          Changes in My Day automatically refresh Dashboard and Analytics.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle color theme"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border,rgba(255,255,255,0.1))] bg-[var(--surface-secondary,rgba(255,255,255,0.03))] px-3 text-[var(--text-primary,#ffffff)] transition hover:border-indigo-500/30 hover:bg-[var(--hover-bg,rgba(255,255,255,0.08))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {theme === 'dark' ? (
                <Sun size={18} className="text-amber-400" />
              ) : (
                <Moon size={18} className="text-indigo-500" />
              )}
              <span className="hidden text-xs font-semibold sm:inline">
                {theme === 'dark' ? 'Light' : 'Dark'}
              </span>
            </button>

            {/* Ask AI CTA */}
            <button
              type="button"
              onClick={handleAskAIClick}
              aria-label="Ask AI"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:px-4"
            >
              <Sparkles size={17} className="shrink-0" />
              <span className="hidden sm:inline">Ask AI</span>
            </button>
          </div>
        </div>

        {/* Expandable Quick Search Bar */}
        {searchOpen && (
          <div className="border-t border-[var(--border,rgba(255,255,255,0.08))] bg-[var(--surface-secondary,rgba(255,255,255,0.02))] px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="relative flex items-center">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 text-[var(--text-muted,#71717a)]"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={activeSearchValue}
                onChange={(e) => handleQueryUpdate(e.target.value)}
                placeholder="Search activities, categories, or workspace sections..."
                className="w-full rounded-xl border border-[var(--border,rgba(255,255,255,0.1))] bg-[var(--surface,#09090b)] py-2 pl-10 pr-9 text-sm text-[var(--text-primary,#ffffff)] placeholder-[var(--text-muted,#71717a)] outline-none transition focus:border-indigo-500"
              />
              {activeSearchValue && (
                <button
                  type="button"
                  onClick={() => handleQueryUpdate('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 rounded-lg p-1 text-[var(--text-muted,#71717a)] hover:text-[var(--text-primary,#ffffff)]"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  )
}

export default Header