import { Link } from "react-router";

const NotFound = () => {
  return (
    <div className="text-center">
      <h1 className="text-2xl">Page not found</h1>
      <p className="mt-2 text-muted">The page you're looking for doesn't exist.</p>
      <Link to="/browse" className="btn-ghost mt-4 inline-block">
        Back to Browse
      </Link>
    </div>
  );
};

export default NotFound;
