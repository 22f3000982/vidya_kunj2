import InfoCard from '../components/InfoCard'
import SectionHeader from '../components/SectionHeader'
import { pageApi } from '../services/api'
import usePageData from '../services/usePageData'

function FacilitiesPage() {
  const { data, loading, error } = usePageData(pageApi.facilities)

  if (loading) return <p className="status">Loading facilities...</p>
  if (error) return <p className="status error">{error}</p>

  return (
    <section className="section">
      <div className="container stack-lg">
        <SectionHeader title="Our Facilities" subtitle="A safe and student-friendly learning environment." />
        <div className="grid three">
          {data.content.items.map((item) => (
            <InfoCard key={item.title} title={item.title}>
              <p>{item.description}</p>
            </InfoCard>
          ))}
        </div>
      </div>
    </section>
  )
}

export default FacilitiesPage
