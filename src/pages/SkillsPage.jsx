import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Col, Row, Spinner } from 'react-bootstrap'
import { loadSkills } from '../features/skills/skillsSlice'
import SkillCard from '../components/skills/SkillCard'

export default function SkillsPage() {
  const dispatch = useDispatch()
  const { list, loading } = useSelector((s) => s.skills)

  useEffect(() => {
    dispatch(loadSkills())
  }, [dispatch])

  return (
    <div>
      <h2 className="mb-3">Compétences de la communauté</h2>
      {loading ? (
        <Spinner animation="border" />
      ) : list.length === 0 ? (
        <p>Pas encore de compétences publiées.</p>
      ) : (
        <Row className="g-3">
          {list.map((skill) => (
            <Col md={6} key={skill.id}>
              <SkillCard skill={skill} />
            </Col>
          ))}
        </Row>
      )}
    </div>
  )
}