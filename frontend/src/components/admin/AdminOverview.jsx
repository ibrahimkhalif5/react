import { useEffect, useState } from 'react'
import { Alert, Card, Col, Row, Spinner, Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { adminApi, formatDate } from '../../data/api'

const countCards = [
  ['projects', 'Projects'],
  ['experience', 'Experience'],
  ['education', 'Education'],
  ['skills', 'Skills'],
  ['services', 'Services'],
  ['messages', 'Messages'],
]

function AdminOverview() {
  const [dashboard, setDashboard] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminApi('/admin/dashboard')
      .then(setDashboard)
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <div className="admin-page-heading">
        <div><p className="admin-eyebrow">Workspace</p><h1>Overview</h1><p>Manage your portfolio content and messages.</p></div>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      {loading ? <div className="admin-loading"><Spinner animation="border" /><span>Loading dashboard...</span></div> : (
        <Row className="g-3 mb-4">
          {countCards.map(([key, label]) => (
            <Col xs={6} xl={4} key={key}>
              <Card className="admin-stat-card h-100"><Card.Body>
                <span>{label}</span><strong>{dashboard?.counts?.[key] ?? 0}</strong>
              </Card.Body></Card>
            </Col>
          ))}
        </Row>
      )}

      <Card className="admin-card">
        <Card.Header className="d-flex justify-content-between align-items-center">
          <div><h2 className="h5 mb-1">Recent messages</h2><p className="mb-0">Latest messages from your contact form.</p></div>
          <Link to="/admin/messages" className="admin-text-link">View all</Link>
        </Card.Header>
        <Card.Body className="p-0">
          {dashboard?.recentMessages?.length ? (
            <Table responsive hover className="admin-table mb-0">
              <thead><tr><th>Sender</th><th>Subject</th><th>Received</th><th>Status</th></tr></thead>
              <tbody>{dashboard.recentMessages.map((message) => (
                <tr key={message._id}>
                  <td><strong>{message.name}</strong><small>{message.email}</small></td>
                  <td>{message.subject}</td>
                  <td>{formatDate(message.createdAt)}</td>
                  <td><span className={`admin-status ${message.isRead ? '' : 'admin-status-unread'}`}>{message.isRead ? 'Read' : 'Unread'}</span></td>
                </tr>
              ))}</tbody>
            </Table>
          ) : <div className="admin-empty-state">No contact messages yet.</div>}
        </Card.Body>
      </Card>
    </div>
  )
}

export default AdminOverview
