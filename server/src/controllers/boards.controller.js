import * as db from "../db/boards.js";
import * as listsDb from "../db/lists.js";
import * as cardsDb from "../db/cards.js";
import * as access from "../db/access.js";
import { isValidTitle, parseId } from "../utils/validate.js";
import { requireRole } from "../utils/permissions.js";

export async function listBoards(req, res) {
  const boards = await db.getAllBoards(req.userId);
  res.json(boards);
}

export async function getBoard(req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(404).json({ error: "Board not found" });
  }

  const role = await access.getBoardRole(id, req.userId);
  requireRole(role, "read", "Board not found");

  const board = await db.getBoardById(id);
  const [lists, cards] = await Promise.all([
    listsDb.getListsByBoard(id),
    cardsDb.getCardsByBoard(id),
  ]);

  const listsWithCards = lists.map((list) => ({
    ...list,
    cards: cards.filter((card) => card.listId === list.id),
  }));

  res.json({ ...board, role, lists: listsWithCards });
}

export async function createBoard(req, res) {
  const { title } = req.body ?? {};
  if (!isValidTitle(title)) {
    return res.status(400).json({ error: "A title is required" });
  }
  const board = await db.createBoard(title.trim(), req.userId);
  res.status(201).json(board);
}

export async function updateBoard(req, res) {
  const id = parseId(req.params.id);
  const { title } = req.body ?? {};
  if (id === null) {
    return res.status(404).json({ error: "Board not found" });
  }
  if (!isValidTitle(title)) {
    return res.status(400).json({ error: "A title is required" });
  }
  requireRole(await access.getBoardRole(id, req.userId), "owner", "Board not found");

  const board = await db.updateBoard(id, title.trim());
  res.json(board);
}

export async function deleteBoard(req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(404).json({ error: "Board not found" });
  }
  requireRole(await access.getBoardRole(id, req.userId), "owner", "Board not found");

  await db.deleteBoard(id);
  res.status(204).send();
}