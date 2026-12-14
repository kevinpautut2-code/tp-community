import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { Form, ListGroup } from 'react-bootstrap'
import { loadMessages, setMessageFilter } from '../features/messages/messagesSlice'

export default function MessagesPage() {
  const dispatch = useDispatch()
  const { messages, filter, loading } = useSelector((s) => s.messages)

  useEffect(() => {
    dispatch(loadMessages(filter))
  }, [dispatch, filter])

  const changeFilter = (e) => {
    dispatch(setMessageFilter(e.target.value))
  }

  return (
    <div>
      <h2>Mes messages</h2>
      <Form.Select value={filter} onChange={changeFilter} style={{ maxWidth: 220 }} className="mb-3">
        <option value="received">Reçus</option>
        <option value="sent">Envoyés</option>
      </Form.Select>
      {loading && <p>Chargement...</p>}
      {!loading && messages.length === 0 && <p>Pas de messages.</p>}
      <ListGroup>
        {messages.map((m) => (
          <ListGroup.Item key={m.id}>
            <div className="small text-muted">
              {filter === 'sent' ? `À : ${m.receiver_pseudo || m.receiver_id}` : `De : ${m.sender_pseudo || m.sender_id}`}
            </div>
            <p className="mb-1">{m.message}</p>
            {m.created_at && <span className="small">{m.created_at}</span>}
          </ListGroup.Item>
        ))}
      </ListGroup>
      <Link to="/contacts" className="mt-2 d-inline-block">
        Retour aux contacts pour répondre
      </Link>
    </div>
  )
}