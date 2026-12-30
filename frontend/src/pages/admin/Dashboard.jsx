
import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

function Dashboard() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const [students, setStudents] = useState([])
  const [totalStudents, setTotalStudents] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch students from Laravel API
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await api.get('/students')

        const studentList = response.data.students?.data || []
          
        setStudents(studentList)

        // Laravel pagination total
        setTotalStudents(
          response.data.meta?.total ?? studentList.length
        )
      } catch (err) {
        console.error('Failed to fetch students:', err)

        setError(
          err.response?.data?.message ||
          'Failed to load students.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchStudents()
  }, [])

  // Logout
  const handleLogout = async () => {
    try {
      await api.post('/logout')
    } catch (err) {
      console.error('Logout failed:', err)
    } finally {
      logout()
      navigate('/login')
    }
  }

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Navbar */}
      <header className="flex flex-wrap items-center justify-between gap-4 bg-white px-8 py-5 shadow-sm">
        <h1 className="text-xl font-bold text-blue-700">
          Smart Student Management
        </h1>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="font-semibold text-slate-800">
              {user?.name || 'Admin'}
            </p>

            <p className="text-xs text-slate-500">
              Administrator
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-500 px-4 py-2 text-white transition hover:bg-red-600"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-8">

        {/* Dashboard Heading */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              Dashboard Overview
            </h2>

            <p className="mt-2 text-slate-500">
              Welcome back, {user?.name || 'Admin'}!
            </p>
          </div>

          <Link
            to="/admin/students"
            className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            Manage Students
          </Link>
        </div>

        {/* Statistics */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {/* Total Students */}
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">
              Total Students
            </p>

            <h3 className="mt-3 text-3xl font-bold text-blue-600">
              {loading ? '...' : totalStudents}
            </h3>
          </div>

          {/* Admin Account */}
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">
              Admin Account
            </p>

            <h3 className="mt-3 text-xl font-bold text-green-600">
              Active
            </h3>
          </div>

          {/* Role */}
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">
              Your Role
            </p>

            <h3 className="mt-3 text-xl font-bold text-purple-600">
              Administrator
            </h3>
          </div>

        </div>

        {/* Recent Students */}
        <div className="mt-8 overflow-hidden rounded-xl bg-white shadow-sm">

          <div className="flex items-center justify-between border-b border-slate-200 p-6">
            <h3 className="text-lg font-bold text-slate-800">
              Recent Students
            </h3>

            <Link
              to="/admin/students"
              className="text-sm font-semibold text-blue-600 hover:underline"
            >
              View All
            </Link>
          </div>

          {loading ? (
            <p className="p-6 text-slate-500">
              Loading students...
            </p>
          ) : error ? (
            <p className="p-6 text-red-600">
              {error}
            </p>
          ) : students.length === 0 ? (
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
                    <th className="p-4">Department</th>
                    <th className="p-4">Semester</th>
                  </tr>
                </thead>

                <tbody>
                  {students.slice(0, 5).map((student) => (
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
                        {student.department || 'N/A'}
                      </td>

                      <td className="p-4">
                        {student.semester || 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

        </div>

      </main>
    </div>
  )
}

export default Dashboard
