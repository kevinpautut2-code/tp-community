import { Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { isAdmin } from '../utils/userHelpers'

export default function AdminRoute({ children }) {
  const { token, user } = useSelector((s) => s.auth)

  if (!token) return <Navigate to="/login" replace />
  if (!isAdmin(user)) return <Navigate to="/dashboard" replace />

  return children
}