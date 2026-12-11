import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { api, type DueBacks } from './api.ts'
import BookingForm from './BookingForm.tsx'
import ClientPage from './ClientPage.tsx'
import DayView from './DayView.tsx'
import DueBack from './DueBack.tsx'

export default function App() {
  const location = useLocation()
  const [dueCount, setDueCount] = useState(0)

  // Recount on every page change, so a rebooked dog leaves the badge once the booking is made.
  useEffect(() => {
    api<DueBacks>('/due_backs').then(({ households }) =>
      setDueCount(households.reduce((sum, household) => sum + household.dogs.length, 0)),
    )
  }, [location.pathname])

  return (
    <>
      <header>
        <Link to="/" className="logo">
          <img src="/muddy-paws-lockup.svg" alt="Muddy Paws" />
        </Link>
        <nav>
          <NavLink to="/">Schedule</NavLink>
          <NavLink to="/clients">Clients</NavLink>
          <NavLink to="/due">
            Due back
            {dueCount > 0 && (
              <span className="badge" aria-label={`${dueCount} overdue`}>
                {dueCount}
              </span>
            )}
          </NavLink>
        </nav>
        <Link to="/book" className="button primary">Book appointment</Link>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<DayView />} />
          <Route path="/clients/:id?" element={<ClientPage />} />
          <Route path="/due" element={<DueBack />} />
          {/* Keyed on the query so Rebook links refill the form even when it is already open. */}
          <Route path="/book" element={<BookingForm key={location.search} />} />
        </Routes>
      </main>
    </>
  )
}
