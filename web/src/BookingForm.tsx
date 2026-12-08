import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, type Client, type Dog, type Groomer, type Service } from './api.ts'

export default function BookingForm() {
  const navigate = useNavigate()
  const [clients, setClients] = useState<Client[]>([])
  const [dogs, setDogs] = useState<Dog[]>([])
  const [groomers, setGroomers] = useState<Groomer[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [clientId, setClientId] = useState('')
  const [dogId, setDogId] = useState('')
  const [groomerId, setGroomerId] = useState('')
  const [serviceId, setServiceId] = useState('')
  const [startTime, setStartTime] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api<Client[]>('/clients').then(setClients)
    api<Dog[]>('/dogs').then(setDogs)
    api<Groomer[]>('/groomers').then(setGroomers)
    api<Service[]>('/services').then(setServices)
  }, [])

  async function submit(event: FormEvent) {
    event.preventDefault()
    try {
      await api('/appointments', 'POST', {
        appointment: { dog_id: dogId, groomer_id: groomerId, service_id: serviceId, start_time: startTime },
      })
      navigate(`/?date=${startTime.slice(0, 10)}`)
    } catch (e) {
      setError(String(e))
    }
  }

  return (
    <form onSubmit={submit}>
      <h1>Book an appointment</h1>
      <label>
        Client
        <select required value={clientId} onChange={(e) => { setClientId(e.target.value); setDogId('') }}>
          <option value=""></option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Dog
        <select required value={dogId} onChange={(e) => setDogId(e.target.value)}>
          <option value=""></option>
          {dogs
            .filter((d) => String(d.client_id) === clientId)
            .map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.breed}, {d.size})
              </option>
            ))}
        </select>
      </label>
      <label>
        Service
        <select required value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
          <option value=""></option>
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}, {s.duration_minutes} min, ${Number(s.price)}
            </option>
          ))}
        </select>
      </label>
      <label>
        Groomer
        <select required value={groomerId} onChange={(e) => setGroomerId(e.target.value)}>
          <option value=""></option>
          {groomers.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Start
        <input type="datetime-local" required step={900} value={startTime} onChange={(e) => setStartTime(e.target.value)} />
      </label>
      <button type="submit">Book</button>
      {error && <p className="error">{error}</p>}
    </form>
  )
}
