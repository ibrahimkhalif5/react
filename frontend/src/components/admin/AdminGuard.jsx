import { useEffect, useState } from 'react'
import { Spinner } from 'react-bootstrap'
import { Navigate, Outlet } from 'react-router-dom'
import { adminApi } from '../../data/api'
import useAdmin from './useAdmin'

function AdminGuard() {
  const { token, logout } = useAdmin()
  const [verifiedToken, setVerifiedToken] = useState(null)
  const [authorized, setAuthorized] = useState(false)

  useEffect(() => {
    if (!token) return undefined
    let active = true
    adminApi('/admin/dashboard')
      .then(() => {
        if (active) {
          setVerifiedToken(token)
          setAuthorized(true)
        }
      })
      .catch(() => {
        if (active) {
          logout()
          setVerifiedToken(token)
          setAuthorized(false)
        }
      })
    return () => { active = false }
  }, [token, logout])

  if (!token) return <Navigate to="/admin/login" replace />
  if (verifiedToken !== token || !authorized) {
    return <div className="admin-loading"><Spinner animation="border" role="status" /><span>Checking access...</span></div>
  }
  return <Outlet />
}

export default AdminGuard
