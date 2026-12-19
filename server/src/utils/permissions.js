import { HttpError } from "./httpError.js";

const LEVELS = {
  read: ["owner", "editor", "viewer"],
  write: ["owner", "editor"],
  owner: ["owner"],
};

export function requireRole(role, level, notFoundMessage) {
  if (!role) {
    throw new HttpError(404, notFoundMessage);
  }
  if (!LEVELS[level].includes(role)) {
    throw new HttpError(403, "You don't have permission to do that on this board");
  }
  return role;
}