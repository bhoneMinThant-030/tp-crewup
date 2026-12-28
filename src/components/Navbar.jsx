import { Link, NavLink } from "react-router";

// NavLink passes isActive, so the current page's link is dark and the rest are muted
const linkClass = ({ isActive }) =>
  isActive
    ? "whitespace-nowrap text-sm font-semibold text-ink"
    : "whitespace-nowrap text-sm text-muted hover:text-ink";

const Navbar = () => {
  return (
    // sticky + see-through background with blur, so cards slide under it when scrolling
    <header className="sticky top-0 z-10 border-b border-hairline bg-canvas/85 backdrop-blur-md">
      <nav className="mx-auto flex max-w-[1200px] items-center gap-3 px-4 py-3 sm:gap-6 sm:px-6">
        <Link to="/browse" className="mr-auto whitespace-nowrap text-lg font-bold tracking-tight">
          TP <span className="text-cobalt">CrewUp</span>
        </Link>
        <NavLink to="/browse" className={linkClass}>Browse</NavLink>
        <NavLink to="/activity" className={linkClass}>My Activity</NavLink>
        <NavLink to="/projects/add" className="btn-primary whitespace-nowrap">
          {/* phones show "Post", wider screens show "Post a Project" */}
          Post<span className="hidden sm:inline"> a Project</span>
        </NavLink>
        {/* TODO Step 5: use the logged-in user's id and initials */}
        <NavLink to="/profile/U1001" aria-label="My profile" className="avatar hover:opacity-80">
          LW
        </NavLink>
      </nav>
    </header>
  );
};

export default Navbar;
