import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { Alert, Button, Form, ListGroup, Tab, Tabs } from 'react-bootstrap'
import {
  acceptContact,
  loadAllUsers,
  loadContacts,
  sendContactRequest,
} from '../features/contacts/contactsSlice'
import { sendMessage } from '../features/messages/messagesSlice'

export default function ContactsPage() {
  const dispatch = useDispatch()
  const { contacts, allUsers } = useSelector((s) => s.contacts)
  const { user } = useSelector((s) => s.auth)
  const [selectedContact, setSelectedContact] = useState(null)
  const { register, handleSubmit, reset } = useForm()

  useEffect(() => {
    dispatch(loadContacts())
    dispatch(loadAllUsers())
  }, [dispatch])

  const accepted = contacts.filter((c) => c.status === 'accepted' || c.is_accepted === 1)
  const pending = contacts.filter((c) => c.status === 'pending' || c.is_accepted === 0)

  const addContact = (receiver_id) => {
    dispatch(sendContactRequest(receiver_id)).then(() => dispatch(loadContacts()))
  }

  const onAccept = (contact_id) => {
    dispatch(acceptContact(contact_id)).then(() => dispatch(loadContacts()))
  }

  const onSendMsg = async (data) => {
    if (!selectedContact) return
    const receiverId =
      selectedContact.receiver_id === user?.id
        ? selectedContact.sender_id
        : selectedContact.receiver_id
    await dispatch(sendMessage({ receiver_id: receiverId, message: data.message }))
    reset()
    alert('Message envoyé')
  }

  const displayName = (c) => {
    if (c.contact_pseudo) return c.contact_pseudo
    if (c.receiver_pseudo) return c.receiver_pseudo
    return `Contact #${c.id}`
  }

  return (
    <div>
      <h2>Mes contacts</h2>
      <Tabs defaultActiveKey="liste" className="mb-3">
        <Tab eventKey="liste" title="Contacts">
          {accepted.length === 0 ? (
            <p>Aucun contact validé.</p>
          ) : (
            <ListGroup>
              {accepted.map((c) => (
                <ListGroup.Item
                  key={c.id}
                  action
                  active={selectedContact?.id === c.id}
                  onClick={() => setSelectedContact(c)}
                >
                  {displayName(c)}
                </ListGroup.Item>
              ))}
            </ListGroup>
          )}
          {selectedContact && (
            <div className="mt-3 border p-3 rounded">
              <h5>Message rapide</h5>
              <Form onSubmit={handleSubmit(onSendMsg)}>
                <Form.Control
                  as="textarea"
                  rows={2}
                  className="mb-2"
                  {...register('message', { required: true })}
                />
                <Button type="submit" size="sm">
                  Envoyer
                </Button>
              </Form>
            </div>
          )}
        </Tab>
        <Tab eventKey="attente" title="En attente">
          {pending.length === 0 ? (
            <p>Rien en attente.</p>
          ) : (
            pending.map((c) => (
              <div key={c.id} className="d-flex justify-content-between border p-2 mb-2">
                <span>{displayName(c)}</span>
                <Button size="sm" onClick={() => onAccept(c.id)}>
                  Accepter
                </Button>
              </div>
            ))
          )}
        </Tab>
        <Tab eventKey="ajouter" title="Ajouter">
          <p className="text-muted">Choisir un membre du projet :</p>
          {allUsers
            .filter((u) => u.id !== user?.id)
            .map((u) => (
              <div key={u.id} className="d-flex justify-content-between border p-2 mb-1">
                <span>
                  {u.pseudo} ({u.firstname} {u.lastname})
                </span>
                <Button size="sm" variant="outline-primary" onClick={() => addContact(u.id)}>
                  Demander
                </Button>
              </div>
            ))}
        </Tab>
      </Tabs>
      <Alert variant="secondary" className="mt-2">
        Les messages privés ne marchent que si le contact est accepté des deux côtés.
      </Alert>
    </div>
  )
}