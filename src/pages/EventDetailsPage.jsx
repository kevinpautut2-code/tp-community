import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Alert, Spinner } from 'react-bootstrap'
import { apiRequest } from '../services/api'

export default function EventDetailsPage() {
  const { id } = useParams()
  const [event, setEvent] = useState(null)
  const [err, setErr] = useState(null)

  useEffect(() => {
    apiRequest(`/events/show.php?id=${id}`)
      .then((data) => setEvent(data.event || data.data))
      .catch((e) => setErr(e.message))
  }, [id])

  if (!event && !err) return <Spinner animation="border" />
  if (err) return <Alert variant="danger">{err}</Alert>

  return (
    <div>
      <h2>{event.name}</h2>
      <p>{event.introduction}</p>
      <ul>
        <li>Type : {event.event_type}</li>
        <li>
          Prix : {event.price_type === 'gratuit' ? 'Gratuit' : `${event.price} €`}
        </li>
        <li>Début : {event.start_date}</li>
        <li>Fin : {event.end_date}</li>
      </ul>
    </div>
  )
}