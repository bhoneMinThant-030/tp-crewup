import { useParams } from 'react-router'

function Profile() {
  const { userId } = useParams()
  return <h1 className="text-2xl font-bold">Profile: {userId}</h1>
}

export default Profile
