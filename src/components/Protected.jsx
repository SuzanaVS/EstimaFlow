import { Navigate } from 'react-router-dom'
import { useAuth } from '../store/useAuth.js'

export default function Protected({ children }){
  const user = useAuth(s => s.user)
  if (!user) return <Navigate to="/login" replace />
  return children
}
