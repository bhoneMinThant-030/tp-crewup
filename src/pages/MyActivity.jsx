// 1. import hooks, Link, API functions and helpers
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getJoinRequests, updateJoinRequest } from "../api/joinRequests";
import { getProject, getProjects, updateProject } from "../api/projects";
import { getUsers } from "../api/users";
import useAuth from "../context/useAuth";
import { filledCount, formatDate } from "../utils/projects";
import { initials } from "../utils/users";

// colour for each request status
const STATUS_STYLES = {
  pending: "bg-amber-50 text-compete",
  accepted: "bg-emerald-50 text-build",
  rejected: "bg-red-50 text-red-700",
  withdrawn: "bg-subtle text-muted",
};

// pending first, then newest first
const sortRequests = (list) =>
  [...list].sort((a, b) => {
    if (a.status === "pending" && b.status !== "pending") return -1;
    if (b.status === "pending" && a.status !== "pending") return 1;
    return b.createdAt.localeCompare(a.createdAt);
  });

const MyActivity = () => {
  const { user } = useAuth();

  // 2. create state variables
  const [requests, setRequests] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState("applications"); // "applications" or "incoming"
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(""); // loading error (replaces the page)
  const [actionError, setActionError] = useState(""); // accept/reject/withdraw error (banner)
  const [busyId, setBusyId] = useState(null); // request being updated, to disable its buttons

  // 3. useEffect: load requests, projects and users
  useEffect(() => {
    const loadData = async () => {
      try {
        const requestData = await getJoinRequests();
        const projectData = await getProjects();
        const userData = await getUsers();
        setRequests(requestData);
        setProjects(projectData);
        setUsers(userData);
      } catch (e) {
        console.error("Error fetching activity:", e.message);
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // 4. helpers to look things up by id
  const findProject = (projectId) => projects.find((project) => project.id === projectId);
  const userName = (userId) => users.find((u) => u.id === userId)?.name || "Unknown user";
  const roleTitle = (project, roleId) => project?.roles.find((role) => role.roleId === roleId)?.title || "Role";

  // 5. split the requests into the two tabs (skip requests whose project no longer exists)
  const myApplications = sortRequests(
    requests.filter((request) => request.applicantId === user.id && findProject(request.projectId)),
  );
  const incoming = sortRequests(
    requests.filter((request) => findProject(request.projectId)?.ownerId === user.id),
  );
  const pendingIncoming = incoming.filter((request) => request.status === "pending").length;

  // replace one request / project in state after it is saved, so the screen updates without reloading
  const replaceRequest = (saved) => setRequests((prev) => prev.map((r) => (r.id === saved.id ? saved : r)));
  const replaceProject = (saved) => setProjects((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));

  // 6. change a request's status (used by Reject and Withdraw)
  const handleStatusChange = async (request, status) => {
    setBusyId(request.id);
    setActionError("");
    try {
      const saved = await updateJoinRequest(request.id, { status, updatedAt: new Date().toISOString() });
      replaceRequest(saved);
    } catch (e) {
      console.error("Error updating request:", e.message);
      setActionError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  // 7. accept = add the applicant to the project's members AND mark the request accepted
  const handleAccept = async (request) => {
    setBusyId(request.id);
    setActionError("");
    let projectBefore = null; // set once step 1 has saved, so we can undo it if step 2 fails
    try {
      // get the latest project, in case someone else filled the role since the page loaded
      const project = await getProject(request.projectId);
      const role = project.roles.find((r) => r.roleId === request.roleId);
      if (!role || filledCount(project, request.roleId) >= role.slots) {
        setActionError(`"${role?.title || "This role"}" is already full. Reject the request or add a slot first.`);
        return;
      }

      // step 1: add the member to the project
      const savedProject = await updateProject(project.id, {
        members: [...project.members, { userId: request.applicantId, roleId: request.roleId }],
      });
      projectBefore = project;

      // step 2: mark the request accepted
      const savedRequest = await updateJoinRequest(request.id, {
        status: "accepted",
        updatedAt: new Date().toISOString(),
      });

      replaceProject(savedProject);
      replaceRequest(savedRequest);
    } catch (e) {
      console.error("Error accepting request:", e.message);
      setActionError(e.message);
      // step 2 failed after step 1 worked: put the old members back so the data stays consistent
      if (projectBefore) {
        await updateProject(projectBefore.id, { members: projectBefore.members }).catch(() => {});
      }
    } finally {
      setBusyId(null);
    }
  };

  // 8. edge cases: loading and server error
  if (loading) return <p className="text-muted">Loading your activity...</p>;
  if (error) return <p className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-700">{error}</p>;

  const list = activeTab === "applications" ? myApplications : incoming;

  // tab button style: dark when active
  const tabClass = (tab) =>
    `rounded-lg px-4 py-2 text-sm font-semibold ${
      activeTab === tab ? "bg-ink text-white" : "text-muted hover:bg-subtle hover:text-ink"
    }`;

  // 9. render tabs + list
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-[clamp(1.5rem,3vw,2rem)]">My Activity</h1>
      <p className="mt-1 text-muted">Track your applications and manage requests to your projects.</p>

      {/* tabs */}
      <div role="tablist" className="mt-6 flex gap-2 rounded-xl border border-hairline bg-card p-1.5">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "applications"}
          onClick={() => setActiveTab("applications")}
          className={tabClass("applications")}
        >
          My applications ({myApplications.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "incoming"}
          onClick={() => setActiveTab("incoming")}
          className={tabClass("incoming")}
        >
          Requests to my projects
          {pendingIncoming > 0 && (
            <span className="ml-2 rounded-full bg-cobalt px-2 py-0.5 text-xs text-white">{pendingIncoming}</span>
          )}
        </button>
      </div>

      {actionError && (
        <p role="alert" className="mt-4 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
          {actionError}
        </p>
      )}

      {/* empty states */}
      {list.length === 0 && (
        <div className="mt-4 rounded-xl border border-dashed border-hairline-strong p-8 text-center text-muted">
          {activeTab === "applications" ? (
            <>
              You haven't applied to any projects yet.{" "}
              <Link to="/browse" className="font-semibold text-cobalt hover:underline">
                Browse projects
              </Link>
            </>
          ) : (
            <>
              No requests yet.{" "}
              <Link to="/projects/add" className="font-semibold text-cobalt hover:underline">
                Post a project
              </Link>{" "}
              to start receiving them.
            </>
          )}
        </div>
      )}

      {/* request cards */}
      <ul className="mt-4 space-y-3">
        {list.map((request) => {
          const project = findProject(request.projectId);
          const busy = busyId === request.id;
          return (
            <li key={request.id} className="card">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Link to={`/projects/${project.id}`} className="font-semibold hover:text-cobalt">
                    {project.title}
                  </Link>
                  <p className="font-mono text-xs text-muted">
                    {roleTitle(project, request.roleId)} · {formatDate(request.createdAt)}
                  </p>
                </div>
                <span className={`rounded-md px-2 py-0.5 text-xs font-bold uppercase ${STATUS_STYLES[request.status]}`}>
                  {request.status}
                </span>
              </div>

              {/* incoming requests show who applied */}
              {activeTab === "incoming" && (
                <div className="mt-3 flex items-center gap-2">
                  <span className="avatar h-7 w-7">{initials(userName(request.applicantId))}</span>
                  <Link to={`/profile/${request.applicantId}`} className="text-sm font-semibold hover:text-cobalt">
                    {userName(request.applicantId)}
                  </Link>
                </div>
              )}

              <p className="mt-3 text-sm text-muted">"{request.message}"</p>

              {/* buttons only for pending requests */}
              {request.status === "pending" && (
                <div className="mt-4 flex gap-2">
                  {activeTab === "incoming" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleAccept(request)}
                        disabled={busy}
                        className="btn-primary disabled:opacity-60"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(request, "rejected")}
                        disabled={busy}
                        className="btn-ghost disabled:opacity-60"
                      >
                        Reject
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(request, "withdrawn")}
                      disabled={busy}
                      className="btn-ghost disabled:opacity-60"
                    >
                      Withdraw
                    </button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default MyActivity;
