import { useState } from 'react'
import { pageApi } from '../services/api'
import usePageData from '../services/usePageData'

function ContactPage() {
  const { data, loading, error } = usePageData(pageApi.contact)
  const [formData, setFormData] = useState({ name: '', phone: '', message: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState('')
  const [submitError, setSubmitError] = useState('')

  if (loading) return <p className="status">Loading contact page...</p>
  if (error) return <p className="status error">{error}</p>

  const contact = data.meta.contact

  const onChange = (field, value) => {
    setFormData((current) => ({ ...current, [field]: value }))
  }

  const onSubmit = async () => {
    setSubmitMessage('')
    setSubmitError('')

    if (!formData.name.trim() || !formData.phone.trim() || !formData.message.trim()) {
      setSubmitError('Please fill name, phone, and message.')
      return
    }

    setSubmitting(true)
    try {
      await pageApi.submitFeedback({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        message: formData.message.trim(),
      })
      setSubmitMessage('Thank you. Your inquiry has been saved successfully.')
      setFormData({ name: '', phone: '', message: '' })
    } catch (_err) {
      setSubmitError('Unable to submit inquiry right now. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="section">
      <div className="container stack-lg">
        <div className="section-header">
          <h2>Get in Touch</h2>
          <p>Talk to our academic counselor for admissions and batch guidance.</p>
        </div>

        <div className="grid two">
          <article className="card">
            <h3>Contact Information</h3>
            <p>{contact.address}</p>
            <p>{contact.location}</p>
            <p>{data.content.officeHours}</p>
            <a href={`tel:${contact.phonePrimary.replace(/\s/g, '')}`}>{contact.phonePrimary}</a>
            <a href={`tel:${contact.phoneSecondary.replace(/\s/g, '')}`}>{contact.phoneSecondary}</a>
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </article>

          <article className="card">
            <h3>Quick Inquiry</h3>
            <div className="form-grid">
              <input
                placeholder="Full Name"
                value={formData.name}
                onChange={(event) => onChange('name', event.target.value)}
              />
              <input
                placeholder="Phone Number"
                value={formData.phone}
                onChange={(event) => onChange('phone', event.target.value)}
              />
              <textarea
                rows="5"
                placeholder="What do you want to know?"
                value={formData.message}
                onChange={(event) => onChange('message', event.target.value)}
              />
              <button className="btn primary" type="button" onClick={onSubmit} disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Inquiry'}
              </button>
              {submitError ? <p className="status error">{submitError}</p> : null}
              {submitMessage ? <p className="status">{submitMessage}</p> : null}
            </div>
          </article>
        </div>

        <div className="center">
          <a className="btn ghost" href={data.content.mapLink} target="_blank" rel="noreferrer">
            View on Google Maps
          </a>
        </div>
      </div>
    </section>
  )
}

export default ContactPage
