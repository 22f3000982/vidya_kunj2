import InfoCard from '../components/InfoCard'
import SectionHeader from '../components/SectionHeader'
import { pageApi } from '../services/api'
import usePageData from '../services/usePageData'

function CoursesPage() {
  const { data, loading, error } = usePageData(pageApi.courses)

  if (loading) return <p className="status">Loading courses...</p>
  if (error) return <p className="status error">{error}</p>

  const content = data.content

  return (
    <section className="section">
      <div className="container stack-lg">
        <SectionHeader title="Courses & Batches" subtitle="Board-focused and entrance-oriented programs." />

        <div className="grid two">
          {content.batches.map((batch) => (
            <InfoCard key={batch.name} title={batch.name}>
              <ul className="list">
                {batch.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </InfoCard>
          ))}
        </div>

        <SectionHeader title="Entrance Programs" />
        <div className="grid four">
          {content.entrance.map((course) => (
            <InfoCard key={course.title} title={course.title} subtitle={course.subtitle} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default CoursesPage
