import { Link, NavLink } from "react-router";

// NavLink passes isActive, so the current page's link is bold and underlined
const linkClass = ({ isActive }) =>
  isActive ? "font-semibold underline underline-offset-4" : "text-gray-600 hover:text-gray-900";

const Navbar = () => {
  return (
    <header className="border-b border-gray-300 bg-white">
      <nav className="mx-auto flex max-w-6xl items-center gap-8 px-6 py-4">
        <Link to="/browse" className="mr-auto rounded border-2 border-gray-900 px-3 py-1 font-bold">
          TP CrewUp
        </Link>
        <NavLink to="/browse" className={linkClass}>Browse</NavLink>
        <NavLink to="/projects/add" className={linkClass}>Post a Project</NavLink>
        <NavLink to="/activity" className={linkClass}>My Activity</NavLink>
        {/* TODO Step 5: replace U1001 with the logged-in user's id */}
        <NavLink
          to="/profile/U1001"
          aria-label="My profile"
          className="h-9 w-9 rounded-full border-2 border-gray-900 bg-gray-200"
        />
      </nav>
    </header>
  );
};

export default Navbar;
