import { Link } from "react-router";
import SlotBar from "./SlotBar";
import {
  CATEGORY_LABELS,
  GOAL_LABELS,
  COMMITMENT_LABELS,
  openRoles,
  totalSlots,
  formatDate,
  categoryBadgeClass,
  daysLeft,
} from "../utils/projects";

// Receives one project from Browse as a prop
const ProjectCard = ({ project }) => {
  const open = openRoles(project);
  const spots = totalSlots(project) - project.members.length;
  const days = daysLeft(project.deadline);

  // top-right pill: show urgency when the deadline is within a week, otherwise free spots
  const statusText = days <= 7 ? `Ends in ${days}d` : `${spots} spot${spots === 1 ? "" : "s"} left`;

  return (
    <article className="card flex flex-col transition duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-hairline-strong">
      {/* top row: category badge + status pill */}
      <div className="flex items-center justify-between">
        <span className={`rounded-md px-2 py-0.5 text-xs font-bold uppercase ${categoryBadgeClass(project.category)}`}>
          {CATEGORY_LABELS[project.category]}
        </span>
        <span className="tag">{statusText}</span>
      </div>

      {/* middle: title, description, open roles */}
      <h2 className="mt-3 text-lg">{project.title}</h2>
      <p className="mt-1 line-clamp-2 text-sm text-muted">{project.description}</p>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {open.map((role) => (
          <li key={role.roleId} className="tag">
            {role.title}
          </li>
        ))}
      </ul>
      <p className="mt-3 mb-4 font-mono text-xs text-muted">
        {GOAL_LABELS[project.goal]} · {COMMITMENT_LABELS[project.commitment]} · Due{" "}
        {formatDate(project.deadline)}
      </p>

      {/* footer: divider, filled count, ghost button */}
      <div className="mt-auto flex items-center justify-between border-t border-hairline pt-4">
        <div className="w-28">
          <p className="mb-1 font-mono text-xs text-muted tabular-nums">
            {project.members.length}/{totalSlots(project)} filled
          </p>
          <SlotBar filled={project.members.length} total={totalSlots(project)} />
        </div>
        <Link to={`/projects/${project.id}`} className="btn-ghost">
          View details →
        </Link>
      </div>
    </article>
  );
};

export default ProjectCard;
