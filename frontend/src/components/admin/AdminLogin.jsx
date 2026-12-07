import { useState } from 'react'
import { Alert, Button, Card, Form, Spinner } from 'react-bootstrap'
import { Navigate, useNavigate } from 'react-router-dom'
import { adminLogin } from '../../data/api'
import useAdmin from './useAdmin'

function AdminLogin() {
  const { token, login } = useAdmin()
  const navigate = useNavigate()
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (token) return <Navigate to="/admin" replace />

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const result = await adminLogin(credentials.email.trim(), credentials.password)
      login(result.token)
      navigate('/admin', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="admin-login-page">
      <Card className="admin-login-card">
        <Card.Body className="p-4 p-md-5">
          <p className="admin-eyebrow">Portfolio management</p>
          <h1 className="h3 mb-2">Admin sign in</h1>
          <p className="text-secondary mb-4">Sign in with the administrator account already set up for this portfolio.</p>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="adminEmail">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                autoComplete="username"
                required
                value={credentials.email}
                onChange={(event) => setCredentials({ ...credentials, email: event.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-4" controlId="adminPassword">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                autoComplete="current-password"
                required
                value={credentials.password}
                onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
              />
            </Form.Group>
            <Button type="submit" className="w-100" disabled={loading}>
              {loading && <Spinner size="sm" className="me-2" />}
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </main>
  )
}

export default AdminLogin
