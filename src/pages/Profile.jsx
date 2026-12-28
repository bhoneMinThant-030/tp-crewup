import { useParams } from "react-router";

const Profile = () => {
  // get the user id from the URL (/profile/:id)
  const { id } = useParams();

  return <h1 className="text-2xl font-bold">Profile: {id}</h1>;
};

export default Profile;
