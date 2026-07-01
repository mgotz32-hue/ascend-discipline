import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Dashboard from './pages/Dashboard'
import Checklist from './pages/Checklist'
import TrainingCalendar from './pages/TrainingCalendar'
import TrainingData from './pages/TrainingData'
import FocusTimer from './pages/FocusTimer'
import YearOverview from './pages/YearOverview'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/check" element={<ProtectedRoute><Checklist /></ProtectedRoute>} />
          <Route path="/plan" element={<ProtectedRoute><TrainingCalendar /></ProtectedRoute>} />
          <Route path="/daten" element={<ProtectedRoute><TrainingData /></ProtectedRoute>} />
          <Route path="/fokus" element={<ProtectedRoute><FocusTimer /></ProtectedRoute>} />
          <Route path="/jahr" element={<ProtectedRoute><YearOverview /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
