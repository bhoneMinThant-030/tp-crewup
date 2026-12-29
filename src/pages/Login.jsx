// 1. import hooks, router helpers, the API function and useAuth
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { findUserByEmail } from "../api/users";
import useAuth from "../context/useAuth";
import { normalizeEmail } from "../utils/users";

const Login = () => {
  // 2. create state variables
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // 3. update formData when the user types (same pattern as Lab 11)
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 4. check the email and password against db.json
  const handleFormSubmit = async (e) => {
    e.preventDefault(); // stop the browser reloading the page
    setError("");

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const matches = await findUserByEmail(normalizeEmail(formData.email));
      const found = matches[0];

      // same message for both cases, so nobody can tell which emails exist
      if (!found || found.password !== formData.password) {
        setError("Wrong email or password.");
        return;
      }

      login(found);
      // 5. go back to the page they wanted (ProtectedRoute saved it), or Browse
      navigate(location.state?.from || "/browse", { replace: true });
    } catch (e) {
      console.error("Error logging in:", e.message);
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  // 6. render the form
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <Link to="/browse" className="block text-center text-xl font-bold tracking-tight">
          TP <span className="text-cobalt">CrewUp</span>
        </Link>

        <form onSubmit={handleFormSubmit} noValidate className="card mt-6 space-y-4 p-6">
          <h1 className="text-2xl">Log in</h1>

          {error && (
            <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <label className="block text-sm font-semibold">
            TP email
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="2501234A@student.tp.edu.sg"
              autoComplete="email"
              className="input mt-1 font-normal"
            />
          </label>

          <label className="block text-sm font-semibold">
            Password
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              className="input mt-1 font-normal"
            />
          </label>

          <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-60">
            {submitting ? "Logging in..." : "Log in"}
          </button>

          <p className="text-center text-sm text-muted">
            New here?{" "}
            <Link to="/register" className="font-semibold text-cobalt hover:underline">
              Create an account
            </Link>
          </p>
        </form>

        {/* demo account for the tutor */}
        <p className="mt-4 text-center font-mono text-xs text-muted">
          Demo: 2501234A@student.tp.edu.sg / password123
        </p>
      </div>
    </div>
  );
};

export default Login;
