import { useEffect, useState } from 'react'
import InfoCard from '../components/InfoCard'
import SectionHeader from '../components/SectionHeader'
import { pageApi } from '../services/api'

function AdminGalleryPage() {
  const [password, setPassword] = useState('')
  const [gallery, setGallery] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)

  useEffect(() => {
    pageApi
      .gallery()
      .then((response) => {
        setGallery(response.content.gallery || [])
      })
      .catch(() => {
        setError('Failed to load gallery data.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const updateItem = (index, value) => {
    setGallery((current) => current.map((item, itemIndex) => (itemIndex === index ? value : item)))
  }

  const addItem = () => {
    setGallery((current) => [...current, '/assets/images/'])
  }

  const removeItem = (index) => {
    setGallery((current) => current.filter((_, itemIndex) => itemIndex !== index))
  }

  const moveItem = (index, direction) => {
    setGallery((current) => {
      const targetIndex = index + direction
      if (targetIndex < 0 || targetIndex >= current.length) {
        return current
      }

      const next = [...current]
      const [item] = next.splice(index, 1)
      next.splice(targetIndex, 0, item)
      return next
    })
  }

  const moveItemToTop = (index) => {
    setGallery((current) => {
      if (index <= 0 || index >= current.length) {
        return current
      }

      const next = [...current]
      const [item] = next.splice(index, 1)
      next.unshift(item)
      return next
    })
  }

  const moveItemToBottom = (index) => {
    setGallery((current) => {
      if (index < 0 || index >= current.length - 1) {
        return current
      }

      const next = [...current]
      const [item] = next.splice(index, 1)
      next.push(item)
      return next
    })
  }

  const handleUpload = async () => {
    setMessage('')
    setError('')

    if (!password.trim()) {
      setError('Enter admin password before uploading image.')
      return
    }

    if (!selectedFile) {
      setError('Choose an image file first.')
      return
    }

    setUploading(true)
    try {
      const response = await pageApi.uploadImage(password.trim(), selectedFile)
      setGallery((current) => [...current, response.url])
      setMessage(`Uploaded and added: ${response.url}`)
      setSelectedFile(null)
    } catch {
      setError('Image upload failed. Check password and try again.')
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async () => {
    setMessage('')
    setError('')

    if (!password.trim()) {
      setError('Enter admin password to save changes.')
      return
    }

    setSaving(true)
    try {
      const cleaned = gallery.map((item) => item.trim()).filter(Boolean)
      await pageApi.updateGallery(password.trim(), cleaned)
      setGallery(cleaned)
      setMessage('Gallery updated successfully.')
    } catch {
      setError('Save failed. Check password and try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="status">Loading gallery admin...</p>

  return (
    <section className="section">
      <div className="container stack-lg">
        <SectionHeader title="Gallery Admin" subtitle="Upload images and update gallery list without code changes." />

        <InfoCard title="Admin Access">
          <div className="form-grid">
            <label>
              Admin Password
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
          </div>
          <p className="card-subtitle">Default backend password is admin123. Change it with VIDYA_ADMIN_PASSWORD.</p>
        </InfoCard>

        <InfoCard title="Upload New Image">
          <div className="row gap" style={{ flexWrap: 'wrap' }}>
            <input
              type="file"
              accept="image/*"
              onChange={(event) => setSelectedFile(event.target.files?.[0] || null)}
            />
            <button className="btn ghost compact" type="button" onClick={handleUpload} disabled={uploading}>
              {uploading ? 'Uploading...' : 'Upload & Add'}
            </button>
          </div>
          {selectedFile ? <p className="card-subtitle">Selected: {selectedFile.name}</p> : null}
        </InfoCard>

        <div className="grid">
          {gallery.map((path, index) => (
            <InfoCard key={`gallery-${index}`} title={`Image ${index + 1}`}>
              <label>
                Image Path
                <input value={path} onChange={(event) => updateItem(index, event.target.value)} />
              </label>
              <div className="row gap" style={{ marginTop: '0.75rem' }}>
                <button
                  className="btn ghost compact"
                  type="button"
                  onClick={() => moveItemToTop(index)}
                  disabled={index === 0}
                >
                  Move Top
                </button>
                <button
                  className="btn ghost compact"
                  type="button"
                  onClick={() => moveItem(index, -1)}
                  disabled={index === 0}
                >
                  Move Up
                </button>
                <button
                  className="btn ghost compact"
                  type="button"
                  onClick={() => moveItem(index, 1)}
                  disabled={index === gallery.length - 1}
                >
                  Move Down
                </button>
                <button
                  className="btn ghost compact"
                  type="button"
                  onClick={() => moveItemToBottom(index)}
                  disabled={index === gallery.length - 1}
                >
                  Move Bottom
                </button>
                <button className="btn ghost compact" type="button" onClick={() => removeItem(index)}>
                  Remove
                </button>
              </div>
            </InfoCard>
          ))}
        </div>

        <div className="row gap">
          <button className="btn ghost" type="button" onClick={addItem}>
            Add Empty Row
          </button>
          <button className="btn primary" type="button" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Gallery'}
          </button>
        </div>

        {message ? <p className="status">{message}</p> : null}
        {error ? <p className="status error">{error}</p> : null}
      </div>
    </section>
  )
}

export default AdminGalleryPage
