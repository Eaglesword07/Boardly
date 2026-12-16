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

async function renumber(client, listId, orderedIds) {
  if (orderedIds.length === 0) return;
  await client.query(
    `UPDATE cards
     SET list_id = $1, position = t.pos
     FROM unnest($2::int[]) WITH ORDINALITY AS t(id, pos)
     WHERE cards.id = t.id`,
    [listId, orderedIds]
  );
}

export async function moveCard(cardId, toListId, index, ownerId) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const { rows: found } = await client.query(
      `SELECT c.list_id AS "fromListId", l.board_id AS "boardId"
       FROM cards c
       JOIN lists l ON l.id = c.list_id
       JOIN boards b ON b.id = l.board_id
       WHERE c.id = $1 AND b.owner_id = $2
       FOR UPDATE OF c`,
      [cardId, ownerId]
    );
    if (found.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }
    const { fromListId, boardId } = found[0];

    const { rows: target } = await client.query(
      "SELECT id FROM lists WHERE id = $1 AND board_id = $2",
      [toListId, boardId]
    );
    if (target.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const { rows: destCards } = await client.query(
      "SELECT id FROM cards WHERE list_id = $1 AND id <> $2 ORDER BY position, id",
      [toListId, cardId]
    );
    const destIds = destCards.map((row) => row.id);
    const at = Math.min(index, destIds.length);
    destIds.splice(at, 0, cardId);
    await renumber(client, toListId, destIds);

    if (fromListId !== toListId) {
      const { rows: srcCards } = await client.query(
        "SELECT id FROM cards WHERE list_id = $1 ORDER BY position, id",
        [fromListId]
      );
      await renumber(client, fromListId, srcCards.map((row) => row.id));
    }

    await client.query("COMMIT");
    return { id: cardId, listId: toListId, position: at + 1 };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}