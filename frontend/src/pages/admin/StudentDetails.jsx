import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../../services/api'

// Minimal inline SVG icons (no extra dependencies needed)
const Icons = {
  ArrowLeft: () => (
    <svg className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
    </svg>
  ),
  Edit: () => (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
    </svg>
  ),
  Alert: () => (
    <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
    </svg>
  ),
  Hash: () => (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 8.25h15m-16.5 7.5h15m-1.8-13.5l-3.9 19.5m-2.1-19.5l-3.9 19.5" />
    </svg>
  ),
  User: () => (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
  ),
  Mail: () => (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
    </svg>
  ),
  Phone: () => (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
    </svg>
  ),
  Calendar: () => (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
    </svg>
  ),
  MapPin: () => (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
    </svg>
  ),
  Academic: () => (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
    </svg>
  ),
  Layers: () => (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L21.75 12l-4.179 2.25m0 0l4.179 2.25L12 21.75 2.25 16.5l4.179-2.25m11.142 0l-5.571 3-5.571-3" />
    </svg>
  ),
}

function StudentDetails() {
  const { id } = useParams()

  const [student, setStudent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const formatDate = (date) => {
  if (!date) return 'Not provided'

  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const response = await api.get(`/students/${id}`)

        setStudent(response.data.student || response.data)
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Failed to load student details.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchStudent()
  }, [id])

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50/80 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-6 w-40 animate-pulse rounded-lg bg-slate-200" />
              <div className="h-3.5 w-56 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="flex gap-3">
              <div className="h-10 w-24 animate-pulse rounded-xl bg-slate-200" />
              <div className="h-10 w-32 animate-pulse rounded-xl bg-slate-200" />
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="h-28 animate-pulse bg-slate-200" />
            <div className="p-6 sm:p-8">
              <div className="-mt-16 mb-6 flex items-end gap-4">
                <div className="h-20 w-20 animate-pulse rounded-2xl bg-slate-300 ring-4 ring-white" />
                <div className="space-y-2 pb-1">
                  <div className="h-5 w-44 animate-pulse rounded bg-slate-200" />
                  <div className="h-3.5 w-28 animate-pulse rounded bg-slate-100" />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[...Array(10)].map((_, i) => (
                  <div
                    key={i}
                    className="h-18 animate-pulse rounded-xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <div className="h-3 w-24 rounded bg-slate-200" />
                    <div className="mt-2.5 h-4 w-40 rounded bg-slate-200" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50/80 p-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-500/15">
            <Icons.Alert />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Unable to load profile
          </h2>
          <p className="mt-2 text-sm text-slate-500">{error}</p>
          <Link
            to="/admin/students"
            className="group mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-600"
          >
            <Icons.ArrowLeft />
            <span>Back to Students</span>
          </Link>
        </div>
      </main>
    )
  }

  if (!student) return null

  const studentName = student.user?.name || 'Student'

  const details = [
    ['Student ID', student.student_id, Icons.Hash, true],
    ['Name', student.user?.name, Icons.User, false],
    ['Email', student.user?.email, Icons.Mail, false],
    ['Phone', student.phone, Icons.Phone, false],
    ['Date of Birth', formatDate(student.date_of_birth), Icons.Calendar, false],
    ['Gender', student.gender, Icons.User, false],
    ['Address', student.address, Icons.MapPin, false],
    ['Department', student.department, Icons.Academic, false],
    ['Semester', student.semester, Icons.Layers, false],
    ['Enrollment Date', formatDate(student.enrollment_date), Icons.Calendar, false],
  ]

  return (
    <main className="min-h-screen bg-slate-50/80 p-4 text-slate-900 antialiased sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl">
        {/* Top Bar / Breadcrumb Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <Link to="/admin/students" className="transition hover:text-indigo-600">
                Students
              </Link>
              <span>/</span>
              <span className="text-slate-600">Profile</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Student Details
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              Complete student information and academic profile
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/students"
              className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
            >
              <Icons.ArrowLeft />
              <span>Back</span>
            </Link>

            <Link
              to={`/admin/students/${id}/edit`}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all hover:bg-indigo-700 hover:shadow-md hover:shadow-indigo-600/25 active:scale-[0.98]"
            >
              <Icons.Edit />
              <span>Edit Student</span>
            </Link>
          </div>
        </div>

       {/* Main Profile Card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          {/* Decorative Cover Banner */}
          <div className="relative h-28 overflow-hidden rounded-t-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 sm:h-32">
            <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-indigo-500/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-12 left-1/3 h-40 w-40 rounded-full bg-blue-500/20 blur-2xl" />
          </div>

          <div className="px-5 pb-6 sm:px-8 sm:pb-8">
           {/* Avatar & Name Header */}
            <div className="relative z-10 -mt-12 mb-8 flex flex-col gap-3 border-b border-slate-100 pb-6 sm:flex-row sm:items-end sm:gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-3xl font-bold text-white shadow-lg ring-4 ring-white sm:h-24 sm:w-24">
                {studentName.charAt(0).toUpperCase()}
              </div>

              <div className="min-w-0 sm:pt-14">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    {studentName}
                  </h2>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/15">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Registered
                  </span>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                    {student.student_id || 'No Student ID'}
                  </span>
                  {student.department && (
                    <>
                      <span className="text-slate-300">•</span>
                      <span>{student.department}</span>
                    </>
                  )}
                  {student.semester && (
                    <>
                      <span className="text-slate-300">•</span>
                      <span>{student.semester}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            {/* Details Grid */}
            <div>
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Information Overview
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                {details.map(([label, value, Icon, isMono]) => (
                  <div
                    key={label}
                    className={`flex items-start gap-3.5 rounded-xl border border-slate-100 bg-slate-50/60 p-4 transition-colors hover:border-slate-200 hover:bg-slate-50 ${
                      label === 'Address' ? 'sm:col-span-2' : ''
                    }`}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200/70">
                      <Icon />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-slate-500">
                        {label}
                      </p>
                      <p
                        className={`mt-1 break-words text-sm font-semibold ${
                          value ? 'text-slate-900' : 'font-normal italic text-slate-400'
                        } ${isMono && value ? 'font-mono' : ''}`}
                      >
                        {value || 'Not provided'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default StudentDetails