import { useForm } from 'react-hook-form'
import { Button, Form } from 'react-bootstrap'
import { apiRequest } from '../../services/api'

export default function CategoryForm({ onCreated }) {
  const { register, handleSubmit, reset } = useForm()

  const onSubmit = async (data) => {
    await apiRequest('/categories/store.php', {
      method: 'POST',
      body: JSON.stringify({ name: data.name }),
    })
    reset()
    onCreated?.()
  }

  return (
    <Form onSubmit={handleSubmit(onSubmit)} className="d-flex gap-2 mb-3">
      <Form.Control placeholder="Nom de la catégorie" {...register('name', { required: true })} />
      <Button type="submit">Ajouter</Button>
    </Form>
  )
}