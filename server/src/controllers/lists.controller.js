import * as listsDb from "../db/lists.js";
import * as access from "../db/access.js";
import { isValidTitle, parseId } from "../utils/validate.js";
import { requireRole } from "../utils/permissions.js";

export async function getLists(req, res) {
  const boardId = parseId(req.params.boardId);
  if (boardId === null) {
    return res.status(404).json({ error: "Board not found" });
  }
  requireRole(await access.getBoardRole(boardId, req.userId), "read", "Board not found");

  res.json(await listsDb.getListsByBoard(boardId));
}

export async function createList(req, res) {
  const boardId = parseId(req.params.boardId);
  const { title } = req.body ?? {};
  if (boardId === null) {
    return res.status(404).json({ error: "Board not found" });
  }
  if (!isValidTitle(title)) {
    return res.status(400).json({ error: "A title is required" });
  }
  requireRole(await access.getBoardRole(boardId, req.userId), "write", "Board not found");

  const list = await listsDb.createList(boardId, title.trim());
  res.status(201).json(list);
}

export async function updateList(req, res) {
  const id = parseId(req.params.id);
  const { title } = req.body ?? {};
  if (id === null) {
    return res.status(404).json({ error: "List not found" });
  }
  if (!isValidTitle(title)) {
    return res.status(400).json({ error: "A title is required" });
  }
  requireRole(await access.getListRole(id, req.userId), "write", "List not found");

  const list = await listsDb.updateList(id, title.trim());
  res.json(list);
}

export async function deleteList(req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(404).json({ error: "List not found" });
  }
  requireRole(await access.getListRole(id, req.userId), "write", "List not found");

  await listsDb.deleteList(id);
  res.status(204).send();
}