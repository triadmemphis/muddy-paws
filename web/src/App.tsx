import { NavLink, Route, Routes } from 'react-router-dom'
import BookingForm from './BookingForm.tsx'
import ClientPage from './ClientPage.tsx'
import DayView from './DayView.tsx'

export default function App() {
  return (
    <>
      <header>
        <strong>Muddy Paws</strong>
        <NavLink to="/">Schedule</NavLink>
        <NavLink to="/clients">Clients</NavLink>
        <NavLink to="/book">Book</NavLink>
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
