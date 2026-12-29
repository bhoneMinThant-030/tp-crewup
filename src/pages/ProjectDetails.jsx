// 1. import hooks, Link, the API functions and helpers
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { getProject } from "../api/projects";
import { getUsers } from "../api/users";
import { getSkills } from "../api/skills";
import { getJoinRequests } from "../api/joinRequests";
import ApplyModal from "../components/ApplyModal";
import SlotBar from "../components/SlotBar";
import { initials } from "../utils/users";
import useAuth from "../context/useAuth";
import {
  CATEGORY_LABELS,
  GOAL_LABELS,
  COMMITMENT_LABELS,
  filledCount,
  openRoles,
  isRecruiting,
  totalSlots,
  formatDate,
  categoryBadgeClass,
  daysLeft,
} from "../utils/projects";

const ProjectDetails = () => {
  // 2. get the project id from the URL (/projects/:id)
  const { id } = useParams();
  const { user } = useAuth(); // null when logged out

  // 3. create state variables
  const [project, setProject] = useState(null);
  const [users, setUsers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [myRequests, setMyRequests] = useState([]); // my join requests for this project
  const [showApply, setShowApply] = useState(false); // is the Apply pop-up open?

  // 4. useEffect: load the project, users, skills and (if logged in) my requests;
  //    runs again if the id or the logged-in user changes
  useEffect(() => {
    const loadData = async () => {
      try {
        const projectData = await getProject(id);
        const userData = await getUsers();
        const skillData = await getSkills();
        const requestData = user ? await getJoinRequests({ projectId: id, applicantId: user.id }) : [];
        setProject(projectData);
        setUsers(userData);
        setSkills(skillData);
        setMyRequests(requestData);
      } catch (e) {
        console.error("Error fetching project:", e.message);
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id, user]);

  // 5. helpers: turn an id into a name
  const userName = (userId) => users.find((user) => user.id === userId)?.name || "Unknown user";
  const skillName = (skillId) => skills.find((skill) => skill.id === skillId)?.name || skillId;

  // 6. edge cases: still loading, project not found, server error
  if (loading) return <p className="text-muted">Loading project...</p>;

  if (error.includes("404")) {
    return (
      <div className="text-center">
        <h1 className="text-2xl font-bold">Project not found</h1>
        <Link to="/browse" className="btn-ghost mt-4 inline-block">
          Back to Browse
        </Link>
      </div>
    );
  }

  if (error) {
    return <p className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-700">{error}</p>;
  }

  // 7. numbers for the "At a glance" card
  const filledTotal = project.members.length;
  const slotsTotal = totalSlots(project);
  const days = daysLeft(project.deadline);
  const owner = userName(project.ownerId);

  // 8. what the Apply area should show, checked in order (first match wins)
  const isOwner = user?.id === project.ownerId;
  const isMember = project.members.some((member) => member.userId === user?.id);
  const hasPending = myRequests.some((request) => request.status === "pending");
  const canApply = isRecruiting(project) && openRoles(project).length > 0;

  // after the pop-up saves, remember the new request so the button changes to "pending"
  const handleApplied = (saved) => {
    setMyRequests((prev) => [...prev, saved]);
    setShowApply(false);
  };

  // 9. render the page: main column on the left, "At a glance" card on the right
  return (
    <div className="mx-auto max-w-5xl">
      <Link to="/browse" className="text-sm text-muted hover:text-ink">
        ← Back to Browse
      </Link>

      <div className="mt-3 grid gap-6 lg:grid-cols-[1fr_300px]">
        {/* left column */}
        <div className="space-y-6">
          {/* header */}
          <section className="card p-6">
            <span className={`rounded-md px-2 py-0.5 text-xs font-bold uppercase ${categoryBadgeClass(project.category)}`}>
              {CATEGORY_LABELS[project.category]}
            </span>
            {!isRecruiting(project) && <span className="tag ml-2">Closed</span>}
            {/* only the owner sees the Edit button */}
            {user?.id === project.ownerId && (
              <Link to={`/projects/edit/${project.id}`} className="btn-ghost float-right">
                Edit project
              </Link>
            )}
            <h1 className="mt-3 text-[clamp(1.5rem,3vw,2rem)] leading-tight">{project.title}</h1>
            <p className="mt-4">{project.description}</p>
          </section>

          {/* roles table */}
          <section className="card p-6">
            <h2 className="text-lg">Roles</h2>
            <table className="mt-3 w-full text-left text-sm">
              <thead>
                <tr className="border-b border-hairline font-mono text-xs text-muted uppercase">
                  <th className="py-2 font-medium">Role</th>
                  <th className="py-2 font-medium">Skills</th>
                  <th className="w-32 py-2 font-medium">Filled</th>
                </tr>
              </thead>
              <tbody>
                {project.roles.map((role) => {
                  const filled = filledCount(project, role.roleId);
                  return (
                    <tr key={role.roleId} className="border-b border-hairline last:border-0">
                      <td className="py-3 font-semibold">{role.title}</td>
                      <td className="py-3 text-muted">{role.skillIds.map(skillName).join(", ")}</td>
                      <td className="py-3">
                        <p className="mb-1 font-mono text-xs tabular-nums">
                          {filled}/{role.slots}
                          {filled >= role.slots && <span className="tag ml-2">Full</span>}
                        </p>
                        <SlotBar filled={filled} total={role.slots} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          {/* members list */}
          <section className="card p-6">
            <h2 className="text-lg">Members</h2>
            {project.members.length === 0 ? (
              <p className="mt-2 text-sm text-muted">No members yet. Be the first to join.</p>
            ) : (
              <ul className="mt-3 space-y-3 text-sm">
                {project.members.map((member) => (
                  <li key={member.userId} className="flex items-center gap-3">
                    <span className="avatar">{initials(userName(member.userId))}</span>
                    <div>
                      <Link to={`/profile/${member.userId}`} className="font-semibold hover:text-cobalt">
                        {userName(member.userId)}
                      </Link>
                      <p className="text-muted">
                        {project.roles.find((role) => role.roleId === member.roleId)?.title}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* right column: sticks below the navbar while scrolling */}
        <aside className="card h-fit space-y-5 p-6 lg:sticky lg:top-20">
          <h2 className="font-mono text-xs text-muted uppercase">At a glance</h2>

          <div>
            <p className="text-sm text-muted">Deadline</p>
            <p className="font-semibold">{formatDate(project.deadline)}</p>
            <p className="font-mono text-xs text-muted">{days >= 0 ? `${days} days left` : "Deadline passed"}</p>
          </div>

          <div>
            <p className="text-sm text-muted">Team</p>
            <p className="mb-1.5 font-semibold tabular-nums">
              {filledTotal}/{slotsTotal} slots filled
            </p>
            <SlotBar filled={filledTotal} total={slotsTotal} />
          </div>

          <div>
            <p className="text-sm text-muted">Goal · Time</p>
            <p className="font-semibold">
              {GOAL_LABELS[project.goal]} · {COMMITMENT_LABELS[project.commitment]}
            </p>
          </div>

          {/* Apply area: one message or button depending on who is looking */}
          <div className="border-t border-hairline pt-5">
            {!user ? (
              <Link to="/login" state={{ from: `/projects/${id}` }} className="btn-primary block text-center">
                Log in to apply
              </Link>
            ) : isOwner ? (
              <Link to="/activity" className="btn-ghost block text-center">
                This is your project · Manage requests
              </Link>
            ) : isMember ? (
              <p className="tag block py-2 text-center">You're on this team</p>
            ) : hasPending ? (
              <Link to="/activity" className="btn-ghost block text-center">
                Request pending · View in My Activity
              </Link>
            ) : canApply ? (
              <button type="button" onClick={() => setShowApply(true)} className="btn-primary w-full">
                Apply to join
              </button>
            ) : (
              <p className="tag block py-2 text-center">
                {isRecruiting(project) ? "All roles are full" : "Not accepting applications"}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 border-t border-hairline pt-5">
            <span className="avatar">{initials(owner)}</span>
            <div>
              <p className="text-sm text-muted">Posted by</p>
              <Link to={`/profile/${project.ownerId}`} className="font-semibold hover:text-cobalt">
                {owner}
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {/* the pop-up is only on the page while showApply is true */}
      {showApply && (
        <ApplyModal
          project={project}
          applicantId={user.id}
          onClose={() => setShowApply(false)}
          onApplied={handleApplied}
        />
      )}
    </div>
  );
};

export default ProjectDetails;
