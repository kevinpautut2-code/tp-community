import { Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { isPremium } from '../utils/userHelpers'

export default function PremiumRoute({ children }) {
  const { token, user } = useSelector((s) => s.auth)

  if (!token) return <Navigate to="/login" replace />
  if (!isPremium(user)) return <Navigate to="/premium" replace />

  return children
}