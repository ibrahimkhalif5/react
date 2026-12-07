import { useState } from 'react'
import { Button, Nav } from 'react-bootstrap'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import useAdmin from './useAdmin'

const navigation = [
  { label: 'Overview', path: '/admin', end: true, icon: '⌂' },
  { label: 'Profile', path: '/admin/profile', icon: '◉' },
  { label: 'Experience', path: '/admin/experience', icon: '▤' },
  { label: 'Education', path: '/admin/education', icon: '⌑' },
  { label: 'Projects', path: '/admin/projects', icon: '▧' },
  { label: 'Skills', path: '/admin/skills', icon: '✳' },
  { label: 'Services', path: '/admin/services', icon: '◇' },
  { label: 'Exploring', path: '/admin/exploring', icon: '⌕' },
  { label: 'Messages', path: '/admin/messages', icon: '✉' },
]

function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { logout } = useAdmin()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="admin-shell">
      <header className="admin-mobile-header">
        <strong>Portfolio Admin</strong>
        <Button variant="outline-light" size="sm" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen}>
          {menuOpen ? 'Close menu' : 'Menu'}
        </Button>
      </header>
      <aside className={`admin-sidebar ${menuOpen ? 'admin-sidebar-open' : ''}`}>
        <div className="admin-sidebar-brand">
          <span className="admin-brand-mark">IA</span>
          <div><strong>Portfolio Admin</strong><small>Content management</small></div>
        </div>
        <Nav className="admin-nav flex-column">
          {navigation.map((item) => (
            <Nav.Link
              as={NavLink}
              to={item.path}
              end={item.end}
              key={item.path}
              onClick={() => setMenuOpen(false)}
            >
              <span className="admin-nav-icon" aria-hidden="true">{item.icon}</span>
              {item.label}
            </Nav.Link>
          ))}
        </Nav>
        <Button variant="link" className="admin-logout" onClick={handleLogout}>↪ &nbsp;Sign out</Button>
      </aside>
      <main className="admin-main"><Outlet /></main>
    </div>
  )
}

export default AdminLayout
