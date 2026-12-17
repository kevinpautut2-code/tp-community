import { Link, useNavigate } from 'react-router-dom'
import EventForm from '../components/events/EventForm'

export default function CreateEventPage() {
  const navigate = useNavigate()

  return (
    <div>
      <h2>Proposer un événement</h2>
      <p className="text-muted">Réservé aux membres premium.</p>
      <EventForm
        onSuccess={() => {
          alert('Event créé !')
          navigate('/events')
        }}
      />
      <Link to="/events" className="d-inline-block mt-3">
        Retour liste
      </Link>
    </div>
  )
}