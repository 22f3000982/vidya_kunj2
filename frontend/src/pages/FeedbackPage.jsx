import { useEffect, useState } from 'react'
import InfoCard from '../components/InfoCard'
import SectionHeader from '../components/SectionHeader'
import { pageApi } from '../services/api'

function FeedbackPage() {
  const [formData, setFormData] = useState({ name: '', message: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [pastFeedback, setPastFeedback] = useState([])
  const [loadingPast, setLoadingPast] = useState(true)

  const loadPastFeedback = async () => {
    try {
      const response = await pageApi.publicFeedback()
      setPastFeedback(Array.isArray(response.feedback) ? response.feedback : [])
    } catch (_err) {
      setPastFeedback([])
    } finally {
      setLoadingPast(false)
    }
  }

  useEffect(() => {
    loadPastFeedback()
  }, [])

  const onChange = (field, value) => {
    setFormData((current) => ({ ...current, [field]: value }))
  }

  const onSubmit = async () => {
    setSubmitMessage('')
    setSubmitError('')

    if (!formData.name.trim() || !formData.message.trim()) {
      setSubmitError('Please fill name and feedback.')
      return
    }

    setSubmitting(true)
    try {
      await pageApi.submitFeedback({
        name: formData.name.trim(),
        message: formData.message.trim(),
      })
      setSubmitMessage('Thank you for your feedback.')
      setFormData({ name: '', message: '' })
      loadPastFeedback()
    } catch (_err) {
      setSubmitError('Unable to submit feedback right now. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="section">
      <div className="container stack-lg">
        <SectionHeader
          title="Student Feedback"
          subtitle="Share your experience with Vidya Kunj Coaching Institute."
        />

        <article className="card" style={{ maxWidth: '680px', margin: '0 auto' }}>
          <h3>Send Feedback</h3>
          <div className="form-grid" style={{ marginTop: '0.75rem' }}>
            <input
              placeholder="Student Name"
              value={formData.name}
              onChange={(event) => onChange('name', event.target.value)}
            />
            <textarea
              rows="5"
              placeholder="Write your feedback"
              value={formData.message}
              onChange={(event) => onChange('message', event.target.value)}
            />
            <button className="btn primary" type="button" onClick={onSubmit} disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
            {submitError ? <p className="status error" style={{ margin: 0, width: '100%' }}>{submitError}</p> : null}
            {submitMessage ? <p className="status" style={{ margin: 0, width: '100%' }}>{submitMessage}</p> : null}
          </div>
        </article>

        <div>
          <SectionHeader title="Past Student Feedback" subtitle="What students are saying." />
          {loadingPast ? <p className="status">Loading feedback...</p> : null}
          {!loadingPast && pastFeedback.length === 0 ? <p className="status">No feedback yet.</p> : null}
          {!loadingPast && pastFeedback.length > 0 ? (
            <div className="grid two">
              {pastFeedback.map((item) => (
                <InfoCard key={item.id} title={item.name || 'Student'}>
                  <p>{item.message}</p>
                </InfoCard>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export default FeedbackPage
