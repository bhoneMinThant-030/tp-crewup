// 1. import hooks, the API function and helpers
import { useEffect, useState } from "react";
import { createJoinRequest } from "../api/joinRequests";
import { openRoles } from "../utils/projects";

// Pop-up form to apply for one role.
// Props: project, applicantId, onClose (close without saving), onApplied (called with the saved request)
const ApplyModal = ({ project, applicantId, onClose, onApplied }) => {
  const roles = openRoles(project); // only roles with free slots

  // 2. create state variables
  const [formData, setFormData] = useState({ roleId: roles[0]?.roleId || "", message: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // 3. close the pop-up when Escape is pressed; the cleanup removes the listener
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  // 4. validate, then POST a pending join request
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.roleId) newErrors.roleId = "Pick a role.";
    if (formData.message.trim().length < 20) {
      newErrors.message = "Tell the owner a bit about yourself (at least 20 characters).";
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSubmitting(true);
    setServerError("");
    try {
      const now = new Date().toISOString();
      const saved = await createJoinRequest({
        projectId: project.id,
        applicantId,
        roleId: formData.roleId,
        message: formData.message.trim(),
        status: "pending",
        createdAt: now,
        updatedAt: now,
      });
      onApplied(saved);
    } catch (e) {
      console.error("Error applying:", e.message);
      setServerError(e.message);
      setSubmitting(false);
    }
  };

  // 5. render: dark backdrop (click it to close) + the form box
  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-ink/40 p-4" onClick={onClose}>
      {/* stopPropagation: clicks inside the box must not reach the backdrop and close it */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="apply-title"
        onClick={(e) => e.stopPropagation()}
        className="card w-full max-w-md p-6"
      >
        <h2 id="apply-title" className="text-xl">
          Apply to join
        </h2>
        <p className="mt-1 text-sm text-muted">{project.title}</p>

        <form onSubmit={handleFormSubmit} noValidate className="mt-5 space-y-4">
          {serverError && (
            <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
              {serverError}
            </p>
          )}

          <label className="block text-sm font-semibold">
            Role
            <select name="roleId" value={formData.roleId} onChange={handleChange} className="input mt-1 font-normal">
              {roles.map((role) => (
                <option key={role.roleId} value={role.roleId}>
                  {role.title}
                </option>
              ))}
            </select>
            {errors.roleId && <span className="mt-1 block text-xs font-normal text-red-600">{errors.roleId}</span>}
          </label>

          <label className="block text-sm font-semibold">
            Message to the owner
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              rows={4}
              maxLength={300}
              autoFocus
              placeholder="Your skills, past projects, why you want to join..."
              className={`input mt-1 font-normal ${errors.message ? "border-red-400" : ""}`}
            />
            <span className="mt-1 block text-right font-mono text-xs font-normal text-muted">
              {formData.message.length}/300
            </span>
            {errors.message && <span className="block text-xs font-normal text-red-600">{errors.message}</span>}
          </label>

          <div className="flex gap-3">
            <button type="submit" disabled={submitting} className="btn-primary flex-1 disabled:opacity-60">
              {submitting ? "Sending..." : "Send request"}
            </button>
            <button type="button" onClick={onClose} className="btn-ghost">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplyModal;
