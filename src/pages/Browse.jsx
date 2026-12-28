// 1. import useEffect and useState, the card, the API functions and helpers
import { useEffect, useState } from "react";
import ProjectCard from "../components/ProjectCard";
import { getProjects } from "../api/projects";
import { getSkills } from "../api/skills";
import {
  CATEGORY_LABELS,
  GOAL_LABELS,
  COMMITMENT_LABELS,
  openRoles,
  isRecruiting,
} from "../utils/projects";

// Starting values for every filter (also used by "Clear filters")
const EMPTY_FILTERS = {
  search: "",
  categories: [],
  skillId: "",
  goal: "",
  commitment: "",
  sort: "newest",
};

const Browse = () => {
  // 2. create state variables
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  // 3. useEffect: load projects and skills from the server when the page opens
  useEffect(() => {
    const loadData = async () => {
      try {
        const projectData = await getProjects();
        const skillData = await getSkills();
        setProjects(projectData);
        setSkills(skillData);
      } catch (e) {
        console.error("Error fetching projects:", e.message);
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // 4. handleChange: update one filter whenever a search box or dropdown changes
  const handleChange = (e) => {
    const { name, value } = e.target; // extract name and value
    setFilters((prev) => ({
      ...prev, // copy existing filters
      [name]: value, // update the changed filter
    }));
  };

  // 5. handleCategoryChange: add or remove a category when its checkbox is ticked
  const handleCategoryChange = (e) => {
    const { value, checked } = e.target;
    setFilters((prev) => ({
      ...prev,
      categories: checked
        ? [...prev.categories, value]
        : prev.categories.filter((category) => category !== value),
    }));
  };

  // 6. handleClearFilters: reset every filter
  const handleClearFilters = () => {
    setFilters(EMPTY_FILTERS);
  };

  // 7. work out which projects to show, using the current filters
  const searchText = filters.search.trim().toLowerCase();

  const visibleProjects = projects
    .filter(isRecruiting)
    .filter(
      (p) =>
        p.title.toLowerCase().includes(searchText) ||
        p.description.toLowerCase().includes(searchText),
    )
    .filter((p) => filters.categories.length === 0 || filters.categories.includes(p.category))
    .filter(
      (p) => !filters.skillId || openRoles(p).some((role) => role.skillIds.includes(filters.skillId)),
    )
    .filter((p) => !filters.goal || p.goal === filters.goal)
    .filter((p) => !filters.commitment || p.commitment === filters.commitment)
    .sort((a, b) =>
      filters.sort === "deadline"
        ? a.deadline.localeCompare(b.deadline)
        : b.createdAt.localeCompare(a.createdAt),
    );

  // 8. show loading or error messages instead of the page when needed
  if (loading) {
    return <p className="text-muted">Loading projects…</p>;
  }

  if (error) {
    return <p className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-700">{error}</p>;
  }

  // 9. render the hero, search bar, filters and project cards
  return (
    <div>
      {/* hero panel: label, headline, live numbers */}
      <section className="dot-grid rounded-2xl border border-hairline bg-card px-6 py-8 sm:px-10">
        <p className="font-mono text-xs text-cobalt uppercase">TP · Team finder</p>
        <h1 className="mt-2 text-[clamp(1.75rem,3.5vw,2.75rem)] leading-tight">Find your crew.</h1>
        <p className="mt-1 max-w-xl text-muted">
          Teammates for hackathons, competitions and side projects at TP.
        </p>
        <p className="mt-4 font-mono text-xs text-muted">
          {projects.filter(isRecruiting).length} open projects · {skills.length} skills
        </p>
      </section>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          name="search"
          value={filters.search}
          onChange={handleChange}
          placeholder='Search projects, e.g. "hackathon", "budget"'
          className="input flex-1"
        />
        <select name="sort" value={filters.sort} onChange={handleChange} className="input sm:w-56">
          <option value="newest">Sort: Newest</option>
          <option value="deadline">Sort: Deadline (soonest)</option>
        </select>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[240px_1fr]">
        {/* sidebar sticks below the navbar while the cards scroll */}
        <aside className="card h-fit md:sticky md:top-20">
          <h2 className="font-mono text-xs text-muted uppercase">Filters</h2>

          <fieldset className="mt-4">
            <legend className="text-sm font-semibold">Category</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                // chip: the checkbox is hidden (sr-only) but still works; has-checked: styles the chip when ticked
                <label
                  key={value}
                  className="cursor-pointer rounded-full border border-hairline px-3 py-1 text-sm hover:border-hairline-strong has-checked:border-cobalt has-checked:bg-cobalt has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-cobalt/40"
                >
                  <input
                    type="checkbox"
                    value={value}
                    checked={filters.categories.includes(value)}
                    onChange={handleCategoryChange}
                    className="sr-only"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <label className="mt-5 block text-sm font-semibold">
            Skill needed
            <select name="skillId" value={filters.skillId} onChange={handleChange} className="input mt-1 font-normal">
              <option value="">Any skill</option>
              {skills.map((skill) => (
                <option key={skill.id} value={skill.id}>
                  {skill.name}
                </option>
              ))}
            </select>
          </label>

          <label className="mt-4 block text-sm font-semibold">
            Team goal
            <select name="goal" value={filters.goal} onChange={handleChange} className="input mt-1 font-normal">
              <option value="">Any goal</option>
              {Object.entries(GOAL_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="mt-4 block text-sm font-semibold">
            Time commitment
            <select
              name="commitment"
              value={filters.commitment}
              onChange={handleChange}
              className="input mt-1 font-normal"
            >
              <option value="">Any</option>
              {Object.entries(COMMITMENT_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <button type="button" onClick={handleClearFilters} className="btn-ghost mt-6 w-full">
            Clear filters
          </button>
        </aside>

        <section>
          <p className="mb-3 font-mono text-xs text-muted uppercase">{visibleProjects.length} project(s) found</p>

          {visibleProjects.length === 0 ? (
            <p className="rounded-xl border border-dashed border-hairline-strong p-8 text-center text-muted">
              No projects match your filters.
            </p>
          ) : (
            // auto-fill: as many 340px+ columns as fit; min() stops overflow on small phones
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(340px,100%),1fr))] gap-5">
              {visibleProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Browse;
