import { pool } from "./pool.js";

const LIST_COLUMNS = `id, board_id AS "boardId", title, position`;

export async function getListsByBoard(boardId) {
  const { rows } = await pool.query(
    `SELECT ${LIST_COLUMNS} FROM lists WHERE board_id = $1 ORDER BY position`,
    [boardId]
  );
  return rows;
}

export async function createList(boardId, title) {
  const { rows } = await pool.query(
    `INSERT INTO lists (board_id, title, position)
     VALUES (
       $1,
       $2,
       COALESCE((SELECT MAX(position) FROM lists WHERE board_id = $1), 0) + 1
     )
     RETURNING ${LIST_COLUMNS}`,
    [boardId, title]
  );
  return rows[0];
}

export async function updateList(id, title) {
  const { rows } = await pool.query(
    `UPDATE lists SET title = $1 WHERE id = $2 RETURNING ${LIST_COLUMNS}`,
    [title, id]
  );
  return rows[0];
}

export async function deleteList(id) {
  const result = await pool.query("DELETE FROM lists WHERE id = $1", [id]);
  return result.rowCount > 0;
}