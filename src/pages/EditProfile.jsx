// 1. import hooks, router helpers, API functions, useAuth and helpers
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { getUser, updateUser } from "../api/users";
import { getSkills } from "../api/skills";
import useAuth from "../context/useAuth";

const MAX_INTERESTS = 5;

// a link is optional, but if given it must look like a web address (has a dot, no spaces)
const looksLikeLink = (value) => /^(https?:\/\/)?[^\s]+\.[^\s]+$/.test(value);

const EditProfile = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  // 2. create state variables
  const [formData, setFormData] = useState(null); // null until the user is loaded
  const [skills, setSkills] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // 3. useEffect: load my latest details and the skills list, then fill the form
  useEffect(() => {
    const loadData = async () => {
      try {
        const me = await getUser(user.id);
        const skillData = await getSkills();
        setSkills(skillData);
        setFormData({
          name: me.name,
          course: me.course,
          year: String(me.year),
          bio: me.bio,
          skillIds: me.skillIds,
          interests: me.interests.join(", "), // array -> "hackathons, fintech" for the text box
          availability: me.availability,
          github: me.links?.github || "",
          portfolio: me.links?.portfolio || "",
        });
      } catch (e) {
        console.error("Error fetching profile:", e.message);
        setServerError(e.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [user.id]);

  // 4. same handleChange pattern as Lab 11; also clears that field's error
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSkillToggle = (skillId) => {
    setFormData((prev) => ({
      ...prev,
      skillIds: prev.skillIds.includes(skillId)
        ? prev.skillIds.filter((id) => id !== skillId)
        : [...prev.skillIds, skillId],
    }));
    setErrors((prev) => ({ ...prev, skillIds: undefined }));
  };

  // "hackathons, fintech, " -> ["hackathons", "fintech"] (trim spaces, drop empty items)
  const interestList = (text) =>
    text
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

  // 5. check every field
  const validate = () => {
    const newErrors = {};
    if (formData.name.trim().length < 2) newErrors.name = "Name must be at least 2 characters.";
    if (!formData.course.trim()) newErrors.course = "Course is required.";
    if (formData.bio.length > 200) newErrors.bio = "Bio must be 200 characters or fewer.";
    if (formData.skillIds.length === 0) newErrors.skillIds = "Pick at least one skill.";
    const interests = interestList(formData.interests);
    if (interests.length > MAX_INTERESTS) newErrors.interests = `Up to ${MAX_INTERESTS} interests.`;
    else if (interests.some((item) => item.length > 20)) newErrors.interests = "Each interest must be 20 characters or fewer.";
    ["github", "portfolio"].forEach((key) => {
      const value = formData[key].trim();
      if (value && !looksLikeLink(value)) newErrors[key] = "Enter a web address, e.g. github.com/yourname";
    });
    return newErrors;
  };

  // 6. validate, PATCH the user, update the logged-in user, go to my profile
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    const newErrors = validate();
    setErrors(newErrors);
    if (Object.values(newErrors).some(Boolean)) return;

    setSubmitting(true);
    try {
      const saved = await updateUser(user.id, {
        name: formData.name.trim(),
        course: formData.course.trim(),
        year: Number(formData.year),
        bio: formData.bio.trim(),
        skillIds: formData.skillIds,
        interests: interestList(formData.interests),
        availability: formData.availability.trim(),
        links: { github: formData.github.trim(), portfolio: formData.portfolio.trim() },
      });
      // login() replaces the user in Context and localStorage, so the navbar initials update too
      login(saved);
      navigate(`/profile/${user.id}`);
    } catch (e) {
      console.error("Error saving profile:", e.message);
      setServerError(e.message);
      setSubmitting(false);
    }
  };

  // 7. edge cases: loading, failed to load
  if (loading) return <p className="text-muted">Loading profile...</p>;
  if (!formData) return <p className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-700">{serverError}</p>;

  const errorText = (key) => errors[key] && <span className="mt-1 block text-xs font-normal text-red-600">{errors[key]}</span>;
  const inputClass = (key) => `input mt-1 font-normal ${errors[key] ? "border-red-400" : ""}`;

  // 8. render the form
  return (
    <div className="mx-auto max-w-3xl">
      <Link to={`/profile/${user.id}`} className="text-sm text-muted hover:text-ink">
        ← Back to profile
      </Link>
      <h1 className="mt-3 mb-6 text-[clamp(1.5rem,3vw,2rem)]">Edit Profile</h1>

      <form onSubmit={handleFormSubmit} noValidate className="space-y-6">
        {serverError && (
          <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
            {serverError}
          </p>
        )}

        <section className="card space-y-4 p-6">
          <h2 className="text-lg">About you</h2>
          <label className="block text-sm font-semibold">
            Full name
            <input name="name" value={formData.name} onChange={handleChange} maxLength={60} className={inputClass("name")} />
            {errorText("name")}
          </label>
          <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
            <label className="block text-sm font-semibold">
              Course
              <input name="course" value={formData.course} onChange={handleChange} maxLength={80} className={inputClass("course")} />
              {errorText("course")}
            </label>
            <label className="block text-sm font-semibold">
              Year
              <select name="year" value={formData.year} onChange={handleChange} className={inputClass("year")}>
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
              </select>
            </label>
          </div>
          <label className="block text-sm font-semibold">
            Bio
            <textarea name="bio" value={formData.bio} onChange={handleChange} rows={3} maxLength={200} className={inputClass("bio")} />
            <span className="mt-1 block text-right font-mono text-xs font-normal text-muted">{formData.bio.length}/200</span>
            {errorText("bio")}
          </label>
          <label className="block text-sm font-semibold">
            Availability
            <input
              name="availability"
              value={formData.availability}
              onChange={handleChange}
              maxLength={40}
              placeholder="e.g. Weekday evenings"
              className={inputClass("availability")}
            />
          </label>
        </section>

        <section className="card space-y-4 p-6">
          <h2 className="text-lg">Skills & interests</h2>
          <div>
            <p className="text-sm font-semibold">Skills</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {skills.map((skill) => (
                <label
                  key={skill.id}
                  className="cursor-pointer rounded-full border border-hairline px-3 py-1 text-sm hover:border-hairline-strong has-checked:border-cobalt has-checked:bg-cobalt has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-cobalt/40"
                >
                  <input
                    type="checkbox"
                    checked={formData.skillIds.includes(skill.id)}
                    onChange={() => handleSkillToggle(skill.id)}
                    className="sr-only"
                  />
                  {skill.name}
                </label>
              ))}
            </div>
            {errorText("skillIds")}
          </div>
          <label className="block text-sm font-semibold">
            Interests <span className="font-normal text-muted">(separate with commas, up to {MAX_INTERESTS})</span>
            <input
              name="interests"
              value={formData.interests}
              onChange={handleChange}
              placeholder="e.g. hackathons, fintech"
              className={inputClass("interests")}
            />
            {errorText("interests")}
          </label>
        </section>

        <section className="card space-y-4 p-6">
          <h2 className="text-lg">Links</h2>
          <label className="block text-sm font-semibold">
            GitHub <span className="font-normal text-muted">(optional)</span>
            <input name="github" value={formData.github} onChange={handleChange} placeholder="github.com/yourname" className={inputClass("github")} />
            {errorText("github")}
          </label>
          <label className="block text-sm font-semibold">
            Portfolio <span className="font-normal text-muted">(optional)</span>
            <input name="portfolio" value={formData.portfolio} onChange={handleChange} placeholder="yourname.dev" className={inputClass("portfolio")} />
            {errorText("portfolio")}
          </label>
        </section>

        <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-60">
          {submitting ? "Saving..." : "Save profile"}
        </button>
      </form>
    </div>
  );
};

export default EditProfile;
