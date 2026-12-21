import * as cardsDb from "../db/cards.js";
import * as access from "../db/access.js";
import { isValidTitle, isValidDate, parseId, PRIORITIES } from "../utils/validate.js";
import { requireRole } from "../utils/permissions.js";

export async function createCard(req, res) {
  const listId = parseId(req.params.listId);
  const { title, description = "" } = req.body ?? {};

  if (listId === null) {
    return res.status(404).json({ error: "List not found" });
  }
  if (!isValidTitle(title)) {
    return res.status(400).json({ error: "A title is required" });
  }
  if (typeof description !== "string") {
    return res.status(400).json({ error: "Description must be text" });
  }
  requireRole(await access.getListRole(listId, req.userId), "write", "List not found");

  const card = await cardsDb.createCard(listId, title.trim(), description);
  res.status(201).json(card);
}

export async function updateCard(req, res) {
  const id = parseId(req.params.id);
  const { title, description, dueDate, priority } = req.body ?? {};

  if (id === null) {
    return res.status(404).json({ error: "Card not found" });
  }

  const changes = { title: title?.trim(), description, dueDate, priority };

  if (Object.values(changes).every((value) => value === undefined)) {
    return res.status(400).json({ error: "Nothing to update" });
  }
  if (title !== undefined && !isValidTitle(title)) {
    return res.status(400).json({ error: "Title cannot be empty" });
  }
  if (description !== undefined && typeof description !== "string") {
    return res.status(400).json({ error: "Description must be text" });
  }
  if (dueDate !== undefined && dueDate !== null && !isValidDate(dueDate)) {
    return res.status(400).json({ error: "Due date must be YYYY-MM-DD, or null to clear it" });
  }
  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: `Priority must be one of: ${PRIORITIES.join(", ")}` });
  }
  requireRole(await access.getCardRole(id, req.userId), "write", "Card not found");

  const card = await cardsDb.updateCard(id, changes);
  res.json(card);
}

export async function deleteCard(req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(404).json({ error: "Card not found" });
  }
  requireRole(await access.getCardRole(id, req.userId), "write", "Card not found");

  await cardsDb.deleteCard(id);
  res.status(204).send();
}

export async function moveCard(req, res) {
  const id = parseId(req.params.id);
  const { listId, index } = req.body ?? {};
  const toListId = parseId(listId);

  if (id === null) {
    return res.status(404).json({ error: "Card not found" });
  }
  if (toListId === null || !Number.isInteger(index) || index < 0) {
    return res
      .status(400)
      .json({ error: "listId and a whole-number index of 0 or more are required" });
  }
  requireRole(await access.getCardRole(id, req.userId), "write", "Card not found");

  const result = await cardsDb.moveCard(id, toListId, index);
  if (!result) {
    return res.status(404).json({ error: "Card or list not found" });
  }
  res.json(result);
}