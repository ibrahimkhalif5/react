import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Navbar from './components/inc/Navbar'
import Footer from './components/inc/Footer'
import Home from './components/pages/Home'
import About from './components/pages/About'
import Experience from './components/pages/Experience'
import Education from './components/pages/Education'
import Skills from './components/pages/Skills'
import Projects from './components/pages/Projects'
import Services from './components/pages/Services'
import Exploring from './components/pages/Exploring'
import Contact from './components/pages/Contact'
import Resume from './components/pages/Resume'
import AdminProvider from './components/admin/AdminProvider'
import AdminLogin from './components/admin/AdminLogin'
import AdminGuard from './components/admin/AdminGuard'
import AdminLayout from './components/admin/AdminLayout'
import AdminOverview from './components/admin/AdminOverview'
import ProfileManager from './components/admin/ProfileManager'
import ResourceManager from './components/admin/ResourceManager'
import AdminMessages from './components/admin/AdminMessages'
import './components/admin/admin.css'

// Scrolls back to the top whenever the route (page) changes.
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function App() {
  return <AdminProvider><AppRoutes /></AdminProvider>
}

function AppRoutes() {
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')

  return (
    <div className="d-flex flex-column min-vh-100">
      {!isAdmin && <Navbar />}
      <ScrollToTop />
      <main className="flex-grow-1">
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route element={<AdminGuard />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminOverview />} />
              <Route path="profile" element={<ProfileManager />} />
              <Route path="experience" element={<ResourceManager resource="experience" />} />
              <Route path="education" element={<ResourceManager resource="education" />} />
              <Route path="projects" element={<ResourceManager resource="projects" />} />
              <Route path="skills" element={<ResourceManager resource="skills" />} />
              <Route path="services" element={<ResourceManager resource="services" />} />
              <Route path="exploring" element={<ResourceManager resource="exploring" />} />
              <Route path="messages" element={<AdminMessages />} />
            </Route>
          </Route>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/experience" element={<Experience />} />
          <Route path="/services" element={<Services />} />
          <Route path="/education" element={<Education />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/exploring" element={<Exploring />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/resume" element={<Resume />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isAdmin && <Footer />}
    </div>
  )
}

export default App
