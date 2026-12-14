import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { Container } from 'react-bootstrap'
import { useDispatch, useSelector } from 'react-redux'
import { fetchMe } from '../../features/auth/authSlice'
import MainNavbar from './MainNavbar'

export default function AppLayout() {
  const dispatch = useDispatch()
  const token = useSelector((s) => s.auth.token)

  useEffect(() => {
    if (token) {
      dispatch(fetchMe())
    }
  }, [dispatch, token])

  return (
    <>
      <MainNavbar />
      <Container className="pb-5">
        <Outlet />
      </Container>
    </>
  )
}