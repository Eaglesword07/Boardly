import { pool } from "./pool.js";

export async function listMembers(boardId, userId) {
  const { rows } = await pool.query(
    `SELECT * FROM (
       SELECT u.id AS "userId", u.name, u.email, 'owner' AS role, (u.id = $2) AS "isYou"
       FROM boards b
       JOIN users u ON u.id = b.owner_id
       WHERE b.id = $1
       UNION ALL
       SELECT u.id, u.name, u.email, m.role, (u.id = $2)
       FROM board_members m
       JOIN users u ON u.id = m.user_id
       WHERE m.board_id = $1
     ) AS people
     ORDER BY (role = 'owner') DESC, name`,
    [boardId, userId]
  );
  return rows;
}

export async function addMember(boardId, userId, role) {
  await pool.query(
    "INSERT INTO board_members (board_id, user_id, role) VALUES ($1, $2, $3)",
    [boardId, userId, role]
  );
}

export async function removeMember(boardId, userId) {
  const result = await pool.query(
    "DELETE FROM board_members WHERE board_id = $1 AND user_id = $2",
    [boardId, userId]
  );
  return result.rowCount > 0;
}