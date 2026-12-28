import { Link } from "react-router";
import {
  CATEGORY_LABELS,
  GOAL_LABELS,
  COMMITMENT_LABELS,
  openRoles,
  totalSlots,
  formatDate,
} from "../utils/projects";

// Receives one project from Browse as a prop
const ProjectCard = ({ project }) => {
  const open = openRoles(project);

  return (
    <article className="flex flex-col rounded-lg border border-gray-300 bg-white p-5">
      <span className="self-start rounded-full bg-gray-200 px-3 py-1 text-xs font-semibold uppercase">
        {CATEGORY_LABELS[project.category]}
      </span>
      <h2 className="mt-3 text-lg font-bold">{project.title}</h2>
      <p className="mt-1 line-clamp-2 text-sm text-gray-600">{project.description}</p>

      <p className="mt-4 text-sm font-semibold">Open roles:</p>
      <ul className="mt-1 flex flex-wrap gap-2">
        {open.map((role) => (
          <li key={role.roleId} className="rounded-full border border-gray-400 px-3 py-0.5 text-xs">
            {role.title}
          </li>
        ))}
      </ul>

      <p className="mt-4 text-sm">
        Goal: {GOAL_LABELS[project.goal]} · {COMMITMENT_LABELS[project.commitment]}
      </p>
      <p className="text-sm text-gray-600">
        Deadline {formatDate(project.deadline)} · {project.members.length}/{totalSlots(project)} filled
      </p>

      <Link to={`/projects/${project.id}`} className="mt-auto pt-4 text-sm font-semibold underline">
        View details →
      </Link>
    </article>
  );
};

export default ProjectCard;
