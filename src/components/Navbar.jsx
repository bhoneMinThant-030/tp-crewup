import { Link, NavLink, useNavigate } from "react-router";
import useAuth from "../context/useAuth";
import { initials } from "../utils/users";

// NavLink passes isActive, so the current page's link is dark and the rest are muted
const linkClass = ({ isActive }) =>
  isActive
    ? "whitespace-nowrap text-sm font-semibold text-ink"
    : "whitespace-nowrap text-sm text-muted hover:text-ink";

const Navbar = () => {
  // 1. read the logged-in user (null when logged out)
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // 2. log out, then go to the Log in page
  //    (on a protected page, ProtectedRoute would send you there anyway)
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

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

        {/* 3. logged in: avatar + Log out. Logged out: Log in link */}
        {user ? (
          <>
            <NavLink to={`/profile/${user.id}`} aria-label="My profile" title={user.name} className="avatar hover:opacity-80">
              {initials(user.name)}
            </NavLink>
            <button type="button" onClick={handleLogout} className="whitespace-nowrap text-sm text-muted hover:text-ink">
              Log out
            </button>
          </>
        ) : (
          <NavLink to="/login" className={linkClass}>Log in</NavLink>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
