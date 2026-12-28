// Turn short codes stored in db.json into text for the screen
export const CATEGORY_LABELS = {
  hackathon: "Hackathon",
  competition: "Competition",
  personal: "Personal",
  school: "School",
};

export const GOAL_LABELS = {
  learn: "Learn",
  win: "Win",
  portfolio: "Portfolio",
};

export const COMMITMENT_LABELS = {
  "<3": "Under 3 hrs/week",
  "3-6": "3–6 hrs/week",
  "6+": "6+ hrs/week",
};

// How many members fill one role
export const filledCount = (project, roleId) =>
  project.members.filter((member) => member.roleId === roleId).length;

// Roles that still have free slots
export const openRoles = (project) =>
  project.roles.filter((role) => filledCount(project, role.roleId) < role.slots);

// Total slots across all roles
export const totalSlots = (project) => project.roles.reduce((sum, role) => sum + role.slots, 0);

// True if the project is open and its deadline has not passed
export const isRecruiting = (project) => {
  const today = new Date().toISOString().slice(0, 10);
  return project.status === "open" && project.deadline >= today;
};

// "2027-02-15" -> "15 Feb 2027"
export const formatDate = (dateString) =>
  new Date(dateString).toLocaleDateString("en-SG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

// Badge colour: amber for hackathon/competition, green for personal/school
export const categoryBadgeClass = (category) =>
  category === "hackathon" || category === "competition"
    ? "bg-amber-50 text-compete"
    : "bg-emerald-50 text-build";

// Whole days from today until the deadline (0 = today)
export const daysLeft = (dateString) => {
  const today = new Date(new Date().toISOString().slice(0, 10));
  return Math.round((new Date(dateString) - today) / (1000 * 60 * 60 * 24));
};
