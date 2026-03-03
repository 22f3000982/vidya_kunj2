import InfoCard from '../components/InfoCard'
import SectionHeader from '../components/SectionHeader'
import { pageApi } from '../services/api'
import usePageData from '../services/usePageData'

function ResultsPage() {
  const { data, loading, error } = usePageData(pageApi.results)

  if (loading) return <p className="status">Loading results...</p>
  if (error) return <p className="status error">{error}</p>

  const content = data.content

  return (
    <section className="section">
      <div className="container stack-lg">
        <SectionHeader title="Hall of Fame" subtitle="Celebrating outstanding achievements." />
        <div className="grid three">
          {content.latest.map((item) => (
            <InfoCard key={item.name} title={item.name} subtitle={item.exam} className="centered">
              <h4>{item.score}</h4>
              <p>{item.achievement}</p>
            </InfoCard>
          ))}
        </div>
        <InfoCard title="More Achievements">
          <ul className="list">
            {content.achievements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </InfoCard>
      </div>
    </section>
  )
}

export default ResultsPage
