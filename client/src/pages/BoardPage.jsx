import { useEffect, useState } from "react";
import { api } from "../api.js";
import Board from "../components/Board.jsx";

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

  return (
    <>
      <button className="btn back" onClick={onBack}>
        &larr; All boards
      </button>
      {error && <p className="error page">{error}</p>}
      {!board && !error && <p className="status page">Loading board...</p>}
      {board && <Board board={board} />}
    </>
  );
}

export default BoardPage;