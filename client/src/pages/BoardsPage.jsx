import { useEffect, useState } from "react";
import { api } from "../api.js";

function BoardsPage({ onOpen, onLogout }) {
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setBoards(await api.getBoards());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleCreate(event) {
    event.preventDefault();
    if (title.trim() === "") return;
    try {
      const board = await api.createBoard(title);
      setBoards([...boards, board]);
      setTitle("");
    } catch (err) {
      setError(err.message);
    }
  }

  const owned = boards.filter((board) => board.role === "owner");
  const shared = boards.filter((board) => board.role !== "owner");

  return (
    <>
      <header className="top-bar">
        <h1>Your boards</h1>
        <button className="btn" onClick={onLogout}>Log out</button>
      </header>

      <main className="page">
        <form className="inline-form" onSubmit={handleCreate}>
          <input
            aria-label="New board title"
            placeholder="New board title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button className="btn primary" type="submit">Create board</button>
        </form>

        {error && <p className="error">{error}</p>}
        {loading && <p className="status">Loading boards...</p>}
        {!loading && boards.length === 0 && (
          <p className="empty">No boards yet. Create your first one above.</p>
        )}

                {owned.map((board) => (
          <button key={board.id} className="board-tile" onClick={() => onOpen(board.id)}>
            {board.title}
          </button>
        ))}

        {shared.length > 0 && (
          <>
            <h2 className="section-title">Shared with you</h2>
            {shared.map((board) => (
              <button key={board.id} className="board-tile" onClick={() => onOpen(board.id)}>
                {board.title}
                <span className="role-pill">{board.role}</span>
              </button>
            ))}
          </>
        )}
      </main>
    </>
  );
}

export default BoardsPage;