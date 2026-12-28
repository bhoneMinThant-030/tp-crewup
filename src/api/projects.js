import { request } from "./client";

// GET all projects
export const getProjects = () => request("/projects");

// GET one project by id
export const getProject = (id) => request(`/projects/${id}`);

// POST a new project
export const createProject = (project) =>
  request("/projects", { method: "POST", body: JSON.stringify(project) });

// PATCH: change only the fields given
export const updateProject = (id, changes) =>
  request(`/projects/${id}`, { method: "PATCH", body: JSON.stringify(changes) });

// DELETE a project
export const deleteProject = (id) => request(`/projects/${id}`, { method: "DELETE" });
