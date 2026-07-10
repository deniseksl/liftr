import { useNavigate } from 'react-router-dom'
import { useUser } from '../context/UserContext'
import Onboarding from '../components/onboarding/Onboarding'

export default function Profile() {
  const { profile } = useUser()
  const navigate = useNavigate()

  return <Onboarding initial={profile} onComplete={() => navigate('/')} />
}
