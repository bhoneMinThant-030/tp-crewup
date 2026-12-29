// 1. import hooks, router helpers, API functions and useAuth
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { createUser, findUserByEmail } from "../api/users";
import useAuth from "../context/useAuth";
import { normalizeEmail } from "../utils/users";

// TP student email: 7 digits + 1 letter, e.g. 2501234A@student.tp.edu.sg
const TP_EMAIL = /^\d{7}[a-z]@student\.tp\.edu\.sg$/i;

const EMPTY_FORM = { name: "", email: "", course: "", password: "", confirmPassword: "" };

const Register = () => {
  // 2. create state variables
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({}); // one message per field, e.g. { email: "..." }
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  // 3. update formData when the user types
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 4. check every field; returns an object of error messages (empty = all good)
  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required.";
    if (!TP_EMAIL.test(formData.email.trim())) {
      newErrors.email = "Use your TP student email, e.g. 2501234A@student.tp.edu.sg";
    }
    if (!formData.course.trim()) newErrors.course = "Course is required.";
    if (formData.password.length < 8) newErrors.password = "Password must be at least 8 characters.";
    if (formData.confirmPassword !== formData.password) {
      newErrors.confirmPassword = "Passwords do not match.";
    }
    return newErrors;
  };

  // 5. validate, check the email is not taken, save the user, log them in
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSubmitting(true);
    try {
      const email = normalizeEmail(formData.email);
      const existing = await findUserByEmail(email);
      if (existing.length > 0) {
        setErrors({ email: "An account with this email already exists." });
        return;
      }

      // same fields as the users in db.json; profile details are filled in later.
      // no id here: json-server makes one and sends it back in "saved"
      const newUser = {
        name: formData.name.trim(),
        email,
        password: formData.password,
        course: formData.course.trim(),
        year: 1,
        bio: "",
        skillIds: [],
        interests: [],
        availability: "",
        links: { github: "", portfolio: "" },
      };

      const saved = await createUser(newUser);
      login(saved);
      navigate("/browse", { replace: true });
    } catch (e) {
      console.error("Error registering:", e.message);
      setServerError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  // 6. one input with its label and error message (keeps the JSX below short)
  const field = (name, label, type = "text", autoComplete = "off") => (
    <label className="block text-sm font-semibold">
      {label}
      <input
        type={type}
        name={name}
        value={formData[name]}
        onChange={handleChange}
        autoComplete={autoComplete}
        aria-invalid={Boolean(errors[name])}
        className={`input mt-1 font-normal ${errors[name] ? "border-red-400" : ""}`}
      />
      {errors[name] && <span className="mt-1 block text-xs font-normal text-red-600">{errors[name]}</span>}
    </label>
  );

  // 7. render the form
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <Link to="/browse" className="block text-center text-xl font-bold tracking-tight">
          TP <span className="text-cobalt">CrewUp</span>
        </Link>

        <form onSubmit={handleFormSubmit} noValidate className="card mt-6 space-y-4 p-6">
          <h1 className="text-2xl">Create an account</h1>

          {serverError && (
            <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
              {serverError}
            </p>
          )}

          {field("name", "Full name", "text", "name")}
          {field("email", "TP email", "email", "email")}
          {field("course", "Course", "text")}
          {field("password", "Password", "password", "new-password")}
          {field("confirmPassword", "Confirm password", "password", "new-password")}

          <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-60">
            {submitting ? "Creating account..." : "Create account"}
          </button>

          <p className="text-center text-sm text-muted">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-cobalt hover:underline">
              Log in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;
