import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Alert, Button, Col, Form, Row } from 'react-bootstrap'
import { apiRequest } from '../../services/api'
import { isSameCalendarDay, toApiDateTime } from '../../utils/eventDates'

export default function EventForm({ onSuccess }) {
  const [categories, setCategories] = useState([])
  const [catErr, setCatErr] = useState(null)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: {
      price_type: 'gratuit',
      event_type: 'presentiel',
      price: 0,
      image: '',
    },
  })

  const priceType = useWatch({ control, name: 'price_type' })
  const startDate = useWatch({ control, name: 'start_date' })
  const endDate = useWatch({ control, name: 'end_date' })

  useEffect(() => {
    apiRequest('/categories/index.php')
      .then((data) => {
        setCategories(data.categories || data.data || [])
      })
      .catch(() => setCatErr('Impossible de charger les catégories'))
  }, [])

  const onSubmit = async (data) => {
    if (isSameCalendarDay(data.start_date, data.end_date)) {
      alert('La date de fin doit être un autre jour que le début.')
      return
    }

    const body = {
      event_category_id: Number(data.event_category_id),
      name: data.name,
      event_type: data.event_type,
      price_type: data.price_type,
      price: data.price_type === 'payant' ? Number(data.price) : 0,
      max_participants: Number(data.max_participants),
      start_date: toApiDateTime(data.start_date),
      end_date: toApiDateTime(data.end_date),
      introduction: data.introduction,
      image: data.image || '',
    }

    try {
      await apiRequest('/events/store.php', {
        method: 'POST',
        body: JSON.stringify(body),
      })
      onSuccess?.()
    } catch (e) {
      alert(e.message)
    }
  }

  return (
    <Form onSubmit={handleSubmit(onSubmit)}>
      {catErr && <Alert variant="warning">{catErr}</Alert>}
      <Form.Group className="mb-2">
        <Form.Label>Nom *</Form.Label>
        <Form.Control {...register('name', { required: true })} />
      </Form.Group>
      <Form.Group className="mb-2">
        <Form.Label>Catégorie *</Form.Label>
        <Form.Select {...register('event_category_id', { required: true })}>
          <option value="">Choisir</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Form.Select>
      </Form.Group>
      <Row>
        <Col md={6}>
          <Form.Group className="mb-2">
            <Form.Label>Type</Form.Label>
            <Form.Select {...register('event_type')}>
              <option value="presentiel">Présentiel</option>
              <option value="distanciel">Distanciel</option>
            </Form.Select>
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-2">
            <Form.Label>Tarif</Form.Label>
            <Form.Select {...register('price_type')}>
              <option value="gratuit">Gratuit</option>
              <option value="payant">Payant</option>
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>
      {priceType === 'payant' && (
        <Form.Group className="mb-2">
          <Form.Label>Prix (€) *</Form.Label>
          <Form.Control type="number" min="1" step="0.01" {...register('price', { required: true })} />
        </Form.Group>
      )}
      <Form.Group className="mb-2">
        <Form.Label>Nombre max de participants *</Form.Label>
        <Form.Control type="number" min="1" {...register('max_participants', { required: true })} />
      </Form.Group>
      <Row>
        <Col md={6}>
          <Form.Group className="mb-2">
            <Form.Label>Date de début *</Form.Label>
            <Form.Control type="datetime-local" {...register('start_date', { required: true })} />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-2">
            <Form.Label>Date de fin *</Form.Label>
            <Form.Control
              type="datetime-local"
              {...register('end_date', {
                required: true,
                validate: (v) => !isSameCalendarDay(startDate, v) || 'Pas le même jour que le début',
              })}
            />
            {errors.end_date && <Form.Text className="text-danger">{errors.end_date.message}</Form.Text>}
          </Form.Group>
        </Col>
      </Row>
      <Form.Group className="mb-2">
        <Form.Label>Image (url ou nom fichier)</Form.Label>
        <Form.Control {...register('image')} />
      </Form.Group>
      <Form.Group className="mb-3">
        <Form.Label>Introduction *</Form.Label>
        <Form.Control as="textarea" rows={4} {...register('introduction', { required: true })} />
      </Form.Group>
      <Button type="submit">Publier l&apos;événement</Button>
    </Form>
  )
}