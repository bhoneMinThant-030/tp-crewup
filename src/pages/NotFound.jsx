import { Link } from "react-router";

const NotFound = () => {
  return (
    <div className="text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-gray-600">The page you're looking for doesn't exist.</p>
      <Link to="/browse" className="mt-4 inline-block underline">
        Back to Browse
      </Link>
    </div>
  );
};

export default NotFound;
