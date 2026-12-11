
import { useEffect, useState } from 'react'

import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'
import Dashboard from './pages/Dashboard'
import MyDay from './pages/MyDay'
import Analytics from './pages/Analytics'

function App() {
  const [activeItem, setActiveItem] = useState('Overview')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('mylife-os-theme') || 'dark'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('mylife-os-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(current => current === 'dark' ? 'light' : 'dark')
  }

  return (
    <div className="min-h-screen bg-[var(--app-bg)] text-[var(--text-primary)]">

      <Sidebar
        activeItem={activeItem}
        setActiveItem={setActiveItem}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <main
        className={`min-h-screen transition-all duration-300 ${
          collapsed ? 'lg:ml-[82px]' : 'lg:ml-[250px]'
        }`}
      >
        <Header
          activeItem={activeItem}
          onMenuClick={() => setMobileOpen(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        <div className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8">

          {activeItem === 'Overview' && <Dashboard />}

          {activeItem === 'My Day' && <MyDay />}

          {activeItem === 'Analytics' && <Analytics />}

          {activeItem !== 'Overview' &&
            activeItem !== 'My Day' &&
            activeItem !== 'Analytics' && (
              <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
                <h2 className="text-2xl font-bold text-white">
                  {activeItem}
                </h2>
                <p className="mt-2 text-sm text-zinc-500">
                  This section is coming soon.
                </p>
              </div>
            )}

        </div>
      </main>
    </div>
  )
}

export default App
