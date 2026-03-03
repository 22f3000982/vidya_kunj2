import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import InfoCard from '../components/InfoCard'
import SectionHeader from '../components/SectionHeader'
import { pageApi, resolveImageUrl } from '../services/api'

function HomePage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pages, setPages] = useState(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    Promise.all([
      pageApi.home(),
      pageApi.about(),
      pageApi.courses(),
      pageApi.homeTeachers(),
      pageApi.results(),
      pageApi.facilities(),
      pageApi.folderGallery(),
      pageApi.faq(),
      pageApi.contact(),
    ])
      .then(([home, about, courses, teachers, results, facilities, gallery, faq, contact]) => {
        if (active) {
          setPages({ home, about, courses, teachers, results, facilities, gallery, faq, contact })
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Unable to load home details')
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  if (loading) return <p className="status">Loading home page...</p>
  if (error) return <p className="status error">{error}</p>
  if (!pages) return <p className="status">Preparing content...</p>

  const home = pages.home.content
  const about = pages.about.content
  const courses = pages.courses.content
  const teachers = pages.teachers.content
  const results = pages.results.content
  const facilities = pages.facilities.content
  const gallery = pages.gallery.content
  const folderGallery = Array.isArray(gallery.folderGallery) ? gallery.folderGallery : []
  const homeGalleryPreview = folderGallery.slice(0, 9)
  const faq = pages.faq.content
  const contact = pages.contact.content
  const siteContact = pages.home.meta.contact

  return (
    <>
      <section className="hero" style={{ backgroundImage: `url(${home.hero.backgroundImage})` }}>
        <img className="hero-logo-big" src="/assets/images/logo.png" alt="Vidya Kunj Logo" />
        <div className="container hero-content">
          <span className="pill">{home.hero.badge}</span>
          <h2>{home.hero.title}</h2>
          <p>{home.hero.subtitle}</p>
          <div className="row gap">
            <Link className="btn primary" to="/contact">
              Join Now
            </Link>
            <Link className="btn ghost" to="/courses">
              View Courses
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container notice">{home.admissionNotice}</div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeader
            title="Why Students Choose Vidya Kunj"
            subtitle="Focused mentoring, disciplined learning, and measurable outcomes."
          />
          <div className="grid four">
            {home.features.map((item) => (
              <InfoCard key={item.title} title={item.title}>
                <p>{item.description}</p>
              </InfoCard>
            ))}
          </div>
        </div>
      </section>

      <section className="section muted">
        <div className="container stack-lg">
          <SectionHeader title="About Vidya Kunj" subtitle="Director message, milestones, and core values." />
          <InfoCard title="Director's Message">
            <p>{about.directorMessage}</p>
          </InfoCard>

          <div className="grid four">
            {about.stats.map((item) => (
              <InfoCard key={item.label} title={item.value}>
                <p>{item.label}</p>
              </InfoCard>
            ))}
          </div>

          <div className="grid three">
            {about.values.map((item) => (
              <InfoCard key={item.title} title={item.title}>
                <p>{item.description}</p>
              </InfoCard>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container stack-lg">
          <SectionHeader title="Courses & Entrance Programs" />
          <div className="grid two">
            {courses.batches.map((batch) => (
              <InfoCard key={batch.name} title={batch.name}>
                <ul className="list">
                  {batch.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </InfoCard>
            ))}
          </div>

          <div className="grid four">
            {courses.entrance.map((course) => (
              <InfoCard key={course.title} title={course.title} subtitle={course.subtitle} />
            ))}
          </div>
        </div>
      </section>

      <section className="section muted">
        <div className="container stack-lg">
          <SectionHeader title="Faculty Highlights" subtitle={teachers.intro} />
          <InfoCard title="Our Dedicated Team">
            <img className="hero-image" src={teachers.staffImage} alt="Vidya Kunj faculty" />
          </InfoCard>
          <div className="grid four">
            {teachers.teachers.slice(0, 8).map((teacher) => (
              <InfoCard key={teacher.name} title={teacher.name} subtitle={teacher.subject} className="centered">
                <img className="avatar" src={resolveImageUrl(teacher.image)} alt={teacher.name} />
                <p className="card-subtitle">{teacher.qual}</p>
                <p>{teacher.bio}</p>
              </InfoCard>
            ))}
          </div>
        </div>
      </section>

      <section className="section muted">
        <div className="container">
          <SectionHeader title="Our Star Performers" subtitle="Celebrating top achievers." />
          <div className="grid three">
            {home.toppers.map((topper) => (
              <InfoCard key={topper.name} title={topper.name} subtitle={topper.exam} className="centered">
                <img src={resolveImageUrl(topper.image)} alt={topper.name} className="topper-image" />
                <h4>{topper.score}</h4>
                <p>{topper.achievement}</p>
              </InfoCard>
            ))}
          </div>

          <div style={{ marginTop: '1rem' }}>
            <InfoCard title="More Achievements">
              <ul className="list">
                {results.achievements.map((achievement) => (
                  <li key={achievement}>{achievement}</li>
                ))}
              </ul>
            </InfoCard>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeader title="Campus Facilities" />
          <div className="grid three" style={{ marginBottom: '1rem' }}>
            {facilities.items.map((item) => (
              <InfoCard key={item.title} title={item.title}>
                <p>{item.description}</p>
              </InfoCard>
            ))}
          </div>

          <SectionHeader title="Gallery Snapshot" />
          <div className="gallery-grid" style={{ marginBottom: '1rem' }}>
            {homeGalleryPreview.map((image) => (
              <img key={image} src={resolveImageUrl(image)} alt="Vidya Kunj event" className="gallery-tile" />
            ))}
          </div>
          {folderGallery.length > 9 ? (
            <div className="center" style={{ marginBottom: '1rem' }}>
              <Link className="btn primary" to="/gallery">
                Show More
              </Link>
            </div>
          ) : null}

          <SectionHeader title="Frequently Asked Questions" />
          <div className="grid two" style={{ marginBottom: '1rem' }}>
            {faq.faqs.map((item) => (
              <InfoCard key={item.question} title={item.question}>
                <p>{item.answer}</p>
              </InfoCard>
            ))}
          </div>

          <SectionHeader title="What Students Say" />
          <div className="grid three">
            {home.testimonials.map((item, index) => (
              <InfoCard key={`${item.author}-${index}`}>
                <p>“{item.quote}”</p>
                <p className="card-subtitle">
                  {item.author} • {item.role}
                </p>
              </InfoCard>
            ))}
          </div>

          <div style={{ marginTop: '1rem' }}>
            <SectionHeader title="Contact & Admissions" />
            <div className="grid two">
              <InfoCard title="Talk to Counselor">
                <p>{siteContact.address}</p>
                <p>{siteContact.location}</p>
                <p>{contact.officeHours}</p>
                <p>
                  <strong>Phone:</strong> {siteContact.phonePrimary}, {siteContact.phoneSecondary}
                </p>
                <p>
                  <strong>Email:</strong> {siteContact.email}
                </p>
              </InfoCard>
              <InfoCard title="Quick Actions">
                <div className="row gap" style={{ flexWrap: 'wrap' }}>
                  <a className="btn primary" href={contact.mapLink} target="_blank" rel="noreferrer">
                    Open Map
                  </a>
                  <a className="btn ghost" href="/assets/docs/board.pdf" target="_blank" rel="noreferrer">
                    Board Schedule
                  </a>
                  <a className="btn ghost" href="/assets/docs/non_board.pdf" target="_blank" rel="noreferrer">
                    Non-Board Schedule
                  </a>
                </div>
              </InfoCard>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default HomePage
