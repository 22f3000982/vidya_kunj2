import { useEffect, useState } from 'react'
import InfoCard from '../components/InfoCard'
import SectionHeader from '../components/SectionHeader'
import { pageApi } from '../services/api'

const emptyTeacher = {
  name: '',
  subject: '',
  qual: '',
  bio: '',
  image: '',
}

function AdminTeachersPage() {
  const [password, setPassword] = useState('')
  const [teachers, setTeachers] = useState([])
  const [selectedFiles, setSelectedFiles] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingIndex, setUploadingIndex] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    pageApi
      .teachers()
      .then((response) => {
        setTeachers(response.content.teachers || [])
      })
      .catch(() => {
        setError('Failed to load teachers data.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const updateTeacher = (index, field, value) => {
    setTeachers((current) => current.map((teacher, itemIndex) => (itemIndex === index ? { ...teacher, [field]: value } : teacher)))
  }

  const addTeacher = () => {
    setTeachers((current) => [...current, { ...emptyTeacher }])
  }

  const removeTeacher = (index) => {
    setTeachers((current) => current.filter((_, itemIndex) => itemIndex !== index))
    setSelectedFiles((current) => {
      const next = { ...current }
      delete next[index]
      return next
    })
  }

  const handleTeacherImageUpload = async (index) => {
    setMessage('')
    setError('')

    if (!password.trim()) {
      setError('Enter admin password before uploading image.')
      return
    }

    const imageFile = selectedFiles[index]
    if (!imageFile) {
      setError('Choose an image file first.')
      return
    }

    setUploadingIndex(index)
    try {
      const response = await pageApi.uploadImage(password.trim(), imageFile)
      updateTeacher(index, 'image', response.url)
      setMessage(`Image uploaded for Teacher ${index + 1}`)
      setSelectedFiles((current) => {
        const next = { ...current }
        delete next[index]
        return next
      })
    } catch {
      setError('Image upload failed. Check password and try again.')
    } finally {
      setUploadingIndex(null)
    }
  }

  const handleSave = async () => {
    setMessage('')
    setError('')

    if (!password.trim()) {
      setError('Enter admin password to save changes.')
      return
    }

    const missingImage = teachers.findIndex((teacher) => !teacher.image?.trim())
    if (missingImage !== -1) {
      setError(`Upload/select image for Teacher ${missingImage + 1} before saving.`)
      return
    }

    setSaving(true)
    try {
      await pageApi.updateTeachers(password.trim(), teachers)
      setMessage('Teachers updated successfully.')
    } catch {
      setError('Save failed. Check password and try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="status">Loading admin panel...</p>

  return (
    <section className="section">
      <div className="container stack-lg">
        <SectionHeader title="Teachers Admin" subtitle="Update teachers without editing code." />

        <InfoCard title="Admin Access">
          <div className="form-grid">
            <label>
              Admin Password
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
          </div>
          <p className="card-subtitle">Default backend password is admin123. Change it using VIDYA_ADMIN_PASSWORD.</p>
        </InfoCard>

        <div className="grid">
          {teachers.map((teacher, index) => (
            <InfoCard key={`teacher-${index}`} title={`Teacher ${index + 1}`}>
              <div className="grid two">
                <label>
                  Name
                  <input value={teacher.name} onChange={(event) => updateTeacher(index, 'name', event.target.value)} />
                </label>
                <label>
                  Subject
                  <input value={teacher.subject} onChange={(event) => updateTeacher(index, 'subject', event.target.value)} />
                </label>
                <label>
                  Qualification
                  <input value={teacher.qual} onChange={(event) => updateTeacher(index, 'qual', event.target.value)} />
                </label>
                <label>
                  Image Path
                  <input value={teacher.image} onChange={(event) => updateTeacher(index, 'image', event.target.value)} />
                </label>
              </div>

              <div className="row gap" style={{ marginTop: '0.8rem', flexWrap: 'wrap' }}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) =>
                    setSelectedFiles((current) => ({
                      ...current,
                      [index]: event.target.files?.[0] || null,
                    }))
                  }
                />
                <button
                  className="btn ghost compact"
                  type="button"
                  onClick={() => handleTeacherImageUpload(index)}
                  disabled={uploadingIndex === index}
                >
                  {uploadingIndex === index ? 'Uploading...' : 'Upload Teacher Image'}
                </button>
              </div>
              {selectedFiles[index] ? (
                <p className="card-subtitle" style={{ marginTop: '0.5rem' }}>
                  Selected: {selectedFiles[index].name}
                </p>
              ) : null}

              <label>
                Bio
                <textarea rows="3" value={teacher.bio} onChange={(event) => updateTeacher(index, 'bio', event.target.value)} />
              </label>

              <div className="row gap" style={{ marginTop: '0.8rem' }}>
                <button className="btn ghost compact" type="button" onClick={() => removeTeacher(index)}>
                  Remove
                </button>
              </div>
            </InfoCard>
          ))}
        </div>

        <div className="row gap">
          <button className="btn ghost" type="button" onClick={addTeacher}>
            Add Teacher
          </button>
          <button className="btn primary" type="button" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        {message ? <p className="status">{message}</p> : null}
        {error ? <p className="status error">{error}</p> : null}
      </div>
    </section>
  )
}

export default AdminTeachersPage
