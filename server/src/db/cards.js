import { pool } from "./pool.js";

const CARD_COLUMNS = `id, list_id AS "listId", title, description, position,
  to_char(due_date, 'YYYY-MM-DD') AS "dueDate", priority`;

const OWNED_LISTS = `
  SELECT l.id FROM lists l
  JOIN boards b ON b.id = l.board_id
  WHERE b.owner_id =`;

const UPDATABLE = {
  title: "title",
  description: "description",
  dueDate: "due_date",
  priority: "priority",
};

  export async function getCardsByBoard(boardId) {
  const { rows } = await pool.query(
    `SELECT c.id, c.list_id AS "listId", c.title, c.description, c.position,
            to_char(c.due_date, 'YYYY-MM-DD') AS "dueDate", c.priority
     FROM cards c
     JOIN lists l ON l.id = c.list_id
     WHERE l.board_id = $1
     ORDER BY c.position`,
    [boardId]
  );
  return rows;
}

export async function createCard(listId, title, description) {
  const { rows } = await pool.query(
    `INSERT INTO cards (list_id, title, description, position)
     VALUES (
       $1, $2, $3,
       COALESCE((SELECT MAX(position) FROM cards WHERE list_id = $1), 0) + 1
     )
     RETURNING ${CARD_COLUMNS}`,
    [listId, title, description]
  );
  return rows[0];
}

export async function updateCard(id, changes, ownerId) {
  const sets = [];
  const values = [];

  for (const [key, column] of Object.entries(UPDATABLE)) {
    if (changes[key] !== undefined) {
      values.push(changes[key]);
      sets.push(`${column} = $${values.length}`);
    }
  }

  values.push(id, ownerId);
  const idParam = values.length - 1;
  const ownerParam = values.length;

  const { rows } = await pool.query(
    `UPDATE cards
     SET ${sets.join(", ")}
     WHERE id = $${idParam}
       AND list_id IN (${OWNED_LISTS} $${ownerParam})
     RETURNING ${CARD_COLUMNS}`,
    values
  );
  return rows[0];
}

export async function deleteCard(id, ownerId) {
  const result = await pool.query(
    `DELETE FROM cards
     WHERE id = $1
       AND list_id IN (${OWNED_LISTS} $2)`,
    [id, ownerId]
  );
  return result.rowCount > 0;
}