function InfoCard({ title, subtitle, children, className = '' }) {
  return (
    <article className={`card ${className}`.trim()}>
      {title ? <h3>{title}</h3> : null}
      {subtitle ? <p className="card-subtitle">{subtitle}</p> : null}
      {children}
    </article>
  )
}

export default InfoCard
