import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

function Dashboard() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/student/profile')
        setProfile(response.data.student || response.data)
      } catch (err) {
        if (err.response?.status === 404) {
          setError('You have not created your student profile yet.')
        } else {
          setError('Failed to load profile.')
        }
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [])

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
      <header className="flex items-center justify-between bg-white px-8 py-5 shadow-sm">
        <h1 className="text-xl font-bold text-blue-700">
          Smart Student Management
        </h1>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="font-semibold text-slate-800">
              {user?.name}
            </p>
            <p className="text-xs text-slate-500">Student</p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-500 px-4 py-2 text-white hover:bg-red-600"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="p-8">
        <h2 className="mb-2 text-2xl font-bold text-slate-800">
          Student Dashboard
        </h2>

        <p className="mb-8 text-slate-500">
          Welcome back, {user?.name}!
        </p>
        <button
       onClick={() => navigate('/student/profile')}
      className="mb-6 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
       > 
            View My Profile
      </button>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-lg font-bold text-slate-800">
            My Profile
          </h3>

          {loading ? (
            <p className="text-slate-500">Loading profile...</p>
          ) : error ? (
            <div className="rounded-lg bg-yellow-50 p-4 text-yellow-700">
              {error}
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-sm text-slate-500">Student ID</p>
                <p className="font-semibold">{profile?.student_id}</p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Department</p>
                <p className="font-semibold">{profile?.department}</p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Semester</p>
                <p className="font-semibold">{profile?.semester}</p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Phone</p>
                <p className="font-semibold">{profile?.phone || 'Not provided'}</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default Dashboard