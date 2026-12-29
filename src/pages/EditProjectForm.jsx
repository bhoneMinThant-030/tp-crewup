// 1. import hooks, router helpers, API functions, useAuth and the shared form
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { deleteProject, getProject, updateProject } from "../api/projects";
import useAuth from "../context/useAuth";
import ProjectForm from "../components/ProjectForm";

const EditProjectForm = () => {
  // 2. get the project id from the URL (/projects/edit/:id)
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  // 3. create state variables
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // 4. useEffect: load the project to edit
  useEffect(() => {
    const loadProject = async () => {
      try {
        setProject(await getProject(id));
      } catch (e) {
        console.error("Error fetching project:", e.message);
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    loadProject();
  }, [id]);

  // 5. save only the form fields (PATCH keeps members, owner and createdAt)
  const handleUpdate = async (formData) => {
    await updateProject(id, formData);
    navigate(`/projects/${id}`);
  };

  // 6. delete the project (and its join requests), then go back to Browse
  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteProject(id);
      navigate("/browse", { replace: true });
    } catch (e) {
      console.error("Error deleting project:", e.message);
      setError(e.message);
      setDeleting(false);
    }
  };

  // 7. edge cases: loading, not found, server error, not the owner
  if (loading) return <p className="text-muted">Loading project...</p>;

  if (error.includes("404")) {
    return (
      <div className="text-center">
        <h1 className="text-2xl">Project not found</h1>
        <Link to="/browse" className="btn-ghost mt-4 inline-block">
          Back to Browse
        </Link>
      </div>
    );
  }

  if (error) {
    return <p className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-700">{error}</p>;
  }

  if (project.ownerId !== user.id) {
    return (
      <div className="text-center">
        <h1 className="text-2xl">You can't edit this project</h1>
        <p className="mt-1 text-muted">Only the person who posted it can make changes.</p>
        <Link to={`/projects/${id}`} className="btn-ghost mt-4 inline-block">
          Back to project
        </Link>
      </div>
    );
  }

  // 8. only the fields the form edits
  const initialData = {
    title: project.title,
    description: project.description,
    category: project.category,
    goal: project.goal,
    commitment: project.commitment,
    deadline: project.deadline,
    roles: project.roles,
  };

  // 9. render the form and the delete area
  return (
    <div className="mx-auto max-w-3xl">
      <Link to={`/projects/${id}`} className="text-sm text-muted hover:text-ink">
        ← Back to project
      </Link>
      <div className="mt-3 flex items-center justify-between">
        <h1 className="text-[clamp(1.5rem,3vw,2rem)]">Edit Project</h1>
      </div>
      <p className="mt-1 mb-6 text-muted">{project.title}</p>

      <ProjectForm
        initialData={initialData}
        members={project.members}
        onSubmit={handleUpdate}
        submitLabel="Save changes"
      />

      {/* delete: first click asks, second click deletes */}
      {/* scroll-mt-20 leaves room for the sticky navbar when jumping here */}
      <section id="delete" className="mt-6 scroll-mt-20 rounded-xl border border-red-300 bg-red-50 p-6">
        <h2 className="text-lg text-red-700">Danger zone</h2>
        <p className="mt-1 text-sm text-muted">
          Deleting this project also removes all its join requests. It can't be undone.
        </p>
        {confirmDelete ? (
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {deleting ? "Deleting..." : "Yes, delete it"}
            </button>
            <button type="button" onClick={() => setConfirmDelete(false)} className="btn-ghost">
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Delete project
          </button>
        )}
      </section>
    </div>
  );
};

export default EditProjectForm;
