import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { Alert, Badge, Button, Card, Col, Form, Row, Tab, Tabs } from 'react-bootstrap'
import { fetchMe, updateProfile } from '../features/auth/authSlice'
import { loadSkills, addSkill } from '../features/skills/skillsSlice'
import { apiRequest } from '../services/api'
import { isAdmin, isPremium } from '../utils/userHelpers'

function EventMiniList({ items, showLike, onLike }) {
  if (!items.length) return <p className="text-muted small">Rien ici.</p>
  return (
    <ul className="list-unstyled mb-0">
      {items.map((ev) => (
        <li key={ev.id} className="border-bottom py-2">
          <Link to={`/events/${ev.id}`}>{ev.name}</Link>
          <span className="small text-muted d-block">
            {ev.start_date} — {ev.price_type === 'payant' ? `${ev.price}€` : 'gratuit'}
          </span>
          {showLike && ev.creator_id && (
            <Button size="sm" variant="outline-success" className="mt-1" onClick={() => onLike(ev.creator_id)}>
              +1 organisateur
            </Button>
          )}
        </li>
      ))}
    </ul>
  )
}

export default function DashboardPage() {
  const dispatch = useDispatch()
  const { user, loading } = useSelector((s) => s.auth)
  const { list: skills } = useSelector((s) => s.skills)
  const premium = isPremium(user)

  const [myRegsUp, setMyRegsUp] = useState([])
  const [myRegsPast, setMyRegsPast] = useState([])
  const [myEvUp, setMyEvUp] = useState([])
  const [myEvPast, setMyEvPast] = useState([])
  const [payments, setPayments] = useState([])
  const [statsMsg, setStatsMsg] = useState(null)

  const profileForm = useForm()
  const skillForm = useForm()

  useEffect(() => {
    dispatch(fetchMe())
  }, [dispatch])

  useEffect(() => {
    if (user) {
      profileForm.reset({
        pseudo: user.pseudo || '',
        email: user.email || '',
        lastname: user.lastname || '',
        firstname: user.firstname || '',
        birthdate: user.birthdate || '',
        address: user.address || '',
        postal_code: user.postal_code || '',
        city: user.city || '',
        phone: user.phone || '',
        avatar: user.avatar || '',
        password: '',
      })
    }
  }, [user, profileForm])

  useEffect(() => {
    if (premium && user?.id) {
      dispatch(loadSkills(user.id))
      const uid = user.id
      Promise.all([
        apiRequest(`/events/index.php?registered_user_id=${uid}&date_filter=upcoming`),
        apiRequest(`/events/index.php?registered_user_id=${uid}&date_filter=past`),
        apiRequest(`/events/index.php?creator_id=${uid}&date_filter=upcoming`),
        apiRequest(`/events/index.php?creator_id=${uid}&date_filter=past`),
        apiRequest('/payments/index.php'),
      ])
        .then(([r1, r2, r3, r4, pay]) => {
          setMyRegsUp(r1.events || r1.data || [])
          setMyRegsPast(r2.events || r2.data || [])
          setMyEvUp(r3.events || r3.data || [])
          setMyEvPast(r4.events || r4.data || [])
          setPayments(pay.payments || pay.data || [])
        })
        .catch(() => {})
    }
  }, [premium, user, dispatch])

  const saveProfile = async (data) => {
    await dispatch(updateProfile(data))
    dispatch(fetchMe())
    alert('Profil mis à jour')
  }

  const saveSkill = async (data) => {
    await dispatch(
      addSkill({
        title: data.title,
        description: data.description,
        daily_price: Number(data.daily_price),
      })
    )
    skillForm.reset()
    dispatch(loadSkills(user.id))
  }

  const likeOrganizer = async (liked_user_id) => {
    try {
      await apiRequest('/users/like.php', {
        method: 'POST',
        body: JSON.stringify({ liked_user_id }),
      })
      alert('Like envoyé')
    } catch (e) {
      alert(e.message)
    }
  }

  const totalGagne = () => {
    if (user?.total_earnings != null) return Number(user.total_earnings)
    if (user?.earnings != null) return Number(user.earnings)
    return payments
      .filter((p) => {
        const t = p.type || p.payment_type || ''
        return t === 'event' || t === 'event_registration' || p.event_id
      })
      .reduce((s, p) => s + Number(p.amount || p.organizer_amount || 0), 0)
  }

  const demanderVersement = async () => {
    setStatsMsg(null)
    try {
      const res = await apiRequest('/payments/request-payout.php', { method: 'POST', body: '{}' })
      setStatsMsg(res.message || 'Demande de versement envoyée.')
      dispatch(fetchMe())
    } catch (e) {
      setStatsMsg(e.message)
    }
  }

  if (loading && !user) {
    return <p>Chargement du profil...</p>
  }

  const gains = totalGagne()

  return (
    <div>
      <h2>Mon dashboard</h2>
      {user && (
        <p>
          Bonjour <strong>{user.pseudo}</strong>{' '}
          {isAdmin(user) && <Badge bg="danger">Admin</Badge>}{' '}
          {premium && !isAdmin(user) ? (
            <Badge bg="warning">Premium</Badge>
          ) : (
            !isAdmin(user) && <Badge bg="secondary">Gratuit</Badge>
          )}
        </p>
      )}

      <Row className="g-3">
        <Col lg={6}>
          <Card className="mb-3">
            <Card.Header>Mon profil</Card.Header>
            <Card.Body>
              {premium && (
                <div className="border rounded p-2 mb-3 bg-light">
                  <strong>Statistiques organisateur</strong>
                  <div className="small mt-1">
                    Argent généré (brut) : <strong>{gains.toFixed(2)} €</strong>
                  </div>
                  <div className="small">
                    Events créés : {myEvUp.length + myEvPast.length} — Inscriptions reçues via paiements
                    : {payments.length}
                  </div>
                  {statsMsg && <Alert variant="success" className="mt-2 mb-2 py-1">{statsMsg}</Alert>}
                  <Button size="sm" onClick={demanderVersement}>
                    Demander le paiement de mon argent
                  </Button>
                </div>
              )}
              <Form onSubmit={profileForm.handleSubmit(saveProfile)}>
                <Form.Group className="mb-2">
                  <Form.Label>Pseudo</Form.Label>
                  <Form.Control {...profileForm.register('pseudo')} />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label>Email</Form.Label>
                  <Form.Control {...profileForm.register('email')} />
                </Form.Group>
                <Row>
                  <Col>
                    <Form.Group className="mb-2">
                      <Form.Label>Nom</Form.Label>
                      <Form.Control {...profileForm.register('lastname')} />
                    </Form.Group>
                  </Col>
                  <Col>
                    <Form.Group className="mb-2">
                      <Form.Label>Prénom</Form.Label>
                      <Form.Control {...profileForm.register('firstname')} />
                    </Form.Group>
                  </Col>
                </Row>
                <Form.Group className="mb-2">
                  <Form.Label>Nouveau mot de passe (vide = inchangé)</Form.Label>
                  <Form.Control type="password" {...profileForm.register('password')} />
                </Form.Group>
                <Button type="submit" size="sm">
                  Enregistrer
                </Button>
              </Form>
              {!premium && (
                <Alert variant="info" className="mt-3 mb-0">
                  Passe en premium pour events, contacts, etc.{' '}
                  <Link to="/premium">Voir l&apos;offre</Link>
                </Alert>
              )}
            </Card.Body>
          </Card>
        </Col>

        {premium && (
          <Col lg={6}>
            <Card className="mb-3">
              <Card.Header>Mes compétences</Card.Header>
              <Card.Body>
                <Form onSubmit={skillForm.handleSubmit(saveSkill)} className="mb-3">
                  <Form.Group className="mb-2">
                    <Form.Label>Titre</Form.Label>
                    <Form.Control {...skillForm.register('title', { required: true })} />
                  </Form.Group>
                  <Form.Group className="mb-2">
                    <Form.Label>Description</Form.Label>
                    <Form.Control as="textarea" rows={2} {...skillForm.register('description')} />
                  </Form.Group>
                  <Form.Group className="mb-2">
                    <Form.Label>Prix journalier (€)</Form.Label>
                    <Form.Control type="number" {...skillForm.register('daily_price', { required: true })} />
                  </Form.Group>
                  <Button type="submit" size="sm">
                    Ajouter
                  </Button>
                </Form>
                {skills.length === 0 ? (
                  <p className="text-muted mb-0">Aucune compétence.</p>
                ) : (
                  <ul className="mb-0">
                    {skills.map((s) => (
                      <li key={s.id}>
                        {s.title} — {s.daily_price}€/jour
                      </li>
                    ))}
                  </ul>
                )}
              </Card.Body>
            </Card>

            <Card className="mb-3">
              <Card.Header>Événements</Card.Header>
              <Card.Body>
                <Button as={Link} to="/events/create" size="sm" className="mb-3">
                  Créer un event
                </Button>
                <Tabs defaultActiveKey="ins" className="mb-2">
                  <Tab eventKey="ins" title="Mes inscriptions">
                    <p className="small fw-bold mb-1">En cours</p>
                    <EventMiniList items={myRegsUp} />
                    <p className="small fw-bold mt-2 mb-1">Passées</p>
                    <EventMiniList items={myRegsPast} showLike onLike={likeOrganizer} />
                  </Tab>
                  <Tab eventKey="orga" title="Mes events">
                    <p className="small fw-bold mb-1">En cours</p>
                    <EventMiniList items={myEvUp} />
                    <p className="small fw-bold mt-2 mb-1">Passés</p>
                    <EventMiniList items={myEvPast} />
                  </Tab>
                </Tabs>
              </Card.Body>
            </Card>

            <Card>
              <Card.Body>
                <Button as={Link} to="/contacts" variant="outline-primary" className="me-2" size="sm">
                  Contacts
                </Button>
                <Button as={Link} to="/messages" variant="outline-primary" size="sm">
                  Messages
                </Button>
              </Card.Body>
            </Card>
          </Col>
        )}
      </Row>
    </div>
  )
}