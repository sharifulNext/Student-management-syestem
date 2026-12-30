
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

function Students() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalStudents, setTotalStudents] = useState(0)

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

  // Delete student profile
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this student profile?'
    )

    if (!confirmed) return

    try {
      setError('')

      await api.delete(`/students/${id}`)

      const nextPage =
        students.length === 1 && currentPage > 1
          ? currentPage - 1
          : currentPage

      await fetchStudents(nextPage, debouncedSearch)

    } catch (err) {
      console.error('Delete failed:', err)

      setError(
        err.response?.data?.message ||
        'Failed to delete student.'
      )
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-4 sm:p-6 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
            Students Management
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Manage all registered student profiles.
          </p>
        </div>

        {/* Search */}
        <div className="mb-5 rounded-xl bg-white p-4 shadow-sm sm:p-5">
          <label
            htmlFor="student-search"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Search Students
          </label>

          <input
            id="student-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID, name, email or department..."
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* Student Count */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Student Records
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {debouncedSearch
                ? `${totalStudents} search results found`
                : `${totalStudents} total students registered`}
            </p>
          </div>

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            Total: {totalStudents}
          </span>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        {/* Student List */}
        <div className="overflow-hidden rounded-xl bg-white shadow-sm">

          {loading ? (
            <div className="p-8 text-center">
              <p className="font-medium text-blue-600">
                Loading students...
              </p>
            </div>
          ) : students.length === 0 ? (
            <div className="p-8 text-center">
              <h3 className="text-lg font-semibold text-slate-700">
                No students found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try searching with another keyword.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop and Tablet Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="whitespace-nowrap p-4">Student ID</th>
                      <th className="whitespace-nowrap p-4">Name</th>
                      <th className="whitespace-nowrap p-4">Email</th>
                      <th className="whitespace-nowrap p-4">Department</th>
                      <th className="whitespace-nowrap p-4">Semester</th>
                      <th className="whitespace-nowrap p-4">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {students.map((student) => (
                      <tr
                        key={student.id}
                        className="border-t border-slate-100 transition hover:bg-slate-50"
                      >
                        <td className="whitespace-nowrap p-4 font-medium text-slate-800">
                          {student.student_id || 'N/A'}
                        </td>

                        <td className="whitespace-nowrap p-4">
                          {student.user?.name || 'N/A'}
                        </td>

                        <td className="p-4">
                          <span className="break-all">
                            {student.user?.email || 'N/A'}
                          </span>
                        </td>

                        <td className="whitespace-nowrap p-4">
                          {student.department || 'N/A'}
                        </td>

                        <td className="whitespace-nowrap p-4">
                          {student.semester || 'N/A'}
                        </td>

                        <td className="p-4">
                          <div className="flex flex-wrap gap-2">
                            <Link
                              to={`/admin/students/${student.id}`}
                              className="rounded-md bg-blue-100 px-3 py-2 text-blue-700 transition hover:bg-blue-200"
                            >
                              View
                            </Link>

                            <Link
                              to={`/admin/students/${student.id}/edit`}
                              className="rounded-md bg-yellow-100 px-3 py-2 text-yellow-700 transition hover:bg-yellow-200"
                            >
                              Edit
                            </Link>

                            <button
                              type="button"
                              onClick={() => handleDelete(student.id)}
                              className="rounded-md bg-red-100 px-3 py-2 text-red-700 transition hover:bg-red-200"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card Layout */}
              <div className="space-y-4 p-4 md:hidden">
                {students.map((student) => (
                  <div
                    key={student.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className="mb-4">
                      <h3 className="text-lg font-bold text-slate-800">
                        {student.user?.name || 'N/A'}
                      </h3>

                      <p className="mt-1 text-sm font-medium text-blue-600">
                        {student.student_id || 'N/A'}
                      </p>
                    </div>

                    <div className="space-y-2 text-sm">
                      <p className="break-all">
                        <span className="font-semibold text-slate-600">
                          Email:
                        </span>{' '}
                        {student.user?.email || 'N/A'}
                      </p>

                      <p>
                        <span className="font-semibold text-slate-600">
                          Department:
                        </span>{' '}
                        {student.department || 'N/A'}
                      </p>

                      <p>
                        <span className="font-semibold text-slate-600">
                          Semester:
                        </span>{' '}
                        {student.semester || 'N/A'}
                      </p>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4">
                      <Link
                        to={`/admin/students/${student.id}`}
                        className="rounded-lg bg-blue-100 px-2 py-2 text-center text-xs font-semibold text-blue-700 transition hover:bg-blue-200 sm:text-sm"
                      >
                        View
                      </Link>

                      <Link
                        to={`/admin/students/${student.id}/edit`}
                        className="rounded-lg bg-yellow-100 px-2 py-2 text-center text-xs font-semibold text-yellow-700 transition hover:bg-yellow-200 sm:text-sm"
                      >
                        Edit
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleDelete(student.id)}
                        className="rounded-lg bg-red-100 px-2 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-200 sm:text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Pagination */}
          <div className="flex flex-col gap-4 border-t border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">

            <p className="text-center text-sm text-slate-500 sm:text-left">
              Page {currentPage} of {lastPage}
            </p>

            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() => fetchStudents(currentPage - 1, debouncedSearch)}
                disabled={currentPage <= 1 || loading}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                onClick={() => fetchStudents(currentPage + 1, debouncedSearch)}
                disabled={currentPage >= lastPage || loading}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>

        </div>
      </div>
    </main>
  )
}

export default Students
