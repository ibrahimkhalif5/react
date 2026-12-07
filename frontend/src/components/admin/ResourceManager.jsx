import { useEffect, useMemo, useRef, useState } from 'react'
import { Alert, Button, Card, Form, Modal, Spinner, Table } from 'react-bootstrap'
import { adminApi, mediaUrl, uploadAdminFile } from '../../data/api'
import useAdmin from './useAdmin'
import { resourceConfig } from './resourceConfig'

const toInputDate = (value) => value ? new Date(value).toISOString().slice(0, 10) : ''
const toDisplayValue = (value) => {
  if (value === null || value === undefined || value === '') return 'Not set'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (Array.isArray(value)) return value.join(', ') || 'Not set'
  return String(value)
}

function ResourceManager({ resource }) {
  const config = resourceConfig[resource]
  const { notify } = useAdmin()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [values, setValues] = useState({})
  const [selectedFiles, setSelectedFiles] = useState({})
  const [previews, setPreviews] = useState({})
  const [invalid, setInvalid] = useState({})
  const [reloadKey, setReloadKey] = useState(0)
  const previewsRef = useRef(previews)

  useEffect(() => { previewsRef.current = previews }, [previews])
  useEffect(() => {
    let active = true
    adminApi(config.adminEndpoint)
      .then((result) => { if (active) { setRecords(result); setError('') } })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [config.adminEndpoint, reloadKey])
  useEffect(() => () => Object.values(previewsRef.current).flat().forEach((url) => url && URL.revokeObjectURL(url)), [])

  const initialValues = useMemo(() => Object.fromEntries(config.fields.map((field) => {
    if (field.type === 'checkbox') return [field.name, field.name === 'isActive' ? true : false]
    if (field.type === 'files' || field.type === 'list') return [field.name, []]
    if (field.type === 'number') return [field.name, 0]
    return [field.name, '']
  })), [config])

  const openCreate = () => {
    setEditing({})
    setValues(initialValues)
    setSelectedFiles({})
    setPreviews({})
    setInvalid({})
  }

  const openEdit = (record) => {
    const formValues = { ...initialValues }
    for (const field of config.fields) {
      const value = record[field.name]
      if (field.type === 'list') formValues[field.name] = Array.isArray(value) ? value.join('\n') : ''
      else if (field.type === 'date') formValues[field.name] = toInputDate(value)
      else if (field.type === 'checkbox') formValues[field.name] = Boolean(value)
      else if (value !== undefined && value !== null) formValues[field.name] = value
    }
    setEditing(record)
    setValues(formValues)
    setSelectedFiles({})
    setPreviews({})
    setInvalid({})
  }

  const closeEditor = () => {
    Object.values(previews).flat().forEach((url) => url && URL.revokeObjectURL(url))
    setEditing(null)
    setSelectedFiles({})
    setPreviews({})
  }

  const handleChange = (field, value) => setValues((previous) => ({ ...previous, [field]: value }))

  const handleFileChange = (field, file, multiple = false) => {
    if (multiple) {
      const addedFiles = [...(file || [])]
      setSelectedFiles((previous) => ({ ...previous, [field]: [...(previous[field] || []), ...addedFiles] }))
      setPreviews((previous) => ({ ...previous, [field]: [...(previous[field] || []), ...addedFiles.map((item) => URL.createObjectURL(item))] }))
    } else {
      if (previews[field]) URL.revokeObjectURL(previews[field])
      setSelectedFiles((previous) => ({ ...previous, [field]: file || null }))
      setPreviews((previous) => ({ ...previous, [field]: file ? URL.createObjectURL(file) : '' }))
    }
  }

  const removeScreenshot = (index, isNew) => {
    if (isNew) {
      const newIndex = index - (values.images || []).length
      const urls = previews.images || []
      if (urls[newIndex]) URL.revokeObjectURL(urls[newIndex])
      setSelectedFiles((previous) => ({ ...previous, images: (previous.images || []).filter((_, i) => i !== newIndex) }))
      setPreviews((previous) => ({ ...previous, images: (previous.images || []).filter((_, i) => i !== newIndex) }))
    } else {
      setValues((previous) => ({ ...previous, images: previous.images.filter((_, i) => i !== index) }))
    }
  }

  const saveRecord = async (event) => {
    event.preventDefault()
    const errors = {}
    config.fields.filter((field) => field.required).forEach((field) => {
      if (!String(values[field.name] || '').trim()) errors[field.name] = `${field.label} is required.`
    })
    setInvalid(errors)
    if (Object.keys(errors).length) return

    setSaving(true)
    try {
      const payload = { ...values }
      for (const field of config.fields) {
        if (field.type === 'list') {
          payload[field.name] = String(values[field.name] || '').split('\n').map((item) => item.trim()).filter(Boolean)
        } else if (field.type === 'number') {
          payload[field.name] = Number(values[field.name] || 0)
        } else if (field.type === 'date' && !values[field.name]) {
          payload[field.name] = null
        } else if (field.type === 'file' && selectedFiles[field.name]) {
          payload[field.name] = (await uploadAdminFile(selectedFiles[field.name])).url
        } else if (field.type === 'files') {
          const newUploads = await Promise.all((selectedFiles[field.name] || []).map((file) => uploadAdminFile(file)))
          payload[field.name] = [...(values[field.name] || []), ...newUploads.map((upload) => upload.url)]
        }
      }
      if (payload.current) payload.endDate = null
      const path = editing?._id ? `${config.endpoint}/${editing._id}` : config.endpoint
      await adminApi(path, { method: editing?._id ? 'PUT' : 'POST', body: JSON.stringify(payload) })
      setLoading(true)
      setReloadKey((value) => value + 1)
      closeEditor()
      notify(`${config.title} record ${editing?._id ? 'updated' : 'added'}.`)
    } catch (requestError) {
      notify(requestError.message, 'danger')
    } finally {
      setSaving(false)
    }
  }

  const deleteRecord = async (record) => {
    if (!window.confirm(`Delete "${record.title || record.name || record.jobTitle || record.qualification || record.organization}"? This cannot be undone.`)) return
    try {
      await adminApi(`${config.endpoint}/${record._id}`, { method: 'DELETE' })
      setLoading(true)
      setReloadKey((value) => value + 1)
      notify(`${config.title} record deleted.`)
    } catch (requestError) {
      notify(requestError.message, 'danger')
    }
  }

  const renderField = (field) => {
    if (field.type === 'checkbox') {
      return <Form.Check type="switch" label={field.label} checked={Boolean(values[field.name])} onChange={(event) => handleChange(field.name, event.target.checked)} />
    }

    if (field.type === 'file' || field.type === 'files') {
      const currentImages = field.type === 'files' ? values[field.name] || [] : values[field.name] ? [values[field.name]] : []
      const selectedPreviews = field.type === 'files' ? previews[field.name] || [] : previews[field.name] ? [previews[field.name]] : []
      return <>
        <Form.Control
          type="file"
          accept={field.accept}
          multiple={field.type === 'files'}
          onChange={(event) => handleFileChange(field.name, field.type === 'files' ? event.target.files : event.target.files?.[0], field.type === 'files')}
        />
        {field.help && <Form.Text>{field.help}</Form.Text>}
        {(currentImages.length > 0 || selectedPreviews.length > 0) && (
          <div className="admin-image-preview-list">
            {currentImages.map((url, index) => (
              <div className="admin-image-preview" key={`${url}-${index}`}>
                {field.accept === 'application/pdf' ? <a href={mediaUrl(url)} target="_blank" rel="noreferrer">Current PDF</a> : <img src={mediaUrl(url)} alt="Current upload" />}
                {field.type === 'files' ? <Button type="button" size="sm" variant="outline-danger" onClick={() => removeScreenshot(index, false)}>Remove</Button> : <Button type="button" size="sm" variant="outline-danger" onClick={() => { handleChange(field.name, ''); handleFileChange(field.name, null) }}>Remove</Button>}
              </div>
            ))}
            {selectedPreviews.map((url, index) => (
              <div className="admin-image-preview" key={`${url}-${index}`}>
                <img src={url} alt="Selected upload preview" />
                {field.type === 'files' && <Button type="button" size="sm" variant="outline-danger" onClick={() => removeScreenshot(currentImages.length + index, true)}>Remove</Button>}
                {field.type === 'file' && <Button type="button" size="sm" variant="outline-danger" onClick={() => handleFileChange(field.name, null)}>Cancel replacement</Button>}
              </div>
            ))}
          </div>
        )}
      </>
    }

    if (field.type === 'textarea' || field.type === 'list') {
      return <Form.Control as="textarea" rows={field.type === 'list' ? 4 : 3} value={values[field.name] || ''} onChange={(event) => handleChange(field.name, event.target.value)} isInvalid={Boolean(invalid[field.name])} />
    }
    if (field.type === 'select') {
      return <Form.Select value={values[field.name] || ''} onChange={(event) => handleChange(field.name, event.target.value)}>
        <option value="">Choose...</option>{field.options.map((option) => <option key={option} value={option}>{option}</option>)}
      </Form.Select>
    }
    return <Form.Control
      type={field.type || 'text'}
      value={values[field.name] ?? ''}
      required={field.required}
      onChange={(event) => handleChange(field.name, event.target.value)}
      isInvalid={Boolean(invalid[field.name])}
    />
  }

  return (
    <div>
      <div className="admin-page-heading">
        <div><p className="admin-eyebrow">Content</p><h1>{config.title}</h1><p>Add, update, order, or hide content on the public site.</p></div>
        <Button onClick={openCreate}>Add {config.title === 'Experience' ? 'experience' : config.title.toLowerCase().replace(/s$/, '')}</Button>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      <Card className="admin-card">
        <Card.Body className="p-0">
          {loading ? <div className="admin-loading"><Spinner animation="border" /><span>Loading records...</span></div> : records.length ? (
            <Table responsive hover className="admin-table mb-0">
              <thead><tr>{config.columns.map(([, label]) => <th key={label}>{label}</th>)}<th className="text-end">Actions</th></tr></thead>
              <tbody>{records.map((record) => (
                <tr key={record._id}>
                  {config.columns.map(([key]) => <td key={key}>{key === 'isActive' ? <span className={`admin-status ${record[key] ? '' : 'admin-status-muted'}`}>{record[key] ? 'Active' : 'Hidden'}</span> : toDisplayValue(record[key])}</td>)}
                  <td className="text-end text-nowrap"><Button size="sm" variant="outline-primary" onClick={() => openEdit(record)}>Edit</Button><Button size="sm" variant="outline-danger" className="ms-2" onClick={() => deleteRecord(record)}>Delete</Button></td>
                </tr>
              ))}</tbody>
            </Table>
          ) : <div className="admin-empty-state"><strong>No {config.title.toLowerCase()} yet</strong><span>Add a record to publish it on your portfolio.</span><Button onClick={openCreate}>Add first record</Button></div>}
        </Card.Body>
      </Card>

      <Modal show={editing !== null} onHide={closeEditor} size="lg" centered scrollable className="admin-modal admin-resource-modal">
        <Form onSubmit={saveRecord} noValidate className="admin-modal-form">
          <Modal.Header closeButton><Modal.Title>{editing?._id ? `Edit ${config.title}` : `Add ${config.title}`}</Modal.Title></Modal.Header>
          <Modal.Body><div className="admin-form-grid">
            {config.fields.map((field) => (
              <Form.Group key={field.name} className={field.type === 'checkbox' || field.type === 'files' ? 'admin-form-wide' : ''}>
                {field.type !== 'checkbox' && <Form.Label>{field.label}{field.required ? ' *' : ''}</Form.Label>}
                {renderField(field)}
                {invalid[field.name] && <Form.Control.Feedback type="invalid" className="d-block">{invalid[field.name]}</Form.Control.Feedback>}
              </Form.Group>
            ))}
          </div></Modal.Body>
          <Modal.Footer><Button type="button" variant="outline-secondary" onClick={closeEditor} disabled={saving}>Cancel</Button><Button type="submit" disabled={saving}>{saving && <Spinner size="sm" className="me-2" />}{saving ? 'Saving...' : 'Save changes'}</Button></Modal.Footer>
        </Form>
      </Modal>
    </div>
  )
}

export default ResourceManager
