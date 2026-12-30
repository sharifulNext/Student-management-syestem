import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../../services/api'

// Minimal inline SVG icons (no extra dependencies needed)
const Icons = {
  ArrowLeft: () => (
    <svg className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
    </svg>
  ),
  Alert: () => (
    <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
    </svg>
  ),
  Save: () => (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  ),
  Spinner: () => (
    <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  ),
}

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
    return (
      <main className="min-h-screen bg-slate-50/80 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-6 w-36 animate-pulse rounded-lg bg-slate-200" />
              <div className="h-3.5 w-52 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="h-10 w-24 animate-pulse rounded-xl bg-slate-200" />
          </div>

          <div className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <div className="h-3.5 w-24 animate-pulse rounded bg-slate-200" />
                  <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <div className="h-3.5 w-20 animate-pulse rounded bg-slate-200" />
              <div className="h-24 w-full animate-pulse rounded-xl bg-slate-100" />
            </div>
            <div className="flex gap-3 pt-2">
              <div className="h-11 w-36 animate-pulse rounded-xl bg-slate-200" />
              <div className="h-11 w-24 animate-pulse rounded-xl bg-slate-100" />
            </div>
          </div>
        </div>
      </main>
    )
  }

  if (error && !formData.department) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50/80 p-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-500/15">
            <Icons.Alert />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Unable to load student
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

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10'

  const labelClass = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500'

  return (
    <main className="min-h-screen bg-slate-50/80 p-4 text-slate-900 antialiased sm:p-6 lg:p-8">
      <div className="mx-auto max-w-3xl">
        {/* Top Bar / Breadcrumb Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <Link to="/admin/students" className="transition hover:text-indigo-600">
                Students
              </Link>
              <span>/</span>
              <span className="text-slate-600">Edit Student</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Edit Student
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              Update student contact details and academic information
            </p>
          </div>

          <Link
            to="/admin/students"
            className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
          >
            <Icons.ArrowLeft />
            <span>Back</span>
          </Link>
        </div>

        {/* Form Validation Error Alert */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50/80 px-4 py-3.5 text-sm font-medium text-red-700"
          >
            <Icons.Alert />
            <span>{error}</span>
          </div>
        )}

        {/* Edit Form Card */}
        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
        >
          <div className="border-b border-slate-100 px-6 py-5 sm:px-8">
            <h2 className="text-base font-bold text-slate-900">
              Student Information
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Fields marked with <span className="text-red-500">*</span> are required.
            </p>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            {/* Academic Info */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Department <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  required
                  placeholder="e.g. CSE"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Semester <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="semester"
                  min="1"
                  max="12"
                  value={formData.semester}
                  onChange={handleChange}
                  required
                  placeholder="1 - 12"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="border-t border-slate-100 pt-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Phone</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="e.g. 01XXXXXXXXX"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Date of Birth</label>
                  <input
                    type="date"
                    name="date_of_birth"
                    value={formData.date_of_birth}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>Address</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Enter full address"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card Footer Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4 sm:px-8">
            <Link
              to="/admin/students"
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all hover:bg-indigo-700 hover:shadow-md hover:shadow-indigo-600/25 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Icons.Spinner />
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <Icons.Save />
                  <span>Update Student</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}

export default EditStudent