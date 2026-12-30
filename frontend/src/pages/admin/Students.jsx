
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

function Students() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)

  // Fetch students with pagination
  const fetchStudents = useCallback(async (page = 1) => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get(`/students?page=${page}`)

      const pagination = response.data.students

      setStudents(
        Array.isArray(pagination?.data)
          ? pagination.data
          : []
      )

      setCurrentPage(pagination?.current_page || 1)
      setLastPage(pagination?.last_page || 1)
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

  useEffect(() => {
    fetchStudents()
  }, [fetchStudents])

  // Delete student profile
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this student profile?'
    )

    if (!confirmed) return

    try {
      await api.delete(`/students/${id}`)

      // Refresh current page after deletion
      if (students.length === 1 && currentPage > 1) {
        await fetchStudents(currentPage - 1)
      } else {
        await fetchStudents(currentPage)
      }
    } catch (err) {
      console.error('Delete failed:', err)

      setError(
        err.response?.data?.message ||
        'Failed to delete student.'
      )
    }
  }

  // Search students on the current page
  const filteredStudents = students.filter((student) => {
    const searchText = search.toLowerCase()

    return (
      student.student_id?.toLowerCase().includes(searchText) ||
      student.user?.name?.toLowerCase().includes(searchText) ||
      student.user?.email?.toLowerCase().includes(searchText) ||
      student.department?.toLowerCase().includes(searchText)
    )
  })

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800">
            Students Management
          </h1>

          <p className="mt-1 text-slate-500">
            Manage all registered student profiles.
          </p>
        </div>

        {/* Search */}
        <div className="mb-6 rounded-xl bg-white p-5 shadow-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student ID, name, email or department..."
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 rounded-lg bg-red-100 p-3 text-red-600">
            {error}
          </div>
        )}

        {/* Student Table */}
        <div className="overflow-hidden rounded-xl bg-white shadow-sm">

          {loading ? (
            <p className="p-6 text-slate-500">
              Loading students...
            </p>
          ) : filteredStudents.length === 0 ? (
            <p className="p-6 text-slate-500">
              No students found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">

                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-4">Student ID</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Department</th>
                    <th className="p-4">Semester</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStudents.map((student) => (
                    <tr
                      key={student.id}
                      className="border-t border-slate-100 hover:bg-slate-50"
                    >
                      <td className="p-4 font-medium">
                        {student.student_id || 'N/A'}
                      </td>

                      <td className="p-4">
                        {student.user?.name || 'N/A'}
                      </td>

                      <td className="p-4">
                        {student.user?.email || 'N/A'}
                      </td>

                      <td className="p-4">
                        {student.department || 'N/A'}
                      </td>

                      <td className="p-4">
                        {student.semester || 'N/A'}
                      </td>

                      <td className="p-4">
                        <div className="flex flex-wrap gap-2">

                          {/* View */}
                          <Link
                            to={`/admin/students/${student.id}`}
                            className="rounded-md bg-blue-100 px-3 py-2 text-blue-700 hover:bg-blue-200"
                          >
                            View
                          </Link>

                          {/* Edit */}
                          <Link
                            to={`/admin/students/${student.id}/edit`}
                            className="rounded-md bg-yellow-100 px-3 py-2 text-yellow-700 hover:bg-yellow-200"
                          >
                            Edit
                          </Link>

                          {/* Delete */}
                          <button
                            onClick={() => handleDelete(student.id)}
                            className="rounded-md bg-red-100 px-3 py-2 text-red-700 hover:bg-red-200"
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
          )}

          {/* Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 p-5">

            <p className="text-sm text-slate-500">
              Page {currentPage} of {lastPage}
            </p>

            <div className="flex gap-2">

              <button
                onClick={() => fetchStudents(currentPage - 1)}
                disabled={currentPage === 1 || loading}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                onClick={() => fetchStudents(currentPage + 1)}
                disabled={currentPage === lastPage || loading}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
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
