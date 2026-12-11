import { useParams } from 'react-router'

function ListingForm() {
  const { projectId } = useParams()
  const isEditing = Boolean(projectId)

  return (
    <h1 className="text-2xl font-bold">
      {isEditing ? `Edit Listing: ${projectId}` : 'Post a Project'}
    </h1>
  )
}

export default ListingForm
