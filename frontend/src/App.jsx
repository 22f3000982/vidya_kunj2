import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import AboutPage from './pages/AboutPage'
import AdminGalleryPage from './pages/AdminGalleryPage'
import AdminTeachersPage from './pages/AdminTeachersPage'
import ContactPage from './pages/ContactPage'
import CoursesPage from './pages/CoursesPage'
import FacilitiesPage from './pages/FacilitiesPage'
import FaqPage from './pages/FaqPage'
import FeedbackPage from './pages/FeedbackPage'
import GalleryPage from './pages/GalleryPage'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import ResultsPage from './pages/ResultsPage'
import TeachersPage from './pages/TeachersPage'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/courses', label: 'Courses' },
  { to: '/teachers', label: 'Teachers' },
  { to: '/results', label: 'Results' },
  { to: '/facilities', label: 'Facilities' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/feedback', label: 'Feedback' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
]

function App() {
  return (
    <MainLayout
      navItems={links.map((link) => ({
        ...link,
        render: (
          <NavLink to={link.to} end={link.end} className="nav-link">
            {link.label}
          </NavLink>
        ),
      }))}
    >
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/teachers" element={<TeachersPage />} />
        <Route path="/admin/teachers" element={<AdminTeachersPage />} />
        <Route path="/admin/gallery" element={<AdminGalleryPage />} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/facilities" element={<FacilitiesPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/feedback" element={<FeedbackPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </MainLayout>
  )
}

export default App
