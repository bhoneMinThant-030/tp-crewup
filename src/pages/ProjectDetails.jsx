import { useParams } from 'react-router'

function ProjectDetails() {
  const { projectId } = useParams()
  return <h1 className="text-2xl font-bold">Project Details: {projectId}</h1>
}

export default ProjectDetails
