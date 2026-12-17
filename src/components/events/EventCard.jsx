import { Link } from 'react-router-dom'
import { Badge, Card } from 'react-bootstrap'

export default function EventCard({ event }) {
  const img = event.image && (event.image.startsWith('http') ? event.image : null)

  return (
    <Card className="h-100 shadow-sm">
      {img && (
        <Card.Img variant="top" src={img} style={{ height: 140, objectFit: 'cover' }} alt="" />
      )}
      <Card.Body className="d-flex flex-column">
        <Card.Title className="fs-6">{event.name}</Card.Title>
        <Card.Text className="small text-muted flex-grow-1">
          {(event.introduction || '').slice(0, 90)}
          {(event.introduction || '').length > 90 ? '...' : ''}
        </Card.Text>
        <div className="mb-2">
          <Badge bg="secondary" className="me-1">
            {event.event_type}
          </Badge>
          <Badge bg={event.price_type === 'gratuit' ? 'success' : 'primary'}>
            {event.price_type === 'gratuit' ? 'Gratuit' : `${event.price} €`}
          </Badge>
        </div>
        <div className="small text-muted mb-2">
          {event.start_date} → {event.end_date}
        </div>
        <Link to={`/events/${event.id}`} className="stretched-link">
          Voir le détail
        </Link>
      </Card.Body>
    </Card>
  )
}