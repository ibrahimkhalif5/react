import { useRef, useState } from 'react'
import { Container, Row, Col, Form, Button, Toast, ToastContainer, Spinner } from 'react-bootstrap'
import PageHeader from '../inc/PageHeader'
import { sendContactMessage } from '../../data/api'
import usePortfolioData from '../../hooks/usePortfolioData'
import { getProfile } from '../../data/api'

function Contact() {
  const { data: profile } = usePortfolioData(getProfile, null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState(null)
  const submittingRef = useRef(false)
  const contactDetails = [
    { label: 'Email', value: profile?.email, url: profile?.email ? `mailto:${profile.email}` : '', external: false },
    { label: 'Phone', value: profile?.phone, url: profile?.phone ? `tel:${profile.phone}` : '', external: false },
    { label: 'GitHub', value: profile?.github, url: profile?.github, external: true },
    { label: 'LinkedIn', value: profile?.linkedin, url: profile?.linkedin, external: true },
    { label: 'Portfolio', value: profile?.website, url: profile?.website, external: true },
  ].filter((item) => item.value)

  // Updates the matching field whenever the user types.
  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => ({ ...previous, [name]: '' }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submittingRef.current) return

    const nextErrors = {}
    if (!formData.name.trim()) nextErrors.name = 'Please enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) nextErrors.email = 'Please enter a valid email address.'
    if (!formData.subject.trim()) nextErrors.subject = 'Please enter a subject.'
    if (!formData.message.trim()) nextErrors.message = 'Please enter a message.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    submittingRef.current = true
    setSubmitting(true)
    try {
      await sendContactMessage({
        name: formData.name.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
      })
      setFormData({ name: '', email: '', subject: '', message: '' })
      setErrors({})
      setToast({ variant: 'success', message: "Thank you! Your message has been sent successfully to Ibrahim. I'll get back to you as soon as possible." })
    } catch (error) {
      setToast({ variant: 'danger', message: error.message || 'Sorry, your message could not be sent. Please try again.' })
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  return (
    <section className="page-section">
      <Container>
        <ToastContainer position="top-end" className="p-3 contact-toast-container">
          <Toast
            bg={toast?.variant || 'success'}
            show={Boolean(toast)}
            onClose={() => setToast(null)}
            delay={7000}
            autohide
            role="status"
          >
            <Toast.Header closeButton>
              <strong className="me-auto">{toast?.variant === 'success' ? 'Message sent' : 'Message not sent'}</strong>
            </Toast.Header>
            <Toast.Body className={toast?.variant === 'success' ? 'text-white' : ''}>{toast?.message}</Toast.Body>
          </Toast>
        </ToastContainer>
        <PageHeader title="Contact Me" />

        <h2 className="h1 mb-4">Let's build something useful.</h2>
        <p className="text-secondary mb-5 portfolio-contact-text">{profile?.introduction || ''}</p>

        <Row className="g-4">
          <Col lg={5}>
            <div className="portfolio-panel">
              <h3 className="portfolio-panel-title">Contact Information</h3>
              {contactDetails.map((item) => (
                <div className="contact-item" key={item.label}>
                  <p className="portfolio-panel-label mb-1">{item.label}</p>
                  {item.external ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="portfolio-link"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <a href={item.url} className="portfolio-link">
                      {item.value}
                    </a>
                  )}
                </div>
              ))}

              <div className="d-flex flex-wrap gap-2 mt-4">
                {profile?.email && <a href={`mailto:${profile.email}`} className="btn btn-primary">Get In Touch</a>}
                {profile?.resume && <a href={profile.resume} download className="btn btn-outline-primary">Download Resume</a>}
              </div>
            </div>
          </Col>

          <Col lg={7}>
            <Form onSubmit={handleSubmit} className="portfolio-panel" noValidate>
              <h3 className="portfolio-panel-title">Send a Message</h3>

              <Row className="g-3">
                <Col md={6}>
                  <Form.Group controlId="name">
                    <Form.Label>Name</Form.Label>
                    <Form.Control
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      isInvalid={Boolean(errors.name)}
                    />
                    <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group controlId="email">
                    <Form.Label>Email Address</Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      isInvalid={Boolean(errors.email)}
                    />
                    <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
                  </Form.Group>
                </Col>
                <Col xs={12}>
                  <Form.Group controlId="subject">
                    <Form.Label>Subject</Form.Label>
                    <Form.Control
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      isInvalid={Boolean(errors.subject)}
                    />
                    <Form.Control.Feedback type="invalid">{errors.subject}</Form.Control.Feedback>
                  </Form.Group>
                </Col>
                <Col xs={12}>
                  <Form.Group controlId="message">
                    <Form.Label>Message</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={5}
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      isInvalid={Boolean(errors.message)}
                    />
                    <Form.Control.Feedback type="invalid">{errors.message}</Form.Control.Feedback>
                  </Form.Group>
                </Col>
              </Row>

              <div className="d-grid gap-2 mt-4">
                <Button type="submit" variant="primary" disabled={submitting}>
                  {submitting && <Spinner animation="border" size="sm" className="me-2" aria-hidden="true" />}
                  {submitting ? 'Sending...' : 'Send Message'}
                </Button>
              </div>
            </Form>
          </Col>
        </Row>
      </Container>
    </section>
  )
}

export default Contact
