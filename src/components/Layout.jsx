import { Outlet } from "react-router";
import Navbar from "./Navbar";

const Layout = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
        {/* Outlet shows whichever page matches the current URL */}
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
