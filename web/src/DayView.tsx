import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, STATUSES, type Appointment, type Groomer } from './api.ts'
import { addDays, formatDate, formatTime, today } from './dates.ts'

export default function DayView() {
  const [params, setParams] = useSearchParams()
  const date = params.get('date') ?? today()
  const [groomers, setGroomers] = useState<Groomer[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])

  useEffect(() => {
    api<Groomer[]>('/groomers').then(setGroomers)
  }, [])

  useEffect(() => {
    api<Appointment[]>(`/appointments?date=${date}`).then(setAppointments)
  }, [date])

  async function setStatus(appointment: Appointment, status: string) {
    await api(`/appointments/${appointment.id}`, 'PATCH', { appointment: { status } })
    setAppointments(appointments.map((a) => (a.id === appointment.id ? { ...a, status } : a)))
  }

  return (
    <>
      <div className="day-nav">
        <button onClick={() => setParams({ date: addDays(date, -1) })}>&larr;</button>
        <input type="date" aria-label="Date" value={date} onChange={(e) => e.target.value && setParams({ date: e.target.value })} />
        <button onClick={() => setParams({ date: addDays(date, 1) })}>&rarr;</button>
        <button onClick={() => setParams({})}>Today</button>
        <h1>{formatDate(`${date}T12:00:00Z`)}</h1>
      </div>

      <div className="columns">
        {groomers.map((groomer) => (
          <section key={groomer.id}>
            <h2>{groomer.name}</h2>
            {appointments
              .filter((a) => a.groomer.id === groomer.id)
              .map((a) => (
                <div key={a.id} className={`appointment ${a.status}`}>
                  <div>
                    <strong>{formatTime(a.start_time)}</strong> {a.service.name} ({a.service.duration_minutes} min)
                  </div>
                  <div>
                    {a.dog.name}, {a.dog.breed}
                  </div>
                  <div>
                    <Link to={`/clients/${a.dog.client_id}`}>{a.dog.client?.name}</Link> {a.dog.client?.phone}
                  </div>
                  <select aria-label="Status" value={a.status} onChange={(e) => setStatus(a, e.target.value)}>
                    {STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              ))}
          </section>
        ))}
      </div>
    </>
  )
}
