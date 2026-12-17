import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Button, Col, Row, Spinner } from 'react-bootstrap'
import EventCard from '../components/events/EventCard'
import EventFilters from '../components/events/EventFilters'
import { fetchEvents } from '../features/events/eventsSlice'
import { isPremium } from '../utils/userHelpers'

export default function EventsPage() {
  const dispatch = useDispatch()
  const { list, loading } = useSelector((s) => s.events)
  const { user } = useSelector((s) => s.auth)
  const premium = isPremium(user)

  useEffect(() => {
    dispatch(fetchEvents({ date_filter: 'upcoming' }))
  }, [dispatch])

  const applyFilters = (filters) => {
    dispatch(fetchEvents(filters))
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Événements</h2>
        {premium && (
          <Button as={Link} to="/events/create" variant="success" size="sm">
            + Proposer un event
          </Button>
        )}
      </div>
      <EventFilters onFilter={applyFilters} />
      {loading ? (
        <Spinner animation="border" />
      ) : list.length === 0 ? (
        <p>Aucun événement trouvé.</p>
      ) : (
        <Row className="g-3">
          {list.map((ev) => (
            <Col key={ev.id} sm={6} lg={4}>
              <EventCard event={ev} />
            </Col>
          ))}
        </Row>
      )}
    </div>
  )
}