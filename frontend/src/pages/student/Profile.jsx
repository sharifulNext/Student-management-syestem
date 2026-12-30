
import { useEffect, useState } from 'react'
import api from '../../services/api'

function Profile() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isEditing, setIsEditing] = useState(false)

  const [formData, setFormData] = useState({
    phone: '',
    date_of_birth: '',
    gender: '',
    address: '',
    department: '',
    semester: '',
  })

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/student/profile')
        const data = response.data.student || response.data

        setProfile(data)
        setFormData({
          phone: data.phone || '',
          date_of_birth: data.date_of_birth?.slice(0, 10) || '',
          gender: data.gender || '',
          address: data.address || '',
          department: data.department || '',
          semester: data.semester || '',
        })
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load profile.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await api.put('/student/profile', {
        ...formData,
        semester: Number(formData.semester),
      })

      const updatedProfile =
        response.data.student || response.data

      setProfile(updatedProfile)
      setIsEditing(false)
      setSuccess('Profile updated successfully!')
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to update profile.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="p-8">Loading profile...</p>
  }

  if (!profile) {
    return <p className="p-8 text-red-600">{error || 'Profile not found.'}</p>
  }

  const formatDate = (date) => {
    if (!date) return 'Not provided'

    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    })
  }

  const fields = [
    ['Student ID', profile.student_id],
    ['Phone', profile.phone],
    ['Date of Birth', formatDate(profile.date_of_birth)],
    ['Gender', profile.gender],
    ['Department', profile.department],
    ['Semester', profile.semester],
    ['Enrollment Date', formatDate(profile.enrollment_date)],
    ['Address', profile.address],
  ]

  return (
    <main className="min-h-screen bg-slate-100 p-8">
      <div className="mx-auto max-w-4xl rounded-xl bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-800">
            My Profile
          </h1>

          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              Edit Profile
            </button>
          )}
        </div>

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-600">
            {error}
          </p>
        )}

        {success && (
          <p className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
            {success}
          </p>
        )}

        {isEditing ? (
          <form onSubmit={handleUpdate} className="space-y-5">
            {[
              { name: 'phone', label: 'Phone', type: 'tel' },
              { name: 'date_of_birth', label: 'Date of Birth', type: 'date' },
              { name: 'department', label: 'Department', type: 'text' },
              { name: 'semester', label: 'Semester', type: 'number' },
            ].map((field) => (
              <div key={field.name}>
                <label className="mb-2 block text-sm font-medium">
                  {field.label}
                </label>

                <input
                  type={field.type}
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  min={field.name === 'semester' ? 1 : undefined}
                  max={field.name === 'semester' ? 12 : undefined}
                  required={field.name === 'department' || field.name === 'semester'}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>
            ))}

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
                <option value="">Select gender</option>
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

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-2 text-white disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsEditing(false)
                  setError('')
                }}
                className="rounded-lg bg-slate-200 px-5 py-2 text-slate-700"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            {fields.map(([label, value]) => (
              <div key={label}>
                <p className="text-sm text-slate-500">{label}</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {value || 'Not provided'}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

export default Profile
