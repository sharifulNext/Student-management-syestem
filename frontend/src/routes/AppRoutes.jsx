
import { Routes, Route, Navigate } from 'react-router-dom'

import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'

import AdminDashboard from '../pages/admin/Dashboard'
import AdminStudents from '../pages/admin/Students'
import StudentDetails from '../pages/admin/StudentDetails'
import EditStudent from '../pages/admin/EditStudent'

import StudentDashboard from '../pages/student/Dashboard'
import StudentProfile from '../pages/student/Profile'

import ProtectedRoute from '../components/common/ProtectedRoute'
import AdminLayout from '../layouts/AdminLayout'
import AddStudent from '../pages/admin/AddStudent'

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="students/add" element={<AddStudent />} />
        <Route
          index
          element={<Navigate to="/admin/dashboard" replace />}
        />

        <Route path="dashboard" element={<AdminDashboard />} />

        <Route path="students" element={<AdminStudents />} />

        <Route path="students/:id" element={<StudentDetails />} />

        <Route path="students/:id/edit" element={<EditStudent />} />
      </Route>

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

      {/* Default Routes */}
      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />
    </Routes>
  )
}

export default AppRoutes
