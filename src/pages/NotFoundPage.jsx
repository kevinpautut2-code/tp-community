import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="text-center py-5">
      <h1>404</h1>
      <p>Page introuvable</p>
      <Link to="/">Retour accueil</Link>
    </div>
  )
}