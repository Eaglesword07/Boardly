import { useState } from "react";
import LoginPage from "./pages/LoginPage.jsx";
import BoardsPage from "./pages/BoardsPage.jsx";
import BoardPage from "./pages/BoardPage.jsx";

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [boardId, setBoardId] = useState(null);

  function handleLogin(newToken) {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  }

  function handleLogout() {
    localStorage.removeItem("token");
    setToken(null);
    setBoardId(null);
  }

  if (!token) {
    return <LoginPage onLogin={handleLogin} />;
  }
  if (boardId === null) {
    return <BoardsPage onOpen={setBoardId} onLogout={handleLogout} />;
  }
  return <BoardPage id={boardId} onBack={() => setBoardId(null)} />;
}

export default App;