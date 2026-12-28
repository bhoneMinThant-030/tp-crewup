import { request } from "./client";

// GET the fixed list of skills
export const getSkills = () => request("/skills");
