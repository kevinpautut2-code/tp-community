import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { Alert, Badge, Button, Card, Col, Form, ListGroup, Row, Spinner } from 'react-bootstrap'
import { apiRequest } from '../services/api'
import { isPremium } from '../utils/userHelpers'
import { isEventMessageVisible } from '../utils/eventMessages'

const SITE_FEE = 0.1

function participantCount(event) {
  return (
    Number(event.participants_count || event.registered_count || event.nb_participants || 0)
  )
}

export default function EventDetailsPage() {
  const { id } = useParams()
  const { user, token } = useSelector((s) => s.auth)
  const premium = isPremium(user)

  const [event, setEvent] = useState(null)
  const [messages, setMessages] = useState([])
  const [err, setErr] = useState(null)
  const [regMsg, setRegMsg] = useState(null)
  const [refresh, setRefresh] = useState(0)

  const msgForm = useForm()
  const regForm = useForm({ defaultValues: { payment_method: 'stripe' } })

  const load = useCallback(() => {
    apiRequest(`/events/show.php?id=${id}`)
      .then((data) => {
        const ev = data.event || data.data
        setEvent(ev)
        const msgs = data.messages || ev?.messages || []
        setMessages(Array.isArray(msgs) ? msgs : [])
      })
      .catch((e) => setErr(e.message))
  }, [id])

  useEffect(() => {
    load()
  }, [load, refresh])

  const reload = () => setRefresh((x) => x + 1)

  const onRegister = async (data) => {
    setRegMsg(null)
    try {
      await apiRequest('/events/register.php', {
        method: 'POST',
        body: JSON.stringify({
          event_id: Number(id),
          payment_method: event.price_type === 'payant' ? data.payment_method : 'stripe',
        }),
      })
      setRegMsg('Inscription enregistrée, mail de confirmation envoyé.')
      reload()
    } catch (e) {
      setRegMsg(e.message)
    }
  }

  const onPostMessage = async (data) => {
    if (!token) {
      alert('Connecte-toi pour poster un message')
      return
    }
    await apiRequest('/events/message.php', {
      method: 'POST',
      body: JSON.stringify({ event_id: Number(id), message: data.message }),
    })
    msgForm.reset()
    reload()
  }

  const moderateMessage = async (messageId) => {
    try {
      await apiRequest('/events/message-moderate.php', {
        method: 'POST',
        body: JSON.stringify({ message_id: messageId, event_id: Number(id) }),
      })
      reload()
    } catch (e) {
      alert(e.message)
    }
  }

  if (!event && !err) return <Spinner animation="border" />
  if (err) return <Alert variant="danger">{err}</Alert>

  const full = participantCount(event) >= Number(event.max_participants)
  const isOrganizer = user?.id === event.creator_id || user?.id === event.user_id
  const visibleMessages = messages.filter(isEventMessageVisible)

  const netForOrganizer =
    event.price_type === 'payant' ? (Number(event.price) * (1 - SITE_FEE)).toFixed(2) : null

  return (
    <Row>
      <Col lg={8}>
        <h2>{event.name}</h2>
        <div className="mb-2">
          <Badge bg="secondary" className="me-1">
            {event.event_type}
          </Badge>
          <Badge bg={event.price_type === 'gratuit' ? 'success' : 'primary'}>
            {event.price_type === 'gratuit' ? 'Gratuit' : `${event.price} €`}
          </Badge>
        </div>
        {event.image && event.image.startsWith('http') && (
          <img src={event.image} alt="" className="img-fluid rounded mb-3" />
        )}
        <p>{event.introduction}</p>
        <ul>
          <li>
            Participants : {participantCount(event)} / {event.max_participants}
          </li>
          <li>Début : {event.start_date}</li>
          <li>Fin : {event.end_date}</li>
          {event.creator_pseudo && <li>Organisateur : {event.creator_pseudo}</li>}
        </ul>

        <Card className="mb-4">
          <Card.Header>Discussion</Card.Header>
          <Card.Body>
            {visibleMessages.length === 0 && <p className="text-muted">Pas encore de messages.</p>}
            <ListGroup className="mb-3">
              {visibleMessages.map((m) => (
                <ListGroup.Item key={m.id}>
                  <div className="d-flex justify-content-between">
                    <strong>{m.user_pseudo || m.pseudo || 'Membre'}</strong>
                    {isOrganizer && (
                      <Button size="sm" variant="outline-danger" onClick={() => moderateMessage(m.id)}>
                        Modérer
                      </Button>
                    )}
                  </div>
                  <p className="mb-0 mt-1">{m.message}</p>
                </ListGroup.Item>
              ))}
            </ListGroup>
            <Form onSubmit={msgForm.handleSubmit(onPostMessage)}>
              <Form.Group>
                <Form.Control
                  as="textarea"
                  rows={2}
                  placeholder="Ton message..."
                  {...msgForm.register('message', { required: true })}
                />
              </Form.Group>
              <Button type="submit" size="sm" className="mt-2">
                Publier
              </Button>
            </Form>
          </Card.Body>
        </Card>
      </Col>

      <Col lg={4}>
        <Card>
          <Card.Header>Inscription</Card.Header>
          <Card.Body>
            {!premium && <Alert variant="warning">Premium requis pour s&apos;inscrire.</Alert>}
            {premium && full && (
              <Alert variant="danger">Complet, plus de place disponible.</Alert>
            )}
            {premium && !full && (
              <>
                {event.price_type === 'payant' && (
                  <p className="small text-muted">
                    Paiement par Stripe. Le site prélève {SITE_FEE * 100}% : l&apos;organisateur
                    reçoit environ {netForOrganizer} € par inscription.
                  </p>
                )}
                {regMsg && <Alert variant="info">{regMsg}</Alert>}
                <Form onSubmit={regForm.handleSubmit(onRegister)}>
                  {event.price_type === 'payant' && (
                    <Form.Group className="mb-2">
                      <Form.Label>Paiement</Form.Label>
                      <Form.Select {...regForm.register('payment_method')}>
                        <option value="stripe">Stripe</option>
                        <option value="cheque">Chèque</option>
                      </Form.Select>
                    </Form.Group>
                  )}
                  <Button type="submit">Je m&apos;inscris</Button>
                </Form>
              </>
            )}
          </Card.Body>
        </Card>
      </Col>
    </Row>
  )
}