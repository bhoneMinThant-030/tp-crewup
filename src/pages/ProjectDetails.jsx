import { useParams } from "react-router";

const ProjectDetails = () => {
  // get the project id from the URL (/projects/:id)
  const { id } = useParams();

  return <h1 className="text-2xl font-bold">Project Details: {id}</h1>;
};

export default ProjectDetails;
