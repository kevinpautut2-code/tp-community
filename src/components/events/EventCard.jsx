import { Link } from 'react-router-dom'
import { Card, Badge } from 'react-bootstrap'

export default function EventCard({ event }) {
  return (
    <Card>
      <Card.Body>
        <Card.Title>{event.name}</Card.Title>
        <Card.Text className="text-truncate">{event.introduction}</Card.Text>
        <Badge bg="secondary" className="me-1">
          {event.event_type}
        </Badge>
        <Badge bg={event.price_type === 'gratuit' ? 'success' : 'primary'}>
          {event.price_type === 'gratuit' ? 'Gratuit' : `${event.price}€`}
        </Badge>
        <div className="mt-2">
          <Link to={`/events/${event.id}`}>Voir le détail</Link>
        </div>
      </Card.Body>
    </Card>
  )
}