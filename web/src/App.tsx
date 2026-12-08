import { Link, NavLink, Route, Routes } from 'react-router-dom'
import BookingForm from './BookingForm.tsx'
import ClientPage from './ClientPage.tsx'
import DayView from './DayView.tsx'

export default function App() {
  return (
    <>
      <header>
        <Link to="/" className="logo">
          <img src="/muddy-paws-lockup.svg" alt="Muddy Paws" />
        </Link>
        <nav>
          <NavLink to="/">Schedule</NavLink>
          <NavLink to="/clients">Clients</NavLink>
        </nav>
        <Link to="/book" className="button primary">Book appointment</Link>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<DayView />} />
          <Route path="/clients/:id?" element={<ClientPage />} />
          <Route path="/book" element={<BookingForm />} />
        </Routes>
      </main>
    </>
  )
}
