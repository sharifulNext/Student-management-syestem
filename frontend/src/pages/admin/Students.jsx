import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

// Minimal inline SVG icons (no extra dependencies needed)
const Icons = {
  Search: () => (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
  ),
  Close: () => (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  Eye: () => (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  Edit: () => (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
    </svg>
  ),
  Trash: () => (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
  ),
  Alert: () => (
    <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
    </svg>
  ),
  ChevronLeft: () => (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
    </svg>
  ),
  ChevronRight: () => (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
    </svg>
  ),
  Spinner: () => (
    <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  ),
}

const avatarColors = [
  'bg-indigo-100 text-indigo-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
  'bg-cyan-100 text-cyan-700',
]

function Students() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalStudents, setTotalStudents] = useState(0)

  // Delete confirmation modal state
  const [studentToDelete, setStudentToDelete] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  // Fetch students with search and pagination
  const fetchStudents = useCallback(async (page = 1, searchText = '') => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/students', {
        params: {
          page,
          search: searchText,
        },
      })

      const pagination = response.data.students

      const studentList = Array.isArray(pagination?.data)
        ? pagination.data
        : []

      setStudents(studentList)
      setCurrentPage(pagination?.current_page || 1)
      setLastPage(pagination?.last_page || 1)
      setTotalStudents(pagination?.total || 0)
    } catch (err) {
      console.error('Failed to load students:', err)

      setError(
        err.response?.data?.message ||
          'Failed to load students.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim())
    }, 500)

    return () => clearTimeout(timer)
  }, [search])

  // Fetch students when debounced search changes
  useEffect(() => {
    fetchStudents(1, debouncedSearch)
  }, [fetchStudents, debouncedSearch])

  // Close modal with Escape key
  useEffect(() => {
    if (!studentToDelete) return

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !deletingId) {
        setStudentToDelete(null)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [studentToDelete, deletingId])

  // Open confirmation modal
  const openDeleteModal = (student) => {
    setStudentToDelete(student)
  }

  // Delete student profile after modal confirmation
  const handleConfirmDelete = async () => {
    if (!studentToDelete || deletingId) return

    const targetId = studentToDelete.id

    try {
      setError('')
      setDeletingId(targetId)

      await api.delete(`/students/${targetId}`)

      const nextPage =
        students.length === 1 && currentPage > 1
          ? currentPage - 1
          : currentPage

      setStudentToDelete(null)
      await fetchStudents(nextPage, debouncedSearch)
    } catch (err) {
      console.error('Delete failed:', err)

      setError(
        err.response?.data?.message ||
          'Failed to delete student.'
      )
      setStudentToDelete(null)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <main className="min-h-screen bg-slate-50/80 p-4 text-slate-900 antialiased sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <Link to="/admin/dashboard" className="transition hover:text-indigo-600">
                Dashboard
              </Link>
              <span>/</span>
              <span className="text-slate-600">Students</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Students Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage all registered student profiles, view records, or edit details.
            </p>
          </div>

                    
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 sm:text-sm">
              <span className="h-2 w-2 rounded-full bg-indigo-600" />
              <span>Total: {totalStudents}</span>
            </div>

            <Link
              to="/admin/students/add"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20"
            >
              <span className="text-lg leading-none">+</span>
              <span>Add Student</span>
            </Link>
          </div>

        </div>

        {/* Search Card */}
        <div className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
          <label
            htmlFor="student-search"
            className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            Search Students
          </label>

          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
              <Icons.Search />
            </span>

            <input
              id="student-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ID, name, email or department..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute inset-y-0 right-2.5 flex items-center rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              >
                <Icons.Close />
              </button>
            )}
          </div>
        </div>

        {/* Section Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold tracking-tight text-slate-900">
              Student Records
            </h2>
            <p className="text-xs text-slate-500 sm:text-sm">
              {debouncedSearch
                ? `${totalStudents} search results found for "${debouncedSearch}"`
                : `${totalStudents} total students registered`}
            </p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50/80 px-4 py-3.5 text-sm font-medium text-red-700"
          >
            <Icons.Alert />
            <span>{error}</span>
          </div>
        )}

        {/* Student List Card */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          {loading ? (
            /* Skeleton Loading State */
            <div className="divide-y divide-slate-100 p-6">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="flex animate-pulse items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-slate-200" />
                    <div className="space-y-2">
                      <div className="h-3.5 w-36 rounded bg-slate-200" />
                      <div className="h-2.5 w-48 rounded bg-slate-100" />
                    </div>
                  </div>
                  <div className="hidden h-4 w-24 rounded bg-slate-200 md:block" />
                  <div className="flex gap-2">
                    <div className="h-8 w-16 rounded-lg bg-slate-100" />
                    <div className="h-8 w-16 rounded-lg bg-slate-100" />
                    <div className="h-8 w-16 rounded-lg bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : students.length === 0 ? (
            /* Empty State */
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Icons.Search />
              </div>
              <h3 className="mt-4 text-sm font-bold text-slate-900">
                No students found
              </h3>
              <p className="mt-1 max-w-sm text-xs text-slate-500 sm:text-sm">
                Try searching with another keyword or clear your current filter.
              </p>
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Reset Search
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop and Tablet Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="whitespace-nowrap px-6 py-3.5">Student ID</th>
                      <th className="whitespace-nowrap px-6 py-3.5">Student</th>
                      <th className="whitespace-nowrap px-6 py-3.5">Department</th>
                      <th className="whitespace-nowrap px-6 py-3.5">Semester</th>
                      <th className="whitespace-nowrap px-6 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {students.map((student, index) => {
                      const studentName = student.user?.name || 'N/A'
                      const avatarStyle = avatarColors[index % avatarColors.length]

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

                          <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-700">
                            {student.department || 'N/A'}
                          </td>

                          <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                            {student.semester || 'N/A'}
                          </td>

                          <td className="whitespace-nowrap px-6 py-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <Link
                                to={`/admin/students/${student.id}`}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                              >
                                <Icons.Eye />
                                <span>View</span>
                              </Link>

                              <Link
                                to={`/admin/students/${student.id}/edit`}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200/80 bg-amber-50/70 px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
                              >
                                <Icons.Edit />
                                <span>Edit</span>
                              </Link>

                              <button
                                type="button"
                                onClick={() => openDeleteModal(student)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200/80 bg-red-50/70 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                              >
                                <Icons.Trash />
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card Layout */}
              <div className="space-y-3 p-4 md:hidden">
                {students.map((student, index) => {
                  const studentName = student.user?.name || 'N/A'
                  const avatarStyle = avatarColors[index % avatarColors.length]

                  return (
                    <div
                      key={student.id}
                      className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarStyle}`}
                        >
                          {studentName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-semibold text-slate-900">
                            {studentName}
                          </h3>
                          <p className="truncate text-xs text-slate-500">
                            {student.user?.email || 'N/A'}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3.5 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3 text-xs">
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
                          <p className="text-[11px] text-slate-400">Semester</p>
                          <p className="mt-0.5 font-medium text-slate-700">
                            {student.semester || 'N/A'}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3.5">
                        <Link
                          to={`/admin/students/${student.id}`}
                          className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-semibold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
                        >
                          <Icons.Eye />
                          <span>View</span>
                        </Link>

                        <Link
                          to={`/admin/students/${student.id}/edit`}
                          className="inline-flex items-center justify-center gap-1 rounded-lg border border-amber-200/80 bg-amber-50/70 px-2 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
                        >
                          <Icons.Edit />
                          <span>Edit</span>
                        </Link>

                        <button
                          type="button"
                          onClick={() => openDeleteModal(student)}
                          className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-200/80 bg-red-50/70 px-2 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                        >
                          <Icons.Trash />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}

          {/* Pagination */}
          <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-center text-xs font-medium text-slate-500 sm:text-left sm:text-sm">
              Page <span className="font-semibold text-slate-900">{currentPage}</span> of{' '}
              <span className="font-semibold text-slate-900">{lastPage}</span>
            </p>

            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() => fetchStudents(currentPage - 1, debouncedSearch)}
                disabled={currentPage <= 1 || loading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
              >
                <Icons.ChevronLeft />
                <span>Previous</span>
              </button>

              <button
                type="button"
                onClick={() => fetchStudents(currentPage + 1, debouncedSearch)}
                disabled={currentPage >= lastPage || loading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
              >
                <span>Next</span>
                <Icons.ChevronRight />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {studentToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          onClick={() => !deletingId && setStudentToDelete(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 ring-1 ring-red-500/15">
                  <Icons.Trash />
                </div>

                <div className="min-w-0 flex-1">
                  <h3
                    id="delete-modal-title"
                    className="text-base font-bold text-slate-900"
                  >
                    Delete Student Profile?
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                    Are you sure you want to permanently delete{' '}
                    <span className="font-semibold text-slate-800">
                      {studentToDelete.user?.name || 'this student'}
                    </span>
                    {studentToDelete.student_id && (
                      <>
                        {' '}
                        (
                        <span className="font-mono text-xs font-semibold text-slate-700">
                          {studentToDelete.student_id}
                        </span>
                        )
                      </>
                    )}
                    ? This action cannot be undone.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
              <button
                type="button"
                onClick={() => setStudentToDelete(null)}
                disabled={Boolean(deletingId)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={Boolean(deletingId)}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-red-600/20 transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingId ? (
                  <>
                    <Icons.Spinner />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Icons.Trash />
                    <span>Delete Profile</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

export default Students