
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

function Students() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const fetchStudents = async () => {
  try {
    setLoading(true)
    setError('')

    const response = await api.get('/students')

    const studentList = response.data.students?.data || []

    setStudents(studentList)
  } catch (err) {
    console.error('Failed to load students:', err)

    setError(
      err.response?.data?.message || 'Failed to load students.'
    )
  } finally {
    setLoading(false)
  }
}

  useEffect(() => {
    fetchStudents()
  }, [])

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this student profile?'
    )

    if (!confirmed) return

    try {
      await api.delete(`/students/${id}`)

      setStudents((previous) =>
        previous.filter((student) => student.id !== id)
      )
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to delete student.'
      )
    }
  }

  const filteredStudents = students.filter((student) => {
    const searchText = search.toLowerCase()

    return (
      student.student_id?.toLowerCase().includes(searchText) ||
      student.user?.name?.toLowerCase().includes(searchText) ||
      student.department?.toLowerCase().includes(searchText)
    )
  })

  return (
    <main className="min-h-screen bg-slate-100 p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800">
            Students Management
          </h1>
          <p className="mt-1 text-slate-500">
            Manage all registered student profiles.
          </p>
        </div>

        <div className="mb-6 rounded-xl bg-white p-5 shadow-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student ID, name or department..."
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          />
        </div>

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-600">
            {error}
          </p>
        )}

        <div className="overflow-hidden rounded-xl bg-white shadow-sm">
          {loading ? (
            <p className="p-6 text-slate-500">Loading students...</p>
          ) : filteredStudents.length === 0 ? (
            <p className="p-6 text-slate-500">No students found.</p>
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
                        {student.student_id}
                      </td>

                      <td className="p-4">
                        {student.user?.name || 'N/A'}
                      </td>

                      <td className="p-4">
                        {student.user?.email || 'N/A'}
                      </td>

                      <td className="p-4">
                        {student.department}
                      </td>

                      <td className="p-4">
                        {student.semester}
                      </td>

                      <td className="p-4">
                        <div className="flex gap-2">
                          <Link
                            to={`/admin/students/${student.id}`}
                            className="rounded-md bg-blue-100 px-3 py-2 text-blue-700 hover:bg-blue-200"
                          >
                            View
                          </Link>
                           <Link
                                    to={`/admin/students/${student.id}/edit`}
                                    className="rounded-md bg-yellow-100 px-3 py-2 text-yellow-700 hover:bg-yellow-200"
                                    >
                                    Edit
                               </Link>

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
        </div>
      </div>
    </main>
  )
}

export default Students
