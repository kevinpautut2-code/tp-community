import { useEffect, useState } from 'react'
import { Button, Col, Form, Row } from 'react-bootstrap'
import { apiRequest } from '../../services/api'

const empty = {
  q: '',
  type: '',
  price_type: '',
  date_filter: '',
  category_id: '',
}

export default function EventFilters({ onFilter }) {
  const [filters, setFilters] = useState(empty)
  const [categories, setCategories] = useState([])

  useEffect(() => {
    apiRequest('/categories/index.php')
      .then((data) => setCategories(data.categories || data.data || []))
      .catch(() => {})
  }, [])

  const change = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value })
  }

  const submit = (e) => {
    e.preventDefault()
    onFilter(filters)
  }

  const reset = () => {
    setFilters(empty)
    onFilter(empty)
  }

  return (
    <Form onSubmit={submit} className="border rounded p-3 mb-4 bg-white">
      <Row className="g-2">
        <Col md={4}>
          <Form.Control name="q" placeholder="Recherche..." value={filters.q} onChange={change} />
        </Col>
        <Col md={2}>
          <Form.Select name="type" value={filters.type} onChange={change}>
            <option value="">Type</option>
            <option value="presentiel">Présentiel</option>
            <option value="distanciel">Distanciel</option>
          </Form.Select>
        </Col>
        <Col md={2}>
          <Form.Select name="price_type" value={filters.price_type} onChange={change}>
            <option value="">Prix</option>
            <option value="gratuit">Gratuit</option>
            <option value="payant">Payant</option>
          </Form.Select>
        </Col>
        <Col md={2}>
          <Form.Select name="date_filter" value={filters.date_filter} onChange={change}>
            <option value="">Dates</option>
            <option value="upcoming">À venir</option>
            <option value="past">Passés</option>
          </Form.Select>
        </Col>
        <Col md={2}>
          <Form.Select name="category_id" value={filters.category_id} onChange={change}>
            <option value="">Catégorie</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Form.Select>
        </Col>
      </Row>
      <div className="mt-2">
        <Button type="submit" size="sm" className="me-2">
          Filtrer
        </Button>
        <Button type="button" size="sm" variant="outline-secondary" onClick={reset}>
          Reset
        </Button>
      </div>
    </Form>
  )
}