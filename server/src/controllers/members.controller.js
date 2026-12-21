import * as access from "../db/access.js";
import * as membersDb from "../db/members.js";
import * as usersDb from "../db/users.js";
import { HttpError } from "../utils/httpError.js";
import { requireRole } from "../utils/permissions.js";
import { parseId } from "../utils/validate.js";

const ASSIGNABLE_ROLES = ["editor", "viewer"];

export async function getMembers(req, res) {
  const boardId = parseId(req.params.boardId);
  if (boardId === null) {
    return res.status(404).json({ error: "Board not found" });
  }
  requireRole(await access.getBoardRole(boardId, req.userId), "read", "Board not found");

  res.json(await membersDb.listMembers(boardId, req.userId));
}

export async function addMember(req, res) {
  const boardId = parseId(req.params.boardId);
  const { email, role } = req.body ?? {};

  if (boardId === null) {
    return res.status(404).json({ error: "Board not found" });
  }
  requireRole(await access.getBoardRole(boardId, req.userId), "owner", "Board not found");

  if (typeof email !== "string" || email.trim() === "") {
    return res.status(400).json({ error: "An email is required" });
  }
  if (!ASSIGNABLE_ROLES.includes(role)) {
    return res.status(400).json({ error: `Role must be one of: ${ASSIGNABLE_ROLES.join(", ")}` });
  }

  const user = await usersDb.findPublicByEmail(email.trim().toLowerCase());
  if (!user) {
    return res.status(404).json({ error: "No user with that email" });
  }

  const existing = await access.getBoardRole(boardId, user.id);
  if (existing) {
    return res.status(409).json({ error: `${user.name} already has access to this board` });
  }

  await membersDb.addMember(boardId, user.id, role);
  res.status(201).json({ userId: user.id, name: user.name, email: user.email, role });
}

export async function removeMember(req, res) {
  const boardId = parseId(req.params.boardId);
  const userId = parseId(req.params.userId);
  if (boardId === null || userId === null) {
    return res.status(404).json({ error: "Board not found" });
  }

  const role = requireRole(
    await access.getBoardRole(boardId, req.userId),
    "read",
    "Board not found"
  );

  const isSelf = userId === req.userId;
  if (!isSelf && role !== "owner") {
    throw new HttpError(403, "Only the owner can remove other members");
  }
  if (isSelf && role === "owner") {
    return res.status(400).json({ error: "The owner can't leave their own board" });
  }

  const removed = await membersDb.removeMember(boardId, userId);
  if (!removed) {
    return res.status(404).json({ error: "Member not found" });
  }
  res.status(204).send();
}