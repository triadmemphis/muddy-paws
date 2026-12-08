import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, STATUSES, statusLabel, type Appointment, type Groomer } from './api.ts'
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
        <h1>{formatDate(`${date}T12:00:00Z`)}</h1>
        <button aria-label="Previous day" onClick={() => setParams({ date: addDays(date, -1) })}>&larr;</button>
        <input type="date" aria-label="Date" value={date} onChange={(e) => e.target.value && setParams({ date: e.target.value })} />
        <button aria-label="Next day" onClick={() => setParams({ date: addDays(date, 1) })}>&rarr;</button>
        <button onClick={() => setParams({})}>Today</button>
      </div>

      <div className="columns">
        {groomers.map((groomer) => (
          <section key={groomer.id}>
            <h2>{groomer.name}</h2>
            {appointments
              .filter((a) => a.groomer.id === groomer.id)
              .map((a) => (
                <div key={a.id} className={`appointment ${a.status}`}>
                  <div className="row">
                    <span className="time">{formatTime(a.start_time)}</span>
                    <select
                      aria-label="Status"
                      className={`pill ${a.status}`}
                      value={a.status}
                      onChange={(e) => setStatus(a, e.target.value)}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {statusLabel(s)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="dog">
                    {a.dog.name} <span className="muted">{a.dog.breed}</span>
                  </div>
                  <div className="muted">
                    {a.service.name} &middot; {a.service.duration_minutes} min
                  </div>
                  <div>
                    <Link to={`/clients/${a.dog.client_id}`}>{a.dog.client?.name}</Link>{' '}
                    <span className="muted">{a.dog.client?.phone}</span>
                  </div>
                </div>
              ))}
          </section>
        ))}
      </div>
    </>
  )
}
