import { Card } from 'react-bootstrap'

export default function SkillCard({ skill }) {
  return (
    <Card>
      <Card.Body>
        <Card.Title>{skill.title}</Card.Title>
        <Card.Text>{skill.description}</Card.Text>
        <Card.Text className="fw-bold">{skill.daily_price} € / jour</Card.Text>
        {skill.user_pseudo && <div className="small text-muted">Par {skill.user_pseudo}</div>}
      </Card.Body>
    </Card>
  )
}