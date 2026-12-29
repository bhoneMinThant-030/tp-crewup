// 1. import the navigate hook, API function, useAuth and the shared form
import { useNavigate } from "react-router";
import { createProject } from "../api/projects";
import useAuth from "../context/useAuth";
import ProjectForm from "../components/ProjectForm";

// 2. empty values for a new project (one empty role to start with)
const EMPTY_PROJECT = {
  title: "",
  description: "",
  category: "",
  goal: "",
  commitment: "",
  deadline: "",
  roles: [{ roleId: "RL01", title: "", skillIds: [], slots: 1 }],
};

const AddProjectForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // 3. called by ProjectForm after validation passes
  const handleCreate = async (formData) => {
    // no id here: json-server makes one and sends it back in "saved"
    const saved = await createProject({
      ownerId: user.id,
      ...formData,
      members: [],
      status: "open",
      createdAt: new Date().toISOString(),
    });
    // 4. go to the new project's page
    navigate(`/projects/${saved.id}`);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-[clamp(1.5rem,3vw,2rem)]">Post a Project</h1>
      <p className="mt-1 mb-6 text-muted">Describe your project and the roles you need.</p>
      <ProjectForm initialData={EMPTY_PROJECT} onSubmit={handleCreate} submitLabel="Post project" />
    </div>
  );
};

export default AddProjectForm;
