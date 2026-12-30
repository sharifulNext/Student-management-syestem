
import { useEffect, useState } from 'react'
import api from '../../services/api'

function Profile() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isEditing, setIsEditing] = useState(false)

  // Image upload states
  const [uploadingImage, setUploadingImage] = useState(false)
  const [imageError, setImageError] = useState('')
  const [imageSuccess, setImageSuccess] = useState('')

  const [formData, setFormData] = useState({
    phone: '',
    date_of_birth: '',
    gender: '',
    address: '',
    department: '',
    semester: '',
  })

  // Fetch student profile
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

  // Handle form changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  // Update student profile
  const handleUpdate = async (e) => {
    e.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    if (
      !formData.semester ||
      Number(formData.semester) < 1 ||
      Number(formData.semester) > 12
    ) {
      setError('Semester must be between 1 and 12.')
      setSaving(false)
      return
    }

    try {
      const response = await api.put('/student/profile', {
        ...formData,
        semester: Number(formData.semester),
      })

      const updatedProfile =
        response.data.student || response.data

      setProfile((prev) => ({
        ...prev,
        ...updatedProfile,
      }))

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

  // Upload profile image
  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    setImageError('')
    setImageSuccess('')

    if (!allowedTypes.includes(file.type)) {
      setImageError('Only JPG, PNG and WEBP images are allowed.')
      event.target.value = ''
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setImageError('Image size must be less than 2 MB.')
      event.target.value = ''
      return
    }

    const data = new FormData()
    data.append('profile_image', file)

    try {
      setUploadingImage(true)

      const response = await api.post(
        '/student/profile/image',
        data
      )

      const imagePath = response.data.profile_image
      const imageUrl = response.data.image_url

      setProfile((prev) => ({
        ...prev,
        profile_image: imagePath,
        image_url: imageUrl,
      }))

      setImageSuccess('Profile image updated successfully!')
    } catch (err) {
      setImageError(
        err.response?.data?.message ||
        'Failed to upload profile image.'
      )
    } finally {
      setUploadingImage(false)
      event.target.value = ''
    }
  }

  // Format date
  const formatDate = (date) => {
    if (!date) return 'Not provided'

    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    })
  }

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm font-medium text-blue-600">
          Loading profile...
        </p>
      </div>
    )
  }

  // Profile not found
  if (!profile) {
    return (
      <div className="rounded-xl bg-red-50 p-6 text-red-600">
        {error || 'Profile not found.'}
      </div>
    )
  }

  // Profile information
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

  const profileImageUrl =
    profile.image_url ||
    (profile.profile_image
      ? `http://127.0.0.1:8001/storage/${profile.profile_image}`
      : 'https://placehold.co/200x200?text=Student')
  return (
    <div className="mx-auto max-w-4xl">

      {/* Main Profile Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              My Profile
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage your personal and academic information.
            </p>
          </div>

          {!isEditing && (
            <button
              type="button"
              onClick={() => {
                setIsEditing(true)
                setError('')
                setSuccess('')
              }}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Edit Profile
            </button>
          )}
        </div>

        {/* Profile Image Section */}
        <div className="mb-8 flex flex-col items-center gap-5 rounded-xl border border-slate-200 bg-slate-50 p-6 sm:flex-row">

          <div className="relative shrink-0">
            <img
              src={profileImageUrl}
              alt="Student Profile"
              onError={(e) => {
                e.currentTarget.onerror = null
                e.currentTarget.src = 'https://placehold.co/200x200?text=Student'
              }}
              className="h-28 w-28 rounded-full border-4 border-white object-cover shadow-md"
            />

            {uploadingImage && (
              <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 text-xs font-medium text-white">
                Uploading...
              </div>
            )}
          </div>

          <div className="text-center sm:text-left">
            <h3 className="text-lg font-bold text-slate-800">
              Profile Picture
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Upload your profile picture.
            </p>

            <p className="mt-1 text-xs text-slate-400">
              JPG, PNG or WEBP. Maximum 2 MB.
            </p>

            <label
              className={`mt-4 inline-flex items-center rounded-lg px-4 py-2 text-sm font-semibold text-white transition ${
                uploadingImage
                  ? 'cursor-not-allowed bg-slate-400'
                  : 'cursor-pointer bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {uploadingImage ? 'Uploading...' : 'Change Photo'}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageUpload}
                disabled={uploadingImage}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Image Messages */}
        {imageError && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
          >
            {imageError}
          </div>
        )}

        {imageSuccess && (
          <div
            role="status"
            className="mb-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
          >
            {imageSuccess}
          </div>
        )}

        {/* General Messages */}
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
          >
            {success}
          </div>
        )}

        {/* Edit Profile Form */}
        {isEditing ? (
          <form onSubmit={handleUpdate} className="space-y-5">

            {[
              {
                name: 'phone',
                label: 'Phone',
                type: 'tel',
              },
              {
                name: 'date_of_birth',
                label: 'Date of Birth',
                type: 'date',
              },
              {
                name: 'department',
                label: 'Department',
                type: 'text',
              },
              {
                name: 'semester',
                label: 'Semester',
                type: 'number',
              },
            ].map((field) => (
              <div key={field.name}>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  {field.label}
                </label>

                <input
                  type={field.type}
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  min={field.name === 'semester' ? 1 : undefined}
                  max={field.name === 'semester' ? 12 : undefined}
                  step={field.name === 'semester' ? 1 : undefined}
                  required={
                    field.name === 'department' ||
                    field.name === 'semester'
                  }
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            ))}

            {/* Gender */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Gender
              </label>

              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* Address */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Address
              </label>

              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows="3"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            {/* Form Buttons */}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsEditing(false)
                  setError('')
                }}
                disabled={saving}
                className="rounded-lg bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          /* Profile Information */
          <div>
            <h2 className="mb-5 text-lg font-bold text-slate-800">
              Personal & Academic Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              {fields.map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                >
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    {label}
                  </p>

                  <p className="mt-2 break-words text-sm font-semibold text-slate-800">
                    {value || 'Not provided'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Profile
