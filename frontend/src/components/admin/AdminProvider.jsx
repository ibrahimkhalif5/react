import { useCallback, useMemo, useState } from 'react'
import { Toast, ToastContainer } from 'react-bootstrap'
import AdminContext from './adminContext'

function AdminProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem('portfolio-admin-token'))
  const [notice, setNotice] = useState(null)

  const login = useCallback((value) => {
    sessionStorage.setItem('portfolio-admin-token', value)
    setToken(value)
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem('portfolio-admin-token')
    setToken(null)
  }, [])

  const notify = useCallback((message, variant = 'success') => {
    setNotice({ message, variant, id: Date.now() })
  }, [])

  const value = useMemo(() => ({ token, login, logout, notify }), [token, login, logout, notify])

  return (
    <AdminContext.Provider value={value}>
      {children}
      <ToastContainer position="top-end" className="p-3 admin-toast-container">
        <Toast
          key={notice?.id}
          bg={notice?.variant || 'success'}
          show={Boolean(notice)}
          onClose={() => setNotice(null)}
          delay={5000}
          autohide
        >
          <Toast.Header><strong className="me-auto">{notice?.variant === 'danger' ? 'Something went wrong' : 'Saved'}</strong></Toast.Header>
          <Toast.Body className="text-white">{notice?.message}</Toast.Body>
        </Toast>
      </ToastContainer>
    </AdminContext.Provider>
  )
}

export default AdminProvider
