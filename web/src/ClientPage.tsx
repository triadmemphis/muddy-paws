import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api, statusLabel, type Appointment, type Client } from './api.ts'
import { formatDate, formatTime } from './dates.ts'

export default function ClientPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [clients, setClients] = useState<Client[]>([])
  const [client, setClient] = useState<Client>()
  const [appointments, setAppointments] = useState<Appointment[]>([])

  useEffect(() => {
    api<Client[]>('/clients').then(setClients)
  }, [])

  useEffect(() => {
    if (!id) return
    api<Client>(`/clients/${id}`).then(setClient)
    api<Appointment[]>(`/appointments?client_id=${id}`).then((list) => setAppointments(list.reverse()))
  }, [id])

  return (
    <>
      <select aria-label="Client" value={id ?? ''} onChange={(e) => navigate(`/clients/${e.target.value}`)}>
        <option value="">Choose a client</option>
        {clients.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>

      {client && String(client.id) === id && (
        <>
          <h1>{client.name}</h1>
          <p className="muted">
            {client.phone} &middot; {client.email}
          </p>

          <h2>Dogs</h2>
          <ul className="dogs">
            {client.dogs?.map((dog) => (
              <li key={dog.id}>
                {dog.name}{' '}
                <span className="muted">
                  {dog.breed} &middot; {dog.size}
                </span>
              </li>
            ))}
          </ul>

          <h2>Appointments</h2>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Dog</th>
                <th>Service</th>
                <th>Groomer</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.id}>
                  <td>{formatDate(a.start_time)}</td>
                  <td>{formatTime(a.start_time)}</td>
                  <td>{a.dog.name}</td>
                  <td>{a.service.name}</td>
                  <td>{a.groomer.name}</td>
                  <td>
                    <span className={`pill ${a.status}`}>{statusLabel(a.status)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </>
  )
}
