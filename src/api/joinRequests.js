import { request } from "./client";

// GET join requests, optionally filtered, e.g. getJoinRequests({ applicantId: "U1001" })
export const getJoinRequests = (filters = {}) => {
  const query = new URLSearchParams(filters).toString();
  return request(`/joinRequests${query ? `?${query}` : ""}`);
};

// POST a new join request (Apply)
export const createJoinRequest = (joinRequest) =>
  request("/joinRequests", { method: "POST", body: JSON.stringify(joinRequest) });

// PATCH a join request (Accept / Reject / Withdraw change the status)
export const updateJoinRequest = (id, changes) =>
  request(`/joinRequests/${id}`, { method: "PATCH", body: JSON.stringify(changes) });
