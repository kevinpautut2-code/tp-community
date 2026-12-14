import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Button, Form } from 'react-bootstrap'
import { clearAuthError, fetchMe, loginUser } from '../features/auth/authSlice'

export default function LoginPage() {
  const { register, handleSubmit } = useForm()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error } = useSelector((s) => s.auth)

  const onSubmit = async (data) => {
    const result = await dispatch(loginUser(data))
    if (loginUser.fulfilled.match(result)) {
      await dispatch(fetchMe())
      navigate('/dashboard')
    }
  }

  return (
    <div style={{ maxWidth: 420, margin: '0 auto' }}>
      <h2>Connexion</h2>
      {error && (
        <Alert variant="danger" onClose={() => dispatch(clearAuthError())} dismissible>
          {error}
        </Alert>
      )}
      <Form onSubmit={handleSubmit(onSubmit)}>
        <Form.Group className="mb-3">
          <Form.Label>Pseudo ou email</Form.Label>
          <Form.Control {...register('login', { required: true })} />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Mot de passe</Form.Label>
          <Form.Control type="password" {...register('password', { required: true })} />
        </Form.Group>
        <Button type="submit" disabled={loading}>
          {loading ? 'Chargement...' : 'Se connecter'}
        </Button>
      </Form>
      <p className="mt-3">
        Pas encore de compte ? <Link to="/register">Inscription</Link>
      </p>
    </div>
  )
}