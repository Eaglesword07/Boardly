import { pool } from "./pool.js";

const ROLE = `CASE WHEN b.owner_id = $2 THEN 'owner' ELSE m.role END`;
const MEMBER_JOIN = `LEFT JOIN board_members m ON m.board_id = b.id AND m.user_id = $2`;

async function findRole(sql, id, userId) {
  const { rows } = await pool.query(sql, [id, userId]);
  return rows[0]?.role ?? null;
}

export function getBoardRole(boardId, userId) {
  return findRole(
    `SELECT ${ROLE} AS role
     FROM boards b
     ${MEMBER_JOIN}
     WHERE b.id = $1`,
    boardId,
    userId
  );
}

export function getListRole(listId, userId) {
  return findRole(
    `SELECT ${ROLE} AS role
     FROM lists l
     JOIN boards b ON b.id = l.board_id
     ${MEMBER_JOIN}
     WHERE l.id = $1`,
    listId,
    userId
  );
}

export function getCardRole(cardId, userId) {
  return findRole(
    `SELECT ${ROLE} AS role
     FROM cards c
     JOIN lists l ON l.id = c.list_id
     JOIN boards b ON b.id = l.board_id
     ${MEMBER_JOIN}
     WHERE c.id = $1`,
    cardId,
    userId
  );
}