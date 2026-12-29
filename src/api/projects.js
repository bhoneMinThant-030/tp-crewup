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

// DELETE a project. _dependent=joinRequests also deletes its join requests
export const deleteProject = (id) =>
  request(`/projects/${id}?_dependent=joinRequests`, { method: "DELETE" });
