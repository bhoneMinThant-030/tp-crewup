import { Outlet } from "react-router";
import Navbar from "./Navbar";

const Layout = () => {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-8">
        {/* Outlet shows whichever page matches the current URL */}
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
