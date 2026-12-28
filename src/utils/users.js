// "Lim Wei Jie" -> "LW" (first letter of the first two words)
export const initials = (name = "") =>
  name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
