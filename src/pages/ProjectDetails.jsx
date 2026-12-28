// 1. import hooks, Link, the API functions and helpers
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { getProject } from "../api/projects";
import { getUsers } from "../api/users";
import { getSkills } from "../api/skills";
import {
  CATEGORY_LABELS,
  GOAL_LABELS,
  COMMITMENT_LABELS,
  filledCount,
  isRecruiting,
  formatDate,
} from "../utils/projects";

const ProjectDetails = () => {
  // 2. get the project id from the URL (/projects/:id)
  const { id } = useParams();

  // 3. create state variables
  const [project, setProject] = useState(null);
  const [users, setUsers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 4. useEffect: load the project, users and skills; runs again if the id changes
  useEffect(() => {
    const loadData = async () => {
      try {
        const projectData = await getProject(id);
        const userData = await getUsers();
        const skillData = await getSkills();
        setProject(projectData);
        setUsers(userData);
        setSkills(skillData);
      } catch (e) {
        console.error("Error fetching project:", e.message);
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  // 5. helpers: turn an id into a name
  const userName = (userId) => users.find((user) => user.id === userId)?.name || "Unknown user";
  const skillName = (skillId) => skills.find((skill) => skill.id === skillId)?.name || skillId;

  // 6. edge cases: still loading, project not found, server error
  if (loading) return <p>Loading project...</p>;

  if (error.includes("404")) {
    return (
      <div className="text-center">
        <h1 className="text-2xl font-bold">Project not found</h1>
        <Link to="/browse" className="mt-4 inline-block underline">
          Back to Browse
        </Link>
      </div>
    );
  }

  if (error) {
    return <p className="rounded border border-red-400 bg-red-50 p-3 text-red-700">{error}</p>;
  }

  // 7. render the page
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/browse" className="text-sm underline">
        ← Back to Browse
      </Link>

      {/* header */}
      <section className="rounded-lg border border-gray-300 bg-white p-6">
        <span className="rounded-full bg-gray-200 px-3 py-1 text-xs font-semibold uppercase">
          {CATEGORY_LABELS[project.category]}
        </span>
        {!isRecruiting(project) && (
          <span className="ml-2 rounded-full bg-gray-800 px-3 py-1 text-xs font-semibold uppercase text-white">
            Closed
          </span>
        )}
        <h1 className="mt-3 text-2xl font-bold">{project.title}</h1>
        <p className="mt-1 text-sm text-gray-600">Posted by {userName(project.ownerId)}</p>
        <p className="mt-4">{project.description}</p>
        <p className="mt-4 text-sm">
          Goal: {GOAL_LABELS[project.goal]} · {COMMITMENT_LABELS[project.commitment]} · Deadline{" "}
          {formatDate(project.deadline)}
        </p>
      </section>

      {/* roles table */}
      <section className="rounded-lg border border-gray-300 bg-white p-6">
        <h2 className="text-lg font-bold">Roles</h2>
        <table className="mt-3 w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300">
              <th className="py-2">Role</th>
              <th className="py-2">Skills</th>
              <th className="py-2">Filled</th>
            </tr>
          </thead>
          <tbody>
            {project.roles.map((role) => {
              const filled = filledCount(project, role.roleId);
              return (
                <tr key={role.roleId} className="border-b border-gray-200">
                  <td className="py-2 font-semibold">{role.title}</td>
                  <td className="py-2">{role.skillIds.map(skillName).join(", ")}</td>
                  <td className="py-2">
                    {filled}/{role.slots}
                    {filled >= role.slots && <span className="ml-2 font-semibold">FULL</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {/* members list */}
      <section className="rounded-lg border border-gray-300 bg-white p-6">
        <h2 className="text-lg font-bold">Members</h2>
        {project.members.length === 0 ? (
          <p className="mt-2 text-sm text-gray-600">No members yet. Be the first to join.</p>
        ) : (
          <ul className="mt-2 space-y-1 text-sm">
            {project.members.map((member) => (
              <li key={member.userId}>
                <Link to={`/profile/${member.userId}`} className="underline">
                  {userName(member.userId)}
                </Link>{" "}
                — {project.roles.find((role) => role.roleId === member.roleId)?.title}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default ProjectDetails;
