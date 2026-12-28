import { request } from "./client";

// GET all users
export const getUsers = () => request("/users");

// GET one user by id
export const getUser = (id) => request(`/users/${id}`);

// GET users with this email (returns an array: empty if none)
export const findUserByEmail = (email) => request(`/users?email=${encodeURIComponent(email)}`);

// POST a new user (Register)
export const createUser = (user) =>
  request("/users", { method: "POST", body: JSON.stringify(user) });

// PATCH a user (Edit Profile)
export const updateUser = (id, changes) =>
  request(`/users/${id}`, { method: "PATCH", body: JSON.stringify(changes) });

// DELETE a user (Delete account)
export const deleteUser = (id) => request(`/users/${id}`, { method: "DELETE" });
