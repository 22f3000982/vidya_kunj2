import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <section className="section">
      <div className="container center stack-lg">
        <h2>Page Not Found</h2>
        <p>The requested route does not exist.</p>
        <Link className="btn primary" to="/">
          Go to Home
        </Link>
      </div>
    </section>
  )
}

export default NotFoundPage
