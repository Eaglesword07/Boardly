import { useEffect, useState } from "react";
import { api } from "../api.js";
import Board from "../components/Board.jsx";
import CardModal from "../components/CardModal.jsx";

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

function withUpdatedCard(board, updated) {
  return {
    ...board,
    lists: board.lists.map((list) => ({
      ...list,
      cards: list.cards.map((card) => (card.id === updated.id ? updated : card)),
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
  const [selectedCardId, setSelectedCardId] = useState(null);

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

  const updateCard = (cardId, changes) =>
    run(async () => {
      const card = await api.updateCard(cardId, changes);
      setBoard((current) => withUpdatedCard(current, card));
    });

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

    updateCard,
    openCard: setSelectedCardId,

    deleteCard: (cardId) =>
      run(async () => {
        await api.deleteCard(cardId);
        setBoard((current) => withoutCard(current, cardId));
      }),
  };

  const selectedCard = board?.lists
    .flatMap((list) => list.cards)
    .find((card) => card.id === selectedCardId);

  return (
    <>
      <button className="btn back" onClick={onBack}>
        &larr; All boards
      </button>
      {error && <p className="error page">{error}</p>}
      {!board && !error && <p className="status page">Loading board...</p>}
      {board && <Board board={board} actions={actions} />}
      {selectedCard && (
        <CardModal
          key={selectedCard.id}
          card={selectedCard}
          actions={actions}
          onClose={() => setSelectedCardId(null)}
        />
      )}
    </>
  );
}

export default BoardPage;