import { Link } from 'react-router-dom'
import { Button, Card, Col, Row } from 'react-bootstrap'

export default function HomePage() {
  return (
    <div className="text-center">
      <h1 className="mb-3">Bienvenue sur CommunityHub</h1>
      <p className="lead">
        Plateforme pour les membres premium : événements, compétences et messagerie entre contacts.
      </p>
      <Row className="mt-4 g-3 justify-content-center">
        <Col md={4}>
          <Card>
            <Card.Body>
              <Card.Title>Événements</Card.Title>
              <Card.Text>Voir les soirées et ateliers organisés par la communauté.</Card.Text>
              <Button as={Link} to="/events" variant="primary">
                Voir les events
              </Button>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card>
            <Card.Body>
              <Card.Title>Rejoindre</Card.Title>
              <Card.Text>Crée un compte pour accéder au dashboard et au premium.</Card.Text>
              <Button as={Link} to="/register" variant="success">
                S&apos;inscrire
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  )
}