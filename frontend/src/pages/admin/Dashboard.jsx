import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

// Minimal inline SVG icons (no extra dependencies needed)
const Icons = {
  Overview: () => (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
    </svg>
  ),
  Students: () => (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
    </svg>
  ),
  Shield: () => (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
    </svg>
  ),
  User: () => (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
  ),
  Logout: () => (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
    </svg>
  ),
  ArrowRight: () => (
    <svg className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
    </svg>
  ),
  Alert: () => (
    <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
    </svg>
  ),
}

function Dashboard() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const [students, setStudents] = useState([])
  const [totalStudents, setTotalStudents] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api.get('/students')

        const pagination = response.data.students

        const studentList = Array.isArray(pagination?.data)
          ? pagination.data
          : []

        setStudents(studentList.slice(0, 5))
        setTotalStudents(pagination?.total ?? studentList.length)
      } catch (err) {
        console.error('Dashboard fetch failed:', err)

        setError(
          err.response?.data?.message ||
            'Failed to load dashboard data.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  // Logout
  const handleLogout = async () => {
    if (loggingOut) return

    try {
      setLoggingOut(true)
      await api.post('/logout')
    } catch (err) {
      console.error('Logout failed:', err)
    } finally {
      logout()
      navigate('/login', { replace: true })
    }
  }

  const stats = [
    {
      title: 'Total Students',
      value: loading ? null : totalStudents,
      description: 'Registered student profiles',
      icon: Icons.Students,
      color: 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-500/15',
      badge: 'Live Count',
      badgeColor: 'bg-indigo-50 text-indigo-700',
    },
    {
      title: 'Admin Account',
      value: 'Active',
      description: 'Your account is operational',
      icon: Icons.Shield,
      color: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-500/15',
      badge: 'Verified',
      badgeColor: 'bg-emerald-50 text-emerald-700',
    },
    {
      title: 'Your Role',
      value: 'Administrator',
      description: 'Full dashboard access',
      icon: Icons.User,
      color: 'bg-violet-50 text-violet-600 ring-1 ring-violet-500/15',
      badge: 'Privileged',
      badgeColor: 'bg-violet-50 text-violet-700',
    },
  ]

  const navigation = [
    {
      label: 'Overview',
      path: '/admin/dashboard',
      icon: Icons.Overview,
      active: true,
    },
    {
      label: 'Students',
      path: '/admin/students',
      icon: Icons.Students,
      active: false,
    },
  ]

  // Helper for consistent student avatar colors
  const avatarColors = [
    'bg-indigo-100 text-indigo-700',
    'bg-emerald-100 text-emerald-700',
    'bg-amber-100 text-amber-700',
    'bg-rose-100 text-rose-700',
    'bg-cyan-100 text-cyan-700',
  ]

  return (
    <div className="min-h-screen bg-slate-50/80 text-slate-900 antialiased lg:flex">
      {/* Sidebar */}
      <aside className="flex w-full flex-col border-b border-slate-800 bg-slate-950 text-white lg:fixed lg:inset-y-0 lg:w-64 lg:border-b-0 lg:border-r lg:border-slate-800/80">
        {/* Brand */}
        <div className="flex items-center gap-3.5 border-b border-white/[0.06] px-6 py-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-lg font-bold text-white shadow-lg shadow-indigo-500/25 ring-1 ring-white/20">
            S
          </div>

          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold tracking-tight text-white">
              Student Management
            </h1>
            <p className="text-[11px] font-medium text-slate-400">
              Admin Portal
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex flex-row gap-1.5 overflow-x-auto p-3 lg:flex-col lg:p-4">
          <p className="hidden px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 lg:block">
            Main Menu
          </p>

          {navigation.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                  item.active
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 ring-1 ring-indigo-400/30'
                    : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <Icon />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Sidebar Bottom */}
        <div className="mt-auto hidden border-t border-white/[0.06] p-4 lg:block">
          <div className="rounded-xl border border-white/[0.08] bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-4">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
              <p className="text-xs font-semibold text-white">
                System Operational
              </p>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Smart Student System is running smoothly.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <div className="min-w-0 flex-1 lg:ml-64">
        {/* Top Navbar */}
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 bg-white/80 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium text-slate-400">Admin Panel</span>
            <span className="text-slate-300">/</span>
            <h2 className="font-semibold text-slate-900">Dashboard</h2>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-3 border-r border-slate-200 pr-3 sm:pr-4">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold leading-tight text-slate-900">
                  {user?.name || 'Admin'}
                </p>
                <p className="text-xs text-slate-500">Administrator</p>
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-blue-600 text-sm font-bold text-white shadow-sm ring-2 ring-indigo-100">
                {(user?.name || 'A').charAt(0).toUpperCase()}
              </div>
            </div>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 sm:px-3.5 sm:text-sm"
            >
              <Icons.Logout />
              <span>{loggingOut ? 'Logging out...' : 'Logout'}</span>
            </button>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          {/* Welcome Banner */}
          <section className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 p-6 text-white shadow-xl shadow-slate-900/10 sm:p-8">
            {/* Subtle background glow effects */}
            <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />

            <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-indigo-100 backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Welcome back
                </span>

                <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                  Hello, {user?.name || 'Admin'}
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-relaxed text-indigo-100/80">
                  Manage your student records, monitor your system status, and
                  keep everything neatly organized from one place.
                </p>
              </div>

              <Link
                to="/admin/students"
                className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-black/10 transition-all hover:bg-indigo-50"
              >
                <span>Manage Students</span>
                <Icons.ArrowRight />
              </Link>
            </div>
          </section>

          {/* Error Alert */}
          {error && (
            <div
              role="alert"
              className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50/80 px-4 py-3.5 text-sm font-medium text-red-700"
            >
              <Icons.Alert />
              <span>{error}</span>
            </div>
          )}

          {/* Statistics Grid */}
          <section className="mb-8">
            <div className="mb-4 flex items-end justify-between">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900">
                  Overview
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  Your system statistics at a glance.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {stats.map((stat) => {
                const Icon = stat.icon
                return (
                  <div
                    key={stat.title}
                    className="group relative rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-500">
                          {stat.title}
                        </p>
                        {stat.value === null ? (
                          <div className="mt-3 h-8 w-20 animate-pulse rounded-lg bg-slate-200" />
                        ) : (
                          <h3 className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900">
                            {stat.value}
                          </h3>
                        )}
                      </div>

                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${stat.color}`}
                      >
                        <Icon />
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                      <p className="text-xs text-slate-500">
                        {stat.description}
                      </p>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${stat.badgeColor}`}
                      >
                        {stat.badge}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Recent Students Table */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-6">
              <div>
                <h2 className="text-base font-bold tracking-tight text-slate-900">
                  Recent Students
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                  Latest 5 student records registered in the system.
                </p>
              </div>

              <Link
                to="/admin/students"
                className="group inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 sm:text-sm"
              >
                <span>View All</span>
                <Icons.ArrowRight />
              </Link>
            </div>

            {loading ? (
              /* Skeleton Loading State */
              <div className="divide-y divide-slate-100 p-6">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="flex animate-pulse items-center justify-between py-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-slate-200" />
                      <div className="space-y-2">
                        <div className="h-3.5 w-32 rounded bg-slate-200" />
                        <div className="h-2.5 w-44 rounded bg-slate-100" />
                      </div>
                    </div>
                    <div className="hidden h-3.5 w-24 rounded bg-slate-200 sm:block" />
                    <div className="h-6 w-20 rounded-full bg-slate-100" />
                  </div>
                ))}
              </div>
            ) : students.length === 0 ? (
              /* Empty State */
              <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <Icons.Students />
                </div>
                <p className="mt-4 text-sm font-semibold text-slate-800">
                  No students found
                </p>
                <p className="mt-1 max-w-xs text-xs text-slate-500">
                  Student records will appear here once they are registered in
                  the system.
                </p>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-6 py-3.5">Student ID</th>
                        <th className="px-6 py-3.5">Student</th>
                        <th className="px-6 py-3.5">Department</th>
                        <th className="px-6 py-3.5">Semester</th>
                        <th className="px-6 py-3.5 text-right">Status</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {students.map((student, index) => {
                        const studentName = student.user?.name || 'N/A'
                        const avatarStyle =
                          avatarColors[index % avatarColors.length]

                        return (
                          <tr
                            key={student.id}
                            className="transition-colors hover:bg-slate-50/80"
                          >
                            <td className="whitespace-nowrap px-6 py-4">
                              <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700">
                                {student.student_id || 'N/A'}
                              </span>
                            </td>

                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div
                                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarStyle}`}
                                >
                                  {studentName.charAt(0).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                  <div className="truncate font-semibold text-slate-900">
                                    {studentName}
                                  </div>
                                  <div className="truncate text-xs text-slate-500">
                                    {student.user?.email || 'N/A'}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="whitespace-nowrap px-6 py-4">
                              <span className="text-sm font-medium text-slate-700">
                                {student.department || 'N/A'}
                              </span>
                            </td>

                            <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                              {student.semester || 'N/A'}
                            </td>

                            <td className="whitespace-nowrap px-6 py-4 text-right">
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/15">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                Registered
                              </span>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="space-y-3 p-4 md:hidden">
                  {students.map((student, index) => {
                    const studentName = student.user?.name || 'N/A'
                    const avatarStyle =
                      avatarColors[index % avatarColors.length]

                    return (
                      <div
                        key={student.id}
                        className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarStyle}`}
                            >
                              {studentName.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <h3 className="truncate font-semibold text-slate-900">
                                {studentName}
                              </h3>
                              <p className="truncate text-xs text-slate-500">
                                {student.user?.email || 'N/A'}
                              </p>
                            </div>
                          </div>

                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-600/15">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Registered
                          </span>
                        </div>

                        <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3 text-xs">
                          <div>
                            <p className="text-[11px] text-slate-400">ID</p>
                            <p className="mt-0.5 font-mono font-semibold text-slate-700">
                              {student.student_id || 'N/A'}
                            </p>
                          </div>

                          <div>
                            <p className="text-[11px] text-slate-400">Dept.</p>
                            <p className="mt-0.5 truncate font-medium text-slate-700">
                              {student.department || 'N/A'}
                            </p>
                          </div>

                          <div>
                            <p className="text-[11px] text-slate-400">
                              Semester
                            </p>
                            <p className="mt-0.5 font-medium text-slate-700">
                              {student.semester || 'N/A'}
                            </p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </section>

          {/* Footer */}
          <footer className="py-8 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} Smart Student Management System. All
            rights reserved.
          </footer>
        </main>
      </div>
    </div>
  )
}

export default Dashboard