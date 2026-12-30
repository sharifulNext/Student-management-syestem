import { Routes, Route, Navigate } from 'react-router-dom'

import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'

import AdminDashboard from '../pages/admin/Dashboard'
import StudentDashboard from '../pages/student/Dashboard'
import StudentProfile from '../pages/student/Profile'
import AdminStudents from '../pages/admin/Students'
import StudentDetails from '../pages/admin/StudentDetails'
import EditStudent from '../pages/admin/EditStudent'

import ProtectedRoute from '../components/common/ProtectedRoute'

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Admin Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
   <Route
         path="/admin/students"
     element={
    <ProtectedRoute allowedRole="admin">
      <AdminStudents />
    </ProtectedRoute>
  }
/>
   <Route
  path="/admin/students/:id"
  element={
    <ProtectedRoute allowedRole="admin">
      <StudentDetails />
    </ProtectedRoute>
  }
/>
    <Route
      path="/admin/students/:id/edit"
      element={
        <ProtectedRoute allowedRole="admin">
          <EditStudent />
        </ProtectedRoute>
      }
    />

      {/* Student Routes */}
      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute allowedRole="student">
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
        <Route
        path="/student/profile"
        element={
          <ProtectedRoute allowedRole="student">
            <StudentProfile />
          </ProtectedRoute>
        }
      />

      {/* Default Route */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default AppRoutes