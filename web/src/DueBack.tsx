import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, type DueBacks, type DueDog } from './api.ts'
import { formatDay, formatSpan } from './dates.ts'

function rebookLink({ dog, last_service, last_groomer }: DueDog): string {
  const params = new URLSearchParams({
    dog_id: String(dog.id),
    service_id: String(last_service.id),
    groomer_id: String(last_groomer.id),
  })
  return `/book?${params}`
}

export default function DueBack() {
  const [dueBacks, setDueBacks] = useState<DueBacks>()

  useEffect(() => {
    api<DueBacks>('/due_backs').then(setDueBacks)
  }, [])

  if (!dueBacks) return null

  const households = dueBacks.households
  const dogCount = households.reduce((sum, household) => sum + household.dogs.length, 0)

  return (
    <>
      <h1>
        Due back <span className="muted">{dogCount} {dogCount === 1 ? 'dog' : 'dogs'}</span>
      </h1>
      <p className="muted">
        Regulars whose last visit is well past their usual gap and who have nothing booked. Most overdue first.
      </p>

      {households.length === 0 ? (
        <p className="card">Nobody is overdue.</p>
      ) : (
        <table className="due-back">
          <thead>
            <tr>
              <th>Client</th>
              <th>Dog</th>
              <th>Usually every</th>
              <th>Last visit</th>
              <th>Overdue by</th>
              <th>Last booking</th>
              <th></th>
            </tr>
          </thead>
          {households.map(({ client, dogs }) => (
            <tbody key={client.id}>
              {dogs.map((due, index) => (
                <tr key={due.dog.id}>
                  {index === 0 && (
                    <td rowSpan={dogs.length} className="household">
                      <Link to={`/clients/${client.id}`}>{client.name}</Link>
                      <div className="muted">{client.phone}</div>
                    </td>
                  )}
                  <td>
                    <span className="dog">{due.dog.name}</span> <span className="muted">{due.dog.breed}</span>
                  </td>
                  <td>{formatSpan(due.usual_gap_days)}</td>
                  <td>{formatDay(due.last_visit)}</td>
                  <td className="overdue">{formatSpan(due.overdue_days)}</td>
                  <td>
                    {due.last_service.name} <span className="muted">with {due.last_groomer.name}</span>
                  </td>
                  <td>
                    <Link to={rebookLink(due)} className="button">
                      Rebook
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      )}
    </>
  )
}
