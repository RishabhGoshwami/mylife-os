import {
  LayoutDashboard,
  CalendarDays,
  Calendar,
  CheckSquare,
  BookOpen,
  Dumbbell,
  BriefcaseBusiness,
  Repeat,
  Utensils,
  Wallet,
  Target,
  Sparkles,
  ChartNoAxesCombined,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react'

import { navigationItems } from '../../data/dashboardData'

const iconMap = {
  LayoutDashboard,
  CalendarDays,
  Calendar,
  CheckSquare,
  BookOpen,
  Dumbbell,
  BriefcaseBusiness,
  Repeat,
  Utensils,
  Wallet,
  Target,
  Sparkles,
  ChartNoAxesCombined,
}

function Sidebar({
  activeItem,
  setActiveItem,
  collapsed,
  setCollapsed,
  mobileOpen = false,
  setMobileOpen,
}) {
  const handleSelectItem = (label) => {
    setActiveItem(label)
    if (typeof setMobileOpen === 'function') {
      setMobileOpen(false)
    }
  }

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen?.(false)}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm transition-opacity lg:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-xl transition-all duration-300 ease-out ${
          collapsed ? 'lg:w-[84px]' : 'lg:w-[256px]'
        } w-[268px] ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo & Collapse Controls */}
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-[var(--border)] px-4">
          <button
            type="button"
            onClick={() => handleSelectItem('Dashboard')}
            className="flex min-w-0 items-center gap-3 text-left focus:outline-none"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25">
              <Sparkles size={20} />
            </div>

            {!collapsed && (
              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold tracking-tight text-[var(--text-primary)]">
                  MyLife<span className="text-indigo-500">OS</span>
                </h1>
                <p className="truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  Personal Workspace
                </p>
              </div>
            )}
          </button>

          {/* Desktop Collapse Button */}
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="hidden rounded-xl border border-transparent p-2 text-[var(--text-secondary)] transition hover:border-[var(--border)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)] lg:inline-flex"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen size={18} />
            ) : (
              <PanelLeftClose size={18} />
            )}
          </button>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={() => setMobileOpen?.(false)}
            className="rounded-xl p-2 text-[var(--text-secondary)] transition hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)] lg:hidden"
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation List */}
        <div className="custom-scrollbar flex-1 overflow-y-auto px-3 py-5">
          {!collapsed && (
            <div className="mb-2.5 flex items-center justify-between px-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">
                Workspace
              </p>
              <span className="text-[10px] text-[var(--text-muted)]">
                {navigationItems.length}
              </span>
            </div>
          )}

          <nav className="space-y-1" aria-label="Primary Navigation">
            {navigationItems.map((item) => {
              const Icon = iconMap[item.icon] || Sparkles
              const isActive = activeItem === item.label

              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleSelectItem(item.label)}
                  title={collapsed ? item.label : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all ${
                    isActive
                      ? 'bg-indigo-500/15 font-semibold text-indigo-500 dark:text-indigo-300'
                      : 'font-medium text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]'
                  } ${collapsed ? 'justify-center px-0' : ''}`}
                >
                  {/* Active Left Pill */}
                  {isActive && (
                    <span
                      className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-indigo-500"
                      aria-hidden="true"
                    />
                  )}

                  <Icon
                    size={19}
                    className={`shrink-0 transition-transform duration-200 ${
                      isActive
                        ? 'text-indigo-500'
                        : 'text-[var(--text-secondary)] group-hover:scale-105 group-hover:text-[var(--text-primary)]'
                    }`}
                  />

                  {!collapsed && (
                    <span className="flex-1 truncate text-left">
                      {item.label}
                    </span>
                  )}

                  {!collapsed && item.badge ? (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        isActive
                          ? 'bg-indigo-500/20 text-indigo-500'
                          : 'bg-[var(--surface-secondary)] text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : (
                    isActive &&
                    !collapsed && (
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                    )
                  )}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Bottom Profile Card */}
        <div className="shrink-0 border-t border-[var(--border)] p-3">
          <div
            className={`flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-2.5 transition hover:bg-[var(--hover-bg)] ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500/15 text-sm font-bold text-indigo-500 ring-1 ring-indigo-500/30">
              R
              <span
                className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[var(--surface)] bg-emerald-500"
                title="Online"
              />
            </div>

            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                  My Workspace
                </p>
                <p className="truncate text-xs text-[var(--text-muted)]">
                  Personal account
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar