import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Navbar, Nav, Container, Button } from 'react-bootstrap'
import { useDispatch, useSelector } from 'react-redux'
import { logoutUser } from '../../features/auth/authSlice'
import { isAdmin, isPremium } from '../../utils/userHelpers'

export default function MainNavbar() {
  const { token, user } = useSelector((s) => s.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const handleLogout = () => {
    dispatch(logoutUser())
    navigate('/')
  }

  const premium = isPremium(user)
  const admin = isAdmin(user)

  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="mb-4">
      <Container>
        <Navbar.Brand as={Link} to="/">
          CommunityHub
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/events">
              Événements
            </Nav.Link>
            <Nav.Link as={NavLink} to="/skills">
              Compétences
            </Nav.Link>
            <Nav.Link as={NavLink} to="/contact">
              Contact
            </Nav.Link>
            {token && (
              <>
                <Nav.Link as={NavLink} to="/dashboard">
                  Mon compte
                </Nav.Link>
                {premium && (
                  <>
                    <Nav.Link as={NavLink} to="/contacts">
                      Contacts
                    </Nav.Link>
                    <Nav.Link as={NavLink} to="/messages">
                      Messages
                    </Nav.Link>
                  </>
                )}
                {admin && (
                  <Nav.Link as={NavLink} to="/admin">
                    Admin
                  </Nav.Link>
                )}
              </>
            )}
          </Nav>
          <Nav>
            {!token ? (
              <>
                <Nav.Link as={NavLink} to="/login">
                  Connexion
                </Nav.Link>
                <Nav.Link as={NavLink} to="/register">
                  Inscription
                </Nav.Link>
              </>
            ) : (
              <Button variant="outline-light" size="sm" onClick={handleLogout}>
                Déconnexion
              </Button>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}