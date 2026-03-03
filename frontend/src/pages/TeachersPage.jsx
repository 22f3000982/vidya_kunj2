import { useMemo, useState } from 'react'
import InfoCard from '../components/InfoCard'
import SectionHeader from '../components/SectionHeader'
import { pageApi, resolveImageUrl } from '../services/api'
import usePageData from '../services/usePageData'

function TeachersPage() {
  const { data, loading, error } = usePageData(pageApi.teachers)
  const [expanded, setExpanded] = useState(false)
  const [openBios, setOpenBios] = useState({})

  const teachers = data?.content?.teachers ?? []
  const visibleTeachers = useMemo(
    () => (expanded ? teachers : teachers.slice(0, 6)),
    [expanded, teachers],
  )

  if (loading) return <p className="status">Loading teachers...</p>
  if (error) return <p className="status error">{error}</p>

  return (
    <section className="section">
      <div className="container stack-lg">
        <SectionHeader title="Our Faculty Members" subtitle={data.content.intro} />

        <InfoCard title="Our Dedicated Team">
          <img className="hero-image" src={resolveImageUrl(data.content.staffImage)} alt="Vidya Kunj staff" />
        </InfoCard>

        <div className="grid three">
          {visibleTeachers.map((teacher, index) => {
            const key = `${teacher.name}-${index}`
            const isBioOpen = Boolean(openBios[key])
            return (
              <InfoCard key={key} title={teacher.name} subtitle={teacher.subject} className="centered">
                <img className="avatar" src={resolveImageUrl(teacher.image)} alt={teacher.name} />
                <p className="card-subtitle">{teacher.qual}</p>
                {isBioOpen ? <p className="teacher-bio">{teacher.bio}</p> : null}
                <button
                  className="btn link"
                  type="button"
                  onClick={() => setOpenBios((state) => ({ ...state, [key]: !state[key] }))}
                >
                  {isBioOpen ? 'Read Less' : 'Read More'}
                </button>
              </InfoCard>
            )
          })}
        </div>

        {teachers.length > 6 ? (
          <div className="center">
            <button className="btn primary" type="button" onClick={() => setExpanded((state) => !state)}>
              {expanded ? 'Show Less Teachers' : 'Show All Teachers'}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  )
}

export default TeachersPage
