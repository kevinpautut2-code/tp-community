import { useCallback, useEffect, useState } from 'react'
import { Alert, Button, Form, ListGroup, Tab, Tabs } from 'react-bootstrap'
import { apiRequest } from '../../services/api'
import CategoryForm from '../../components/categories/CategoryForm'

export default function AdminPage() {
  const [categories, setCategories] = useState([])
  const [pendingMessages, setPendingMessages] = useState([])
  const [users, setUsers] = useState([])
  const [err, setErr] = useState(null)
  const [ok, setOk] = useState(null)

  const loadCategories = useCallback(() => {
    apiRequest('/categories/index.php')
      .then((data) => setCategories(data.categories || data.data || []))
      .catch((e) => setErr(e.message))
  }, [])

  const loadPending = useCallback(() => {
    apiRequest('/events/messages-moderation.php')
      .then((data) => {
        setPendingMessages(data.messages || data.data || [])
      })
      .catch((e) => setErr(e.message))
  }, [])

  const loadUsers = useCallback(() => {
    apiRequest('/users/index.php')
      .then((data) => setUsers(data.users || data.data || []))
      .catch((e) => setErr(e.message))
  }, [])

  useEffect(() => {
    loadCategories()
    loadPending()
    loadUsers()
  }, [loadCategories, loadPending, loadUsers])

  const validateMessage = async (message_id, action) => {
    setErr(null)
    setOk(null)
    try {
      const res = await apiRequest('/events/message-moderate-validate.php', {
        method: 'POST',
        body: JSON.stringify({ message_id, action }),
      })
      setOk(res.message || 'Décision enregistrée')
      loadPending()
    } catch (e) {
      setErr(e.message)
    }
  }

  const changeStatus = async (user_id, user_status_id) => {
    setErr(null)
    setOk(null)
    try {
      const res = await apiRequest('/users/update-status.php', {
        method: 'POST',
        body: JSON.stringify({ user_id: Number(user_id), user_status_id: Number(user_status_id) }),
      })
      setOk(res.message || 'Statut mis à jour')
      loadUsers()
    } catch (e) {
      setErr(e.message)
    }
  }

  return (
    <div>
      <h2>Administration</h2>
      {err && <Alert variant="danger">{err}</Alert>}
      {ok && <Alert variant="success">{ok}</Alert>}

      <Tabs defaultActiveKey="mod" className="mb-3">
        <Tab eventKey="mod" title="Modération messages">
          <p className="text-muted small">Demandes de suppression par les organisateurs.</p>
          {pendingMessages.length === 0 ? (
            <p>Aucune demande en attente.</p>
          ) : (
            <ListGroup>
              {pendingMessages.map((m) => (
                <ListGroup.Item key={m.id}>
                  <h6 className="mb-1">Event #{m.event_id}</h6>
                  <p className="mb-1">{m.message}</p>
                  <span className="small text-muted">Par {m.user_pseudo || m.pseudo}</span>
                  <div className="mt-2 d-flex gap-2">
                    <Button size="sm" variant="danger" onClick={() => validateMessage(m.id, 'approve')}>
                      Valider suppression
                    </Button>
                    <Button size="sm" variant="outline-secondary" onClick={() => validateMessage(m.id, 'reject')}>
                      Refuser
                    </Button>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          )}
        </Tab>

        <Tab eventKey="cat" title="Catégories">
          <CategoryForm onCreated={loadCategories} />
          <ul>
            {categories.map((c) => (
              <li key={c.id}>{c.name}</li>
            ))}
          </ul>
        </Tab>

        <Tab eventKey="users" title="Utilisateurs">
          <p className="text-muted small">Changer le statut (tu ne peux pas modifier le tien).</p>
          {users.map((u) => (
            <div key={u.id} className="border rounded p-2 mb-2 d-flex align-items-center gap-2 flex-wrap">
              <span>
                {u.pseudo} — {u.email}
              </span>
              <Form.Select
                style={{ maxWidth: 180 }}
                defaultValue={u.user_status_id}
                onChange={(e) => changeStatus(u.id, e.target.value)}
              >
                <option value="1">Utilisateur</option>
                <option value="2">Organisateur</option>
                <option value="3">Admin</option>
              </Form.Select>
            </div>
          ))}
        </Tab>
      </Tabs>
    </div>
  )
}