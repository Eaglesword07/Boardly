import { pool } from "./pool.js";

const BOARD_COLUMNS = `id, title, created_at AS "createdAt"`;

export async function getAllBoards(userId) {
  const { rows } = await pool.query(
    `SELECT b.id, b.title, b.created_at AS "createdAt",
            CASE WHEN b.owner_id = $1 THEN 'owner' ELSE m.role END AS role
     FROM boards b
     LEFT JOIN board_members m ON m.board_id = b.id AND m.user_id = $1
     WHERE b.owner_id = $1 OR m.user_id = $1
     ORDER BY b.id`,
    [userId]
  );
  return rows;
}

export async function getBoardById(id) {
  const { rows } = await pool.query(
    `SELECT ${BOARD_COLUMNS} FROM boards WHERE id = $1`,
    [id]
  );
  return rows[0];
}

export async function createBoard(title, ownerId) {
  const { rows } = await pool.query(
    `INSERT INTO boards (title, owner_id) VALUES ($1, $2)
     RETURNING ${BOARD_COLUMNS}, 'owner' AS role`,
    [title, ownerId]
  );
  return rows[0];
}

export async function updateBoard(id, title) {
  const { rows } = await pool.query(
    `UPDATE boards SET title = $1 WHERE id = $2 RETURNING ${BOARD_COLUMNS}`,
    [title, id]
  );
  return rows[0];
}

export async function deleteBoard(id) {
  const result = await pool.query("DELETE FROM boards WHERE id = $1", [id]);
  return result.rowCount > 0;
}