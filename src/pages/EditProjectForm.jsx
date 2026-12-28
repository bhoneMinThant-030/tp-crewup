import { useParams } from "react-router";

const EditProjectForm = () => {
  // get the project id from the URL (/projects/edit/:id)
  const { id } = useParams();

  return <h1 className="text-2xl font-bold">Edit Project: {id}</h1>;
};

export default EditProjectForm;
