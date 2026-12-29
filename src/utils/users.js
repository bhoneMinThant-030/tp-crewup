// "Lim Wei Jie" -> "LW" (first letter of the first two words)
export const initials = (name = "") =>
  name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

// Make emails match the db.json format: "2501234a@Student.tp.edu.sg" -> "2501234A@student.tp.edu.sg"
// (admin number in capitals, domain in lowercase), so the same student always matches
export const normalizeEmail = (email = "") => {
  const [local, domain = ""] = email.trim().split("@");
  return `${local.toUpperCase()}@${domain.toLowerCase()}`;
};

// "github.com/weijie" -> "https://github.com/weijie" (links need https:// to open another site)
export const toUrl = (link) => (/^https?:\/\//.test(link) ? link : `https://${link}`);
