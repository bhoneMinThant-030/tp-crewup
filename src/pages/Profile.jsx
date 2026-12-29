// 1. import hooks, router helpers, API functions and helpers
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getUser } from "../api/users";
import { getSkills } from "../api/skills";
import { getProjects } from "../api/projects";
import useAuth from "../context/useAuth";
import ProjectCard from "../components/ProjectCard";
import { initials, toUrl } from "../utils/users";

const Profile = () => {
  // 2. get the user id from the URL (/profile/:id) and the logged-in user
  const { id } = useParams();
  const { user: me } = useAuth(); // renamed to "me" so it doesn't clash with the profile's user

  // 3. create state variables
  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 4. useEffect: load the user, skills and projects; runs again if the id changes
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError("");
      try {
        const userData = await getUser(id);
        const skillData = await getSkills();
        const projectData = await getProjects();
        setProfile(userData);
        setSkills(skillData);
        setProjects(projectData);
      } catch (e) {
        console.error("Error fetching profile:", e.message);
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  // 5. edge cases: loading, user not found, server error
  if (loading) return <p className="text-muted">Loading profile...</p>;

  if (error.includes("404")) {
    return (
      <div className="text-center">
        <h1 className="text-2xl">User not found</h1>
        <Link to="/browse" className="btn-ghost mt-4 inline-block">
          Back to Browse
        </Link>
      </div>
    );
  }

  if (error) return <p className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-700">{error}</p>;

  // 6. work out what to show
  const isMe = me?.id === profile.id;
  const skillNames = profile.skillIds.map((skillId) => skills.find((s) => s.id === skillId)?.name || skillId);
  const owned = projects.filter((project) => project.ownerId === profile.id);
  const joined = projects.filter((project) => project.members.some((member) => member.userId === profile.id));
  const links = [
    { label: "GitHub", value: profile.links?.github },
    { label: "Portfolio", value: profile.links?.portfolio },
  ].filter((link) => link.value); // hide empty links

  // 7. render
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* header card */}
      <section className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-start">
        <span className="avatar h-20 w-20 text-2xl">{initials(profile.name)}</span>
        <div className="flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-[clamp(1.5rem,3vw,2rem)] leading-tight">{profile.name}</h1>
              <p className="text-muted">
                {profile.course} · Year {profile.year}
              </p>
            </div>
            {isMe && (
              <Link to="/profile/edit" className="btn-ghost">
                Edit profile
              </Link>
            )}
          </div>
          <p className="mt-4">{profile.bio || <span className="text-muted">No bio yet.</span>}</p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        {/* left: skills, interests, projects */}
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="text-lg">Skills</h2>
            {skillNames.length === 0 ? (
              <p className="mt-2 text-sm text-muted">No skills added yet.</p>
            ) : (
              <ul className="mt-3 flex flex-wrap gap-2">
                {skillNames.map((name) => (
                  <li key={name} className="rounded-full border border-hairline px-3 py-1 text-sm">
                    {name}
                  </li>
                ))}
              </ul>
            )}

            <h2 className="mt-6 text-lg">Interests</h2>
            {profile.interests.length === 0 ? (
              <p className="mt-2 text-sm text-muted">No interests added yet.</p>
            ) : (
              <ul className="mt-3 flex flex-wrap gap-2">
                {profile.interests.map((interest) => (
                  <li key={interest} className="tag">
                    {interest}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2 className="text-lg">Projects posted ({owned.length})</h2>
            {owned.length === 0 ? (
              <p className="mt-2 text-sm text-muted">No projects posted yet.</p>
            ) : (
              <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-5">
                {owned.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="text-lg">Member of ({joined.length})</h2>
            {joined.length === 0 ? (
              <p className="mt-2 text-sm text-muted">Not on any teams yet.</p>
            ) : (
              <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-5">
                {joined.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* right: contact details */}
        <aside className="card h-fit space-y-5 p-6 lg:sticky lg:top-20">
          <h2 className="font-mono text-xs text-muted uppercase">Details</h2>
          <div>
            <p className="text-sm text-muted">Availability</p>
            <p className="font-semibold">{profile.availability || "Not set"}</p>
          </div>
          {/* email only for logged-in users, so guests can't collect addresses */}
          <div>
            <p className="text-sm text-muted">Email</p>
            {me ? (
              <a href={`mailto:${profile.email}`} className="font-semibold break-all hover:text-cobalt">
                {profile.email}
              </a>
            ) : (
              <p className="text-sm text-muted">Log in to see</p>
            )}
          </div>
          {links.map((link) => (
            <div key={link.label}>
              <p className="text-sm text-muted">{link.label}</p>
              {/* target=_blank opens a new tab; rel=noreferrer stops that site controlling this tab */}
              <a href={toUrl(link.value)} target="_blank" rel="noreferrer" className="font-semibold break-all hover:text-cobalt">
                {link.value}
              </a>
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
};

export default Profile;
