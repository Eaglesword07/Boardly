import { useEffect, useState } from "react";
import { api } from "../api.js";
import Board from "../components/Board.jsx";

function withNewList(board, list) {
  return { ...board, lists: [...board.lists, { ...list, cards: [] }] };
}

function withRenamedList(board, listId, title) {
  return {
    ...board,
    lists: board.lists.map((list) =>
      list.id === listId ? { ...list, title } : list
    ),
  };
}

function withoutList(board, listId) {
  return { ...board, lists: board.lists.filter((list) => list.id !== listId) };
}

function withNewCard(board, card) {
  return {
    ...board,
    lists: board.lists.map((list) =>
      list.id === card.listId ? { ...list, cards: [...list.cards, card] } : list
    ),
  };
}

function withRenamedCard(board, cardId, title) {
  return {
    ...board,
    lists: board.lists.map((list) => ({
      ...list,
      cards: list.cards.map((card) =>
        card.id === cardId ? { ...card, title } : card
      ),
    })),
  };
}

function withoutCard(board, cardId) {
  return {
    ...board,
    lists: board.lists.map((list) => ({
      ...list,
      cards: list.cards.filter((card) => card.id !== cardId),
    })),
  };
}

function BoardPage({ id, onBack }) {
  const [board, setBoard] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setBoard(await api.getBoard(id));
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, [id]);

  async function run(task) {
    setError("");
    try {
      await task();
    } catch (err) {
      setError(err.message);
    }
  }

  const actions = {
    addList: (title) =>
      run(async () => {
        const list = await api.createList(id, title);
        setBoard((current) => withNewList(current, list));
      }),

    renameList: (listId, title) =>
      run(async () => {
        const list = await api.updateList(listId, title);
        setBoard((current) => withRenamedList(current, listId, list.title));
      }),

    deleteList: (listId) =>
      run(async () => {
        if (!window.confirm("Delete this list and all its cards?")) return;
        await api.deleteList(listId);
        setBoard((current) => withoutList(current, listId));
      }),

    addCard: (listId, title) =>
      run(async () => {
        const card = await api.createCard(listId, title);
        setBoard((current) => withNewCard(current, card));
      }),

    renameCard: (cardId, title) =>
      run(async () => {
        const card = await api.updateCard(cardId, { title });
        setBoard((current) => withRenamedCard(current, cardId, card.title));
      }),

    deleteCard: (cardId) =>
      run(async () => {
        await api.deleteCard(cardId);
        setBoard((current) => withoutCard(current, cardId));
      }),
  };

  return (
    <>
      <button className="btn back" onClick={onBack}>
        &larr; All boards
      </button>
      {error && <p className="error page">{error}</p>}
      {!board && !error && <p className="status page">Loading board...</p>}
      {board && <Board board={board} actions={actions} />}
    </>
  );
}

export default BoardPage;