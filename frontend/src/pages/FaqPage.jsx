import InfoCard from '../components/InfoCard'
import SectionHeader from '../components/SectionHeader'
import { pageApi } from '../services/api'
import usePageData from '../services/usePageData'

function FaqPage() {
  const { data, loading, error } = usePageData(pageApi.faq)

  if (loading) return <p className="status">Loading FAQs...</p>
  if (error) return <p className="status error">{error}</p>

  return (
    <section className="section">
      <div className="container stack-lg">
        <SectionHeader title="Frequently Asked Questions" subtitle="Admissions, batches, and support in one place." />
        <div className="grid two">
          {data.content.faqs.map((item) => (
            <InfoCard key={item.question} title={item.question}>
              <p>{item.answer}</p>
            </InfoCard>
          ))}
        </div>
      </div>
    </section>
  )
}

export default FaqPage
