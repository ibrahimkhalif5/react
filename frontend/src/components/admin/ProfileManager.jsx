import { useEffect, useRef, useState } from 'react'
import { Alert, Button, Card, Col, Form, Row, Spinner } from 'react-bootstrap'
import { adminApi, publicFileUrl, uploadAdminFile } from '../../data/api'
import useAdmin from './useAdmin'

const asLines = (items) => Array.isArray(items) ? items.join('\n') : ''

function ProfileManager() {
  const { notify } = useAdmin()
  const [profile, setProfile] = useState(null)
  const [values, setValues] = useState({})
  const [files, setFiles] = useState({})
  const [previews, setPreviews] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const previewsRef = useRef(previews)
  useEffect(() => { previewsRef.current = previews }, [previews])

  useEffect(() => {
    let active = true
    adminApi('/profile')
      .then((result) => {
        if (!active) return
        setProfile(result)
        setValues({
          fullName: result.fullName || '', displayName: result.displayName || '', headline: result.headline || '',
          tagline: result.tagline || '', introduction: result.introduction || '', biography: asLines(result.biography),
          location: result.location || '', phone: result.phone || '', email: result.email || '', github: result.github || '',
          linkedin: result.linkedin || '', website: result.website || '', openTo: asLines(result.openTo),
          interests: asLines(result.interests), currently: (result.currently || []).map((item) => `${item.label || ''} | ${item.title || ''} | ${item.place || ''}`).join('\n'),
        })
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  useEffect(() => () => Object.values(previewsRef.current).forEach((url) => url && URL.revokeObjectURL(url)), [])

  const change = (event) => setValues((previous) => ({ ...previous, [event.target.name]: event.target.value }))
  const chooseFile = (field, file) => {
    if (previews[field]) URL.revokeObjectURL(previews[field])
    setFiles((previous) => ({ ...previous, [field]: file || null }))
    setPreviews((previous) => ({ ...previous, [field]: file ? URL.createObjectURL(file) : '' }))
  }

  const save = async (event) => {
    event.preventDefault()
    if (!values.fullName.trim()) {
      setError('Full name is required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const payload = {
        ...values,
        profileImage: profile?.profileImage || '',
        resume: profile?.resume || '',
        biography: values.biography.split('\n').map((item) => item.trim()).filter(Boolean),
        openTo: values.openTo.split('\n').map((item) => item.trim()).filter(Boolean),
        interests: values.interests.split('\n').map((item) => item.trim()).filter(Boolean),
        currently: values.currently.split('\n').map((line) => {
          const [label = '', title = '', place = ''] = line.split('|').map((item) => item.trim())
          return { label, title, place }
        }).filter((item) => item.label || item.title || item.place),
      }
      if (files.profileImage) payload.profileImage = (await uploadAdminFile(files.profileImage)).url
      if (files.resume) payload.resume = (await uploadAdminFile(files.resume)).url
      const updated = await adminApi('/profile', { method: 'PUT', body: JSON.stringify(payload) })
      setProfile(updated)
      setFiles({})
      Object.values(previews).forEach((url) => url && URL.revokeObjectURL(url))
      setPreviews({})
      notify('Profile details updated.')
    } catch (requestError) {
      setError(requestError.message)
      notify(requestError.message, 'danger')
    } finally {
      setSaving(false)
    }
  }

  const input = (name, label, type = 'text', options = {}) => (
    <Form.Group className={options.wide ? 'admin-form-wide' : ''} controlId={`profile-${name}`}>
      <Form.Label>{label}</Form.Label>
      <Form.Control type={type} name={name} value={values[name] || ''} onChange={change} required={options.required} as={options.as} rows={options.rows} />
    </Form.Group>
  )

  const fileField = (name, label, accept, url) => (
    <Form.Group>
      <Form.Label>{label}</Form.Label>
      <Form.Control type="file" accept={accept} onChange={(event) => chooseFile(name, event.target.files?.[0])} />
      {(previews[name] || url) && (
        <div className="admin-profile-file-preview">
          {name === 'resume' ? <a href={previews[name] || publicFileUrl(url)} target="_blank" rel="noreferrer">Preview resume PDF</a> : <img src={previews[name] || publicFileUrl(url)} alt="Profile photograph preview" />}
          <Button type="button" size="sm" variant="outline-danger" onClick={() => { setProfile((old) => ({ ...old, [name]: '' })); chooseFile(name, null) }}>Remove from profile</Button>
        </div>
      )}
      <Form.Text>Uploads are validated and stored as files, not in MongoDB.</Form.Text>
    </Form.Group>
  )

  if (loading) return <div className="admin-loading"><Spinner animation="border" /><span>Loading profile...</span></div>

  return (
    <div>
      <div className="admin-page-heading"><div><p className="admin-eyebrow">Public content</p><h1>Profile</h1><p>Update the details shown across your portfolio.</p></div></div>
      {error && <Alert variant="danger">{error}</Alert>}
      <Form onSubmit={save}>
        <Card className="admin-card mb-3"><Card.Header><h2 className="h5 mb-0">Personal details</h2></Card.Header><Card.Body>
          <div className="admin-form-grid">
            {input('fullName', 'Full name', 'text', { required: true })}
            {input('displayName', 'Display name')}
            {input('headline', 'Professional headline')}
            {input('tagline', 'Homepage tagline')}
            {input('location', 'Location')}
            {input('phone', 'Phone', 'tel')}
            {input('email', 'Email', 'email')}
            {input('github', 'GitHub URL', 'url')}
            {input('linkedin', 'LinkedIn URL', 'url')}
            {input('website', 'Portfolio URL', 'url')}
            {input('introduction', 'Introduction', 'text', { as: 'textarea', rows: 3, wide: true })}
            {input('biography', 'Biography paragraphs', 'text', { as: 'textarea', rows: 6, wide: true })}
            {input('openTo', 'Roles you are open to', 'text', { as: 'textarea', rows: 3 })}
            {input('interests', 'Technical interests', 'text', { as: 'textarea', rows: 3 })}
            <Form.Group><Form.Label>Currently</Form.Label><Form.Control as="textarea" rows={3} name="currently" value={values.currently || ''} onChange={change} /><Form.Text>One entry per line in the format: label | title | place</Form.Text></Form.Group>
          </div>
        </Card.Body></Card>
        <Card className="admin-card mb-3"><Card.Header><h2 className="h5 mb-0">Profile files</h2></Card.Header><Card.Body>
          <Row className="g-4"><Col md={6}>{fileField('profileImage', 'Profile photograph', 'image/jpeg,image/png,image/webp,image/gif', profile?.profileImage)}</Col><Col md={6}>{fileField('resume', 'Resume / CV (PDF)', 'application/pdf', profile?.resume)}</Col></Row>
        </Card.Body></Card>
        <Button type="submit" disabled={saving}>{saving && <Spinner size="sm" className="me-2" />}{saving ? 'Saving...' : 'Save profile'}</Button>
      </Form>
    </div>
  )
}

export default ProfileManager
