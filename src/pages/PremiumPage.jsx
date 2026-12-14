import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { Alert, Button, Form } from 'react-bootstrap'
import { apiRequest } from '../services/api'
import { fetchMe } from '../features/auth/authSlice'
import { useState } from 'react'

export default function PremiumPage() {
  const { register, handleSubmit } = useForm({
    defaultValues: {
      payment_method: 'stripe',
      amount: 19.99,
    },
  })
  const dispatch = useDispatch()
  const { user } = useSelector((s) => s.auth)
  const [msg, setMsg] = useState(null)
  const [err, setErr] = useState(null)

  const onSubmit = async (data) => {
    setMsg(null)
    setErr(null)
    try {
      await apiRequest('/payments/premium.php', {
        method: 'POST',
        body: JSON.stringify({
          payment_method: data.payment_method,
          amount: Number(data.amount),
        }),
      })
      setMsg('Paiement enregistré ! (stripe simulé)')
      dispatch(fetchMe())
    } catch (e) {
      setErr(e.message)
    }
  }

  const premium =
    user?.is_premium === 1 || user?.is_premium === true || user?.is_premium === '1'

  if (premium) {
    return <Alert variant="success">Tu es déjà membre premium.</Alert>
  }

  return (
    <div style={{ maxWidth: 450 }}>
      <h2>Passer Premium</h2>
      <p>19,99€ pour accéder aux événements premium, compétences, contacts et messages.</p>
      {msg && <Alert variant="success">{msg}</Alert>}
      {err && <Alert variant="danger">{err}</Alert>}
      <Form onSubmit={handleSubmit(onSubmit)}>
        <Form.Group className="mb-3">
          <Form.Label>Moyen de paiement</Form.Label>
          <Form.Select {...register('payment_method')}>
            <option value="stripe">Stripe (simulation)</option>
            <option value="cheque">Chèque</option>
          </Form.Select>
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Montant</Form.Label>
          <Form.Control type="number" step="0.01" {...register('amount')} />
        </Form.Group>
        <Button type="submit">Payer</Button>
      </Form>
    </div>
  )
}