import { Navigate } from 'react-router-dom'
import { isHrAdmin } from '../lib/jwt'

export function AdminRoute({ children }: { children: React.ReactNode }) {
  if (!isHrAdmin()) {
    return <Navigate to="/" replace />
  }
  return <>{children}</>
}
