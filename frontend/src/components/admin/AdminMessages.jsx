import { useEffect, useState } from 'react'
import { Alert, Button, Card, Modal, Spinner, Table } from 'react-bootstrap'
import { adminApi, formatDate } from '../../data/api'
import useAdmin from './useAdmin'

function AdminMessages() {
  const { notify } = useAdmin()
  const [messages, setMessages] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    adminApi('/contacts')
      .then((result) => { if (active) setMessages(result) })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const toggleRead = async (message) => {
    try {
      const updated = await adminApi(`/contacts/${message._id}`, {
        method: 'PUT', body: JSON.stringify({ isRead: !message.isRead }),
      })
      setMessages((current) => current.map((item) => item._id === updated._id ? updated : item))
      if (selected?._id === updated._id) setSelected(updated)
      notify(updated.isRead ? 'Message marked as read.' : 'Message marked as unread.')
    } catch (requestError) {
      notify(requestError.message, 'danger')
    }
  }

  const deleteMessage = async (message) => {
    if (!window.confirm(`Delete the message from ${message.name}? This cannot be undone.`)) return
    try {
      await adminApi(`/contacts/${message._id}`, { method: 'DELETE' })
      setMessages((current) => current.filter((item) => item._id !== message._id))
      setSelected(null)
      notify('Message deleted.')
    } catch (requestError) {
      notify(requestError.message, 'danger')
    }
  }

  return (
    <div>
      <div className="admin-page-heading"><div><p className="admin-eyebrow">Inbox</p><h1>Contact messages</h1><p>Messages submitted through the public contact form.</p></div></div>
      {error && <Alert variant="danger">{error}</Alert>}
      <Card className="admin-card"><Card.Body className="p-0">
        {loading ? <div className="admin-loading"><Spinner animation="border" /><span>Loading messages...</span></div> : messages.length ? (
          <Table responsive hover className="admin-table mb-0">
            <thead><tr><th>Sender</th><th>Subject</th><th>Submitted</th><th>Status</th><th className="text-end">Actions</th></tr></thead>
            <tbody>{messages.map((message) => (
              <tr key={message._id} className={!message.isRead ? 'admin-message-unread' : ''}>
                <td><strong>{message.name}</strong><small>{message.email}</small></td>
                <td>{message.subject}</td>
                <td>{new Date(message.createdAt).toLocaleString()}</td>
                <td><span className={`admin-status ${message.isRead ? '' : 'admin-status-unread'}`}>{message.isRead ? 'Read' : 'Unread'}</span></td>
                <td className="text-end text-nowrap"><Button size="sm" variant="outline-primary" onClick={() => setSelected(message)}>View</Button><Button size="sm" variant="outline-primary" className="ms-2" onClick={() => toggleRead(message)}>{message.isRead ? 'Mark unread' : 'Mark read'}</Button><Button size="sm" variant="outline-danger" className="ms-2" onClick={() => deleteMessage(message)}>Delete</Button></td>
              </tr>
            ))}</tbody>
          </Table>
        ) : <div className="admin-empty-state"><strong>Inbox is empty</strong><span>New contact form submissions will appear here.</span></div>}
      </Card.Body></Card>

      <Modal show={Boolean(selected)} onHide={() => setSelected(null)} centered className="admin-modal">
        <Modal.Header closeButton><Modal.Title>{selected?.subject || 'Message'}</Modal.Title></Modal.Header>
        <Modal.Body>
          <p className="admin-message-meta"><strong>{selected?.name}</strong><br /><a href={`mailto:${selected?.email}`}>{selected?.email}</a><br />{selected?.createdAt && formatDate(selected.createdAt)}</p>
          <div className="admin-message-body">{selected?.message}</div>
        </Modal.Body>
        <Modal.Footer>
          {selected && <Button variant="outline-primary" onClick={() => toggleRead(selected)}>{selected.isRead ? 'Mark unread' : 'Mark read'}</Button>}
          {selected && <Button variant="outline-danger" onClick={() => deleteMessage(selected)}>Delete message</Button>}
        </Modal.Footer>
      </Modal>
    </div>
  )
}

export default AdminMessages
