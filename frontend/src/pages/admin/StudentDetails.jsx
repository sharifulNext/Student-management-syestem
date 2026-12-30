
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../../services/api'

function StudentDetails() {
  const { id } = useParams()

  const [student, setStudent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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
    return <p className="p-8 text-slate-500">Loading student details...</p>
  }

  if (error) {
    return (
      <div className="p-8">
        <p className="mb-4 text-red-600">{error}</p>
        <Link to="/admin/students" className="text-blue-600">
          Back to Students
        </Link>
      </div>
    )
  }

  if (!student) return null

  const details = [
    ['Student ID', student.student_id],
    ['Name', student.user?.name],
    ['Email', student.user?.email],
    ['Phone', student.phone],
    ['Date of Birth', student.date_of_birth],
    ['Gender', student.gender],
    ['Address', student.address],
    ['Department', student.department],
    ['Semester', student.semester],
    ['Enrollment Date', student.enrollment_date],
  ]

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Student Details
            </h1>
            <p className="mt-1 text-slate-500">
              Complete student information
            </p>
          </div>

          <Link
            to="/admin/students"
            className="rounded-lg bg-slate-700 px-4 py-2 text-white hover:bg-slate-800"
          >
            Back
          </Link>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-6 border-b border-slate-200 pb-5">
            <h2 className="text-xl font-bold text-slate-800">
              {student.user?.name || 'Student'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {student.student_id || 'No Student ID'}
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {details.map(([label, value]) => (
              <div key={label}>
                <p className="text-sm text-slate-500">{label}</p>
                <p className="mt-1 font-medium text-slate-800">
                  {value || 'Not provided'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}

export default StudentDetails
