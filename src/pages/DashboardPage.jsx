import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { Alert, Badge, Button, Card, Col, Form, Row } from 'react-bootstrap'
import { fetchMe, updateProfile } from '../features/auth/authSlice'
import { loadSkills, addSkill } from '../features/skills/skillsSlice'

function userIsPremium(user) {
  if (!user) return false
  return user.is_premium === 1 || user.is_premium === true || user.is_premium === '1'
}

export default function DashboardPage() {
  const dispatch = useDispatch()
  const { user, loading } = useSelector((s) => s.auth)
  const { list: skills } = useSelector((s) => s.skills)
  const premium = userIsPremium(user)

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

  if (loading && !user) {
    return <p>Chargement du profil...</p>
  }

  return (
    <div>
      <h2>Mon dashboard</h2>
      {user && (
        <p>
          Bonjour <strong>{user.pseudo}</strong>{' '}
          {premium ? <Badge bg="warning">Premium</Badge> : <Badge bg="secondary">Gratuit</Badge>}
        </p>
      )}

      <Row className="g-3">
        <Col lg={6}>
          <Card>
            <Card.Header>Mon profil</Card.Header>
            <Card.Body>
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
                  Passe en premium pour débloquer contacts, messages et compétences.{' '}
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
                  <p className="text-muted mb-0">Aucune compétence pour l&apos;instant.</p>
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
            <Card>
              <Card.Body>
                <Card.Title>Réseau</Card.Title>
                <Button as={Link} to="/contacts" variant="outline-primary" className="me-2">
                  Mes contacts
                </Button>
                <Button as={Link} to="/messages" variant="outline-primary">
                  Mes messages
                </Button>
              </Card.Body>
            </Card>
          </Col>
        )}
      </Row>
    </div>
  )
}