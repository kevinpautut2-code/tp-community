import { useEffect, useState } from 'react'
import { Col, Row, Spinner } from 'react-bootstrap'
import { apiRequest } from '../services/api'
import EventCard from '../components/events/EventCard'

// jour 2 normalement mais je mets la liste déjà
export default function EventsPage() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiRequest('/events/index.php')
      .then((data) => {
        setEvents(data.events || data.data || [])
      })
      .catch(() => setEvents([]))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner animation="border" />

  return (
    <div>
      <h2>Événements</h2>
      {events.length === 0 ? (
        <p>Aucun événement pour le moment.</p>
      ) : (
        <Row className="g-3">
          {events.map((ev) => (
            <Col key={ev.id} md={6} lg={4}>
              <EventCard event={ev} />
            </Col>
          ))}
        </Row>
      )}
      <p className="mt-3 text-muted small">
        Création d&apos;events premium → à faire plus tard sur /dashboard
      </p>
    </div>
  )
}