// 1. import hooks, the skills API and the label lists
import { useEffect, useState } from "react";
import { getSkills } from "../api/skills";
import { CATEGORY_LABELS, GOAL_LABELS, COMMITMENT_LABELS, filledCount } from "../utils/projects";

const MAX_ROLES = 6;
const MAX_SLOTS = 5;

// Next role id inside this project: ["RL01", "RL02"] -> "RL03"
const nextRoleId = (roles) => {
  const numbers = roles.map((role) => Number(role.roleId.replace("RL", "")));
  const next = Math.max(0, ...numbers) + 1;
  return `RL${String(next).padStart(2, "0")}`;
};

// An empty role row
const newRole = (roles) => ({ roleId: nextRoleId(roles), title: "", skillIds: [], slots: 1 });

// Today as "YYYY-MM-DD", so it can be compared with the deadline string
const todayString = () => new Date().toISOString().slice(0, 10);

// Shared by Add and Edit.
// Props: initialData (form values), members (to protect filled roles),
//        onSubmit (async function that saves), submitLabel (button text)
const ProjectForm = ({ initialData, members = [], onSubmit, submitLabel }) => {
  // 2. create state variables
  const [formData, setFormData] = useState(initialData);
  const [skills, setSkills] = useState([]);
  const [errors, setErrors] = useState({}); // e.g. { title: "...", "roles.0.title": "..." }
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // 3. load the skills for the skill chips
  useEffect(() => {
    const loadSkills = async () => {
      try {
        setSkills(await getSkills());
      } catch (e) {
        console.error("Error fetching skills:", e.message);
        setServerError(e.message);
      }
    };
    loadSkills();
  }, []);

  // how many members already fill a role (0 when adding a new project)
  const filledFor = (roleId) => filledCount({ members }, roleId);

  // remove one error message once the user edits that field
  const clearError = (key) => {
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  // 4. top-level fields (title, description, category ...), same pattern as Lab 11
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    clearError(name);
  };

  // 5. change one field of one role, e.g. roles[1].title
  const handleRoleChange = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      roles: prev.roles.map((role, i) => (i === index ? { ...role, [field]: value } : role)),
    }));
    clearError(`roles.${index}.${field}`);
  };

  // 6. tick / untick a skill chip inside one role
  const handleRoleSkillToggle = (index, skillId) => {
    setFormData((prev) => ({
      ...prev,
      roles: prev.roles.map((role, i) => {
        if (i !== index) return role;
        const skillIds = role.skillIds.includes(skillId)
          ? role.skillIds.filter((id) => id !== skillId)
          : [...role.skillIds, skillId];
        return { ...role, skillIds };
      }),
    }));
    clearError(`roles.${index}.skills`);
  };

  // 7. add or remove a role row
  const handleAddRole = () => {
    setFormData((prev) => ({ ...prev, roles: [...prev.roles, newRole(prev.roles)] }));
    clearError("roles");
  };

  const handleRemoveRole = (index) => {
    setFormData((prev) => ({ ...prev, roles: prev.roles.filter((_, i) => i !== index) }));
    // the rows below move up one place, so old "roles.N" messages would point at the wrong row
    setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => !key.startsWith("roles."))));
  };

  // 8. check every field; returns an object of messages (empty = all good)
  const validate = () => {
    const newErrors = {};
    if (formData.title.trim().length < 5) newErrors.title = "Title must be at least 5 characters.";
    if (formData.description.trim().length < 20) {
      newErrors.description = "Description must be at least 20 characters.";
    }
    if (!formData.category) newErrors.category = "Pick a category.";
    if (!formData.goal) newErrors.goal = "Pick a team goal.";
    if (!formData.commitment) newErrors.commitment = "Pick a time commitment.";
    if (!formData.deadline) newErrors.deadline = "Pick a deadline.";
    else if (formData.deadline <= todayString()) newErrors.deadline = "Deadline must be after today.";
    if (formData.roles.length === 0) newErrors.roles = "Add at least one role.";

    formData.roles.forEach((role, i) => {
      const slots = Number(role.slots);
      if (!role.title.trim()) newErrors[`roles.${i}.title`] = "Role title is required.";
      if (role.skillIds.length === 0) newErrors[`roles.${i}.skills`] = "Pick at least one skill.";
      if (!Number.isInteger(slots) || slots < 1 || slots > MAX_SLOTS) {
        newErrors[`roles.${i}.slots`] = `Slots must be 1 to ${MAX_SLOTS}.`;
      } else if (slots < filledFor(role.roleId)) {
        newErrors[`roles.${i}.slots`] = `${filledFor(role.roleId)} member(s) already in this role.`;
      }
    });
    return newErrors;
  };

  // 9. validate, tidy the values, then let the page save them (POST or PATCH)
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
        roles: formData.roles.map((role) => ({ ...role, title: role.title.trim(), slots: Number(role.slots) })),
      });
    } catch (e) {
      console.error("Error saving project:", e.message);
      setServerError(e.message);
      setSubmitting(false); // on success the page navigates away, so only reset on failure
    }
  };

  // small helper: red message under a field
  const errorText = (key) =>
    errors[key] && <span className="mt-1 block text-xs font-normal text-red-600">{errors[key]}</span>;

  // a select built from one of the label lists
  const selectField = (name, label, options) => (
    <label className="block text-sm font-semibold">
      {label}
      <select
        name={name}
        value={formData[name]}
        onChange={handleChange}
        className={`input mt-1 font-normal ${errors[name] ? "border-red-400" : ""}`}
      >
        <option value="">Choose...</option>
        {Object.entries(options).map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
      {errorText(name)}
    </label>
  );

  // 10. render the form
  return (
    <form onSubmit={handleFormSubmit} noValidate className="space-y-6">
      {serverError && (
        <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
          {serverError}
        </p>
      )}

      {/* project details */}
      <section className="card space-y-4 p-6">
        <h2 className="text-lg">Project</h2>

        <label className="block text-sm font-semibold">
          Title
          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            maxLength={80}
            placeholder="e.g. OCBC Hackathon Team"
            className={`input mt-1 font-normal ${errors.title ? "border-red-400" : ""}`}
          />
          {errorText("title")}
        </label>

        <label className="block text-sm font-semibold">
          Description
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            maxLength={500}
            placeholder="What are you building and who are you looking for?"
            className={`input mt-1 font-normal ${errors.description ? "border-red-400" : ""}`}
          />
          <span className="mt-1 block text-right font-mono text-xs font-normal text-muted">
            {formData.description.length}/500
          </span>
          {errorText("description")}
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          {selectField("category", "Category", CATEGORY_LABELS)}
          {selectField("goal", "Team goal", GOAL_LABELS)}
          {selectField("commitment", "Time commitment", COMMITMENT_LABELS)}
          <label className="block text-sm font-semibold">
            Deadline
            <input
              type="date"
              name="deadline"
              value={formData.deadline}
              onChange={handleChange}
              min={todayString()}
              className={`input mt-1 font-normal ${errors.deadline ? "border-red-400" : ""}`}
            />
            {errorText("deadline")}
          </label>
        </div>
      </section>

      {/* roles list */}
      <section className="card space-y-4 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg">Roles</h2>
          <span className="font-mono text-xs text-muted">
            {formData.roles.length}/{MAX_ROLES}
          </span>
        </div>
        {errorText("roles")}

        {formData.roles.map((role, index) => {
          const filled = filledFor(role.roleId);
          return (
            <div key={role.roleId} className="rounded-xl border border-hairline p-4">
              <div className="flex items-start gap-3">
                <label className="block flex-1 text-sm font-semibold">
                  Role title
                  <input
                    value={role.title}
                    onChange={(e) => handleRoleChange(index, "title", e.target.value)}
                    maxLength={40}
                    placeholder="e.g. Frontend Dev"
                    className={`input mt-1 font-normal ${errors[`roles.${index}.title`] ? "border-red-400" : ""}`}
                  />
                  {errorText(`roles.${index}.title`)}
                </label>

                <label className="block w-24 text-sm font-semibold">
                  Slots
                  <input
                    type="number"
                    min={Math.max(1, filled)}
                    max={MAX_SLOTS}
                    value={role.slots}
                    onChange={(e) => handleRoleChange(index, "slots", e.target.value)}
                    className={`input mt-1 font-normal ${errors[`roles.${index}.slots`] ? "border-red-400" : ""}`}
                  />
                </label>
              </div>
              {errorText(`roles.${index}.slots`)}

              <p className="mt-3 text-sm font-semibold">Skills</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <label
                    key={skill.id}
                    className="cursor-pointer rounded-full border border-hairline px-3 py-1 text-sm hover:border-hairline-strong has-checked:border-cobalt has-checked:bg-cobalt has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-cobalt/40"
                  >
                    <input
                      type="checkbox"
                      checked={role.skillIds.includes(skill.id)}
                      onChange={() => handleRoleSkillToggle(index, skill.id)}
                      className="sr-only"
                    />
                    {skill.name}
                  </label>
                ))}
              </div>
              {errorText(`roles.${index}.skills`)}

              {/* a role with members can't be removed */}
              <div className="mt-3 flex items-center justify-between">
                <span className="font-mono text-xs text-muted">
                  {filled > 0 ? `${filled} member(s) in this role` : ""}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveRole(index)}
                  disabled={filled > 0 || formData.roles.length === 1}
                  className="text-sm font-semibold text-red-600 hover:underline disabled:cursor-not-allowed disabled:text-muted disabled:no-underline"
                >
                  Remove role
                </button>
              </div>
            </div>
          );
        })}

        <button
          type="button"
          onClick={handleAddRole}
          disabled={formData.roles.length >= MAX_ROLES}
          className="btn-ghost w-full disabled:cursor-not-allowed disabled:opacity-50"
        >
          + Add role
        </button>
      </section>

      <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-60">
        {submitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
};

export default ProjectForm;
