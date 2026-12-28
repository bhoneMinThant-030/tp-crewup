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
    return <p className="text-gray-600">Loading projects…</p>;
  }

  if (error) {
    return <p className="rounded border border-red-300 bg-red-50 p-4 text-red-700">{error}</p>;
  }

  // 9. render the search bar, filters and project cards
  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          name="search"
          value={filters.search}
          onChange={handleChange}
          placeholder='Search projects, e.g. "hackathon", "budget"'
          className="flex-1 rounded border border-gray-400 bg-white px-3 py-2"
        />
        <select
          name="sort"
          value={filters.sort}
          onChange={handleChange}
          className="rounded border border-gray-400 bg-white px-3 py-2"
        >
          <option value="newest">Sort: Newest</option>
          <option value="deadline">Sort: Deadline (soonest)</option>
        </select>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[240px_1fr]">
        <aside className="h-fit rounded-lg border border-gray-300 bg-white p-5">
          <h2 className="font-bold">Filters</h2>

          <fieldset className="mt-4">
            <legend className="text-sm font-semibold">Category</legend>
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
              <label key={value} className="mt-1 flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  value={value}
                  checked={filters.categories.includes(value)}
                  onChange={handleCategoryChange}
                />
                {label}
              </label>
            ))}
          </fieldset>

          <label className="mt-4 block text-sm font-semibold">
            Skill needed
            <select
              name="skillId"
              value={filters.skillId}
              onChange={handleChange}
              className="mt-1 block w-full rounded border border-gray-400 px-2 py-1 font-normal"
            >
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
            <select
              name="goal"
              value={filters.goal}
              onChange={handleChange}
              className="mt-1 block w-full rounded border border-gray-400 px-2 py-1 font-normal"
            >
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
              className="mt-1 block w-full rounded border border-gray-400 px-2 py-1 font-normal"
            >
              <option value="">Any</option>
              {Object.entries(COMMITMENT_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={handleClearFilters}
            className="mt-6 w-full rounded border border-gray-900 py-2 text-sm font-semibold hover:bg-gray-100"
          >
            Clear filters
          </button>
        </aside>

        <section>
          <p className="mb-3 text-sm text-gray-600">{visibleProjects.length} project(s) found</p>

          {visibleProjects.length === 0 ? (
            <p className="rounded-lg border border-dashed border-gray-400 p-8 text-center text-gray-600">
              No projects match your filters.
            </p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
