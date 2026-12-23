import { useEffect, useState } from "react";
import { api } from "../api.js";
import Board from "../components/Board.jsx";
import CardModal from "../components/CardModal.jsx";
import ShareDialog from "../components/ShareDialog.jsx";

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

function withMovedCard(board, cardId, toListId, toIndex) {
  const card = board.lists.flatMap((list) => list.cards).find((c) => c.id === cardId);
  if (!card) return board;

  return {
    ...board,
    lists: board.lists.map((list) => {
      const cards = list.cards.filter((c) => c.id !== cardId);
      if (list.id === toListId) {
        cards.splice(toIndex, 0, { ...card, listId: toListId });
      }
      return { ...list, cards: cards.map((c, i) => ({ ...c, position: i + 1 })) };
    }),
  };
}

function BoardPage({ id, onBack }) {
  const [board, setBoard] = useState(null);
  const [error, setError] = useState("");
  const [selectedCardId, setSelectedCardId] = useState(null);
  const [shareOpen, setShareOpen] = useState(false);
  
  const canEdit = Boolean(board) && board.role !== "viewer";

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

    async function moveCard(result) {
    const { draggableId, source, destination } = result;

    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const cardId = Number(draggableId);
    const toListId = Number(destination.droppableId);
    const before = board;

    setError("");
    setBoard((current) => withMovedCard(current, cardId, toListId, destination.index));

    try {
      await api.moveCard(cardId, toListId, destination.index);
    } catch (err) {
      setBoard(before);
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

    updateCard,
    moveCard,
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
      <div className="board-bar">
        <button className="btn" onClick={onBack}>
          &larr; All boards
        </button>
        {board && (
          <button className="btn" onClick={() => setShareOpen(true)}>
            {board.role === "owner" ? "Share" : "Members"}
          </button>
        )}
      </div>
      {error && <p className="error page">{error}</p>}
      {!board && !error && <p className="status page">Loading board...</p>}
      {board && <Board board={board} actions={actions} canEdit={canEdit} />}
      {selectedCard && (
        <CardModal
          key={selectedCard.id}
          card={selectedCard}
          actions={actions}
          canEdit={canEdit}
          onClose={() => setSelectedCardId(null)}
        />
      )}
      {shareOpen && board && (
        <ShareDialog
          boardId={id}
          role={board.role}
          onClose={() => setShareOpen(false)}
          onLeft={onBack}
        />
      )}
    </>
  );
}

export default BoardPage;