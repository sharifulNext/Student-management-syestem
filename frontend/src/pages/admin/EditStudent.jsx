
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../../services/api'

function EditStudent() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    phone: '',
    date_of_birth: '',
    gender: '',
    address: '',
    department: '',
    semester: '',
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const response = await api.get(`/students/${id}`)
        const student = response.data.student || response.data

        setFormData({
          phone: student.phone || '',
          date_of_birth: student.date_of_birth
            ? student.date_of_birth.slice(0, 10)
            : '',
          gender: student.gender || '',
          address: student.address || '',
          department: student.department || '',
          semester: student.semester ?? '',
        })
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load student.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchStudent()
  }, [id])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)

    try {
      await api.put(`/students/${id}`, {
        ...formData,
        semester: Number(formData.semester),
      })

      navigate(`/admin/students/${id}`)
    } catch (err) {
      const validationErrors = err.response?.data?.errors

      setError(
        validationErrors
          ? Object.values(validationErrors).flat().join(' ')
          : err.response?.data?.message || 'Failed to update student.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="p-8 text-slate-500">Loading student...</p>
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-800">
            Edit Student
          </h1>

          <Link
            to="/admin/students"
            className="rounded-lg bg-slate-700 px-4 py-2 text-white hover:bg-slate-800"
          >
            Back
          </Link>
        </div>

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-600">
            {error}
          </p>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl bg-white p-6 shadow-sm"
        >
          <div>
            <label className="mb-2 block text-sm font-medium">
              Phone
            </label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Date of Birth
            </label>
            <input
              type="date"
              name="date_of_birth"
              value={formData.date_of_birth}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Gender
            </label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-4 py-3"
            >
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Address
            </label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows="3"
              className="w-full rounded-lg border border-slate-300 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Department
            </label>
            <input
              type="text"
              name="department"
              value={formData.department}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Semester
            </label>
            <input
              type="number"
              name="semester"
              min="1"
              max="12"
              value={formData.semester}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'Updating...' : 'Update Student'}
            </button>

            <Link
              to="/admin/students"
              className="rounded-lg bg-slate-200 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-300"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </main>
  )
}

export default EditStudent
