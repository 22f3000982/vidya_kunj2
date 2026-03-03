import InfoCard from '../components/InfoCard'
import SectionHeader from '../components/SectionHeader'
import { pageApi } from '../services/api'
import usePageData from '../services/usePageData'

function AboutPage() {
  const { data, loading, error } = usePageData(pageApi.about)

  if (loading) return <p className="status">Loading about page...</p>
  if (error) return <p className="status error">{error}</p>

  const content = data.content

  return (
    <section className="section">
      <div className="container stack-lg">
        <SectionHeader title="About Vidya Kunj" subtitle="A trusted institute committed to student success." />

        <InfoCard title="Director's Message">
          <p>{content.directorMessage}</p>
        </InfoCard>

        <div className="grid four">
          {content.stats.map((item) => (
            <InfoCard key={item.label} title={item.value}>
              <p>{item.label}</p>
            </InfoCard>
          ))}
        </div>

        <div className="grid three">
          {content.values.map((item) => (
            <InfoCard key={item.title} title={item.title}>
              <p>{item.description}</p>
            </InfoCard>
          ))}
        </div>

        <InfoCard title="Our Journey">
          <ul className="timeline">
            {content.timeline.map((event) => (
              <li key={event.year}>
                <strong>{event.year}</strong>
                <span>{event.event}</span>
              </li>
            ))}
          </ul>
        </InfoCard>
      </div>
    </section>
  )
}

export default AboutPage
