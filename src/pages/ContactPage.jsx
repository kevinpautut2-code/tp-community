import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Alert, Button, Form } from 'react-bootstrap'
import { apiRequest } from '../services/api'

export default function ContactPage() {
  const { register, handleSubmit, reset } = useForm()
  const [sent, setSent] = useState(false)
  const [err, setErr] = useState(null)
  const [loading, setLoading] = useState(false)

  const onSubmit = async (data) => {
    setErr(null)
    setSent(false)
    setLoading(true)
    try {
      await apiRequest('/contact/store.php', {
        method: 'POST',
        body: JSON.stringify({
          lastname: data.lastname,
          firstname: data.firstname,
          subject: data.subject,
          message: data.message,
        }),
      })
      setSent(true)
      reset()
    } catch (e) {
      setErr(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 500, margin: '0 auto' }}>
      <h2>Nous contacter</h2>
      <p className="text-muted">Un problème avec le site ? Envoie-nous un message.</p>
      {sent && <Alert variant="success">Message envoyé.</Alert>}
      {err && <Alert variant="danger">{err}</Alert>}
      <Form onSubmit={handleSubmit(onSubmit)}>
        <Form.Group className="mb-2">
          <Form.Label>Nom</Form.Label>
          <Form.Control {...register('lastname', { required: true })} />
        </Form.Group>
        <Form.Group className="mb-2">
          <Form.Label>Prénom</Form.Label>
          <Form.Control {...register('firstname', { required: true })} />
        </Form.Group>
        <Form.Group className="mb-2">
          <Form.Label>Sujet</Form.Label>
          <Form.Control {...register('subject', { required: true })} />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Message</Form.Label>
          <Form.Control as="textarea" rows={4} {...register('message', { required: true })} />
        </Form.Group>
        <Button type="submit" disabled={loading}>
          {loading ? 'Envoi...' : 'Envoyer'}
        </Button>
      </Form>
    </div>
  )
}