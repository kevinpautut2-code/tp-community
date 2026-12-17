import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Button, Col, Form, Row } from 'react-bootstrap'
import { clearAuthError, registerUser } from '../features/auth/authSlice'

export default function RegisterPage() {
  const { register, handleSubmit } = useForm({
    defaultValues: {
      user_status_id: '1',
      avatar: 'avatar.png',
    },
  })
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error } = useSelector((s) => s.auth)

  const onSubmit = async (data) => {
    if (!import.meta.env.VITE_PROJECT_KEY) {
      alert('Fichier .env manquant : ajoute VITE_PROJECT_KEY et redémarre npm run dev')
      return
    }
    const payload = {
      pseudo: data.pseudo,
      email: data.email,
      password: data.password,
      avatar: data.avatar || 'avatar.png',
      lastname: data.lastname,
      firstname: data.firstname,
      birthdate: data.birthdate || '2000-01-01',
      address: (data.address || '').trim() || '1 rue inconnue',
      postal_code: (data.postal_code || '').trim() || '75000',
      city: (data.city || '').trim() || 'Paris',
      phone: data.phone || '',
      user_status_id: Number(data.user_status_id),
    }
    const result = await dispatch(registerUser(payload))
    if (registerUser.fulfilled.match(result)) {
      alert('Inscription ok ! Vérifie tes mails.')
      navigate('/dashboard')
      return
    }
    if (registerUser.rejected.match(result)) {
      const msg = (result.payload || '').toLowerCase()
      if (msg.includes('déjà') || msg.includes('deja') || msg.includes('exist') || msg.includes('pris')) {
        alert('Ce pseudo ou cet email existe déjà. Essaie Connexion avec ton mot de passe.')
      }
    }
  }

  return (
    <div>
      <h2>Inscription</h2>
      {error && (
        <Alert variant="danger" dismissible onClose={() => dispatch(clearAuthError())}>
          {error}
          <div className="small mt-1">
            Si tu t&apos;es déjà inscrit avant, va sur{' '}
            <Link to="/login">Connexion</Link>. Sinon change de pseudo / email.
          </div>
        </Alert>
      )}
      <Form onSubmit={handleSubmit(onSubmit)}>
        <Row>
          <Col md={6}>
            <Form.Group className="mb-2">
              <Form.Label>Pseudo *</Form.Label>
              <Form.Control {...register('pseudo', { required: true })} />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group className="mb-2">
              <Form.Label>Email *</Form.Label>
              <Form.Control type="email" {...register('email', { required: true })} />
            </Form.Group>
          </Col>
        </Row>
        <Form.Group className="mb-2">
          <Form.Label>Mot de passe *</Form.Label>
          <Form.Control type="password" {...register('password', { required: true, minLength: 6 })} />
        </Form.Group>
        <Form.Group className="mb-2">
          <Form.Label>Avatar (nom du fichier)</Form.Label>
          <Form.Control {...register('avatar')} />
        </Form.Group>
        <Row>
          <Col md={6}>
            <Form.Group className="mb-2">
              <Form.Label>Nom *</Form.Label>
              <Form.Control {...register('lastname', { required: true })} />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group className="mb-2">
              <Form.Label>Prénom *</Form.Label>
              <Form.Control {...register('firstname', { required: true })} />
            </Form.Group>
          </Col>
        </Row>
        <Form.Group className="mb-2">
          <Form.Label>Date de naissance</Form.Label>
          <Form.Control type="date" {...register('birthdate')} />
        </Form.Group>
        <Form.Group className="mb-2">
          <Form.Label>Adresse</Form.Label>
          <Form.Control {...register('address')} />
        </Form.Group>
        <Row>
          <Col md={4}>
            <Form.Group className="mb-2">
              <Form.Label>Code postal</Form.Label>
              <Form.Control {...register('postal_code')} />
            </Form.Group>
          </Col>
          <Col md={8}>
            <Form.Group className="mb-2">
              <Form.Label>Ville</Form.Label>
              <Form.Control {...register('city')} />
            </Form.Group>
          </Col>
        </Row>
        <Form.Group className="mb-2">
          <Form.Label>Téléphone</Form.Label>
          <Form.Control {...register('phone')} />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Statut</Form.Label>
          <Form.Select {...register('user_status_id')}>
            <option value="1">Utilisateur</option>
            <option value="2">Organisateur</option>
          </Form.Select>
        </Form.Group>
        <Button type="submit" disabled={loading}>
          {loading ? 'Envoi...' : "Créer mon compte"}
        </Button>
      </Form>
      <p className="mt-3">
        Déjà inscrit ? <Link to="/login">Connexion</Link>
      </p>
    </div>
  )
}