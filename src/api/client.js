// The json-server address. In Part 2, point this at the Express server instead.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5050";

// Sends one request to the server and returns the JSON reply.
// Throws an Error with a readable message if anything goes wrong.
export const request = async (path, options = {}) => {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch {
    // fetch only throws when the server cannot be reached at all
    throw new Error("Cannot reach the server. Is json-server running?");
  }

  // the server replied, but with an error code (e.g. 404 Not Found)
  if (!res.ok) throw new Error(`Request failed (${res.status})`);

  return res.json();
};
