// 1. import Routes, Route and Navigate from React Router
import { Routes, Route, Navigate } from "react-router";
// 2. import the layout and all page components
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Browse from "./pages/Browse";
import ProjectDetails from "./pages/ProjectDetails";
import AddProjectForm from "./pages/AddProjectForm";
import EditProjectForm from "./pages/EditProjectForm";
import MyActivity from "./pages/MyActivity";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import NotFound from "./pages/NotFound";

const App = () => {
  return (
    <Routes>
      {/* 3. Pages without the navbar */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* 4. Pages inside Layout get the navbar */}
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/browse" replace />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/projects/:id" element={<ProjectDetails />} />
        <Route path="/profile/:id" element={<Profile />} />

        {/* 5. Pages that need login: ProtectedRoute sends guests to /login */}
        <Route element={<ProtectedRoute />}>
          <Route path="/projects/add" element={<AddProjectForm />} />
          <Route path="/projects/edit/:id" element={<EditProjectForm />} />
          <Route path="/activity" element={<MyActivity />} />
          <Route path="/profile/edit" element={<EditProfile />} />
        </Route>
        {/* 6. Any other URL shows the Not Found page */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

export default App;
