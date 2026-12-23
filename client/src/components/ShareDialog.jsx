import { useEffect, useState } from "react";
import { api } from "../api.js";

function ShareDialog({ boardId, role, onClose, onLeft }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [newRole, setNewRole] = useState("editor");
  const isOwner = role === "owner";

  useEffect(() => {
    async function load() {
      try {
        setMembers(await api.getMembers(boardId));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [boardId]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  async function handleAdd(event) {
    event.preventDefault();
    setError("");
    try {
      const member = await api.addMember(boardId, email.trim(), newRole);
      setMembers((current) => [...current, { ...member, isYou: false }]);
      setEmail("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRemove(member) {
    setError("");
    try {
      await api.removeMember(boardId, member.userId);
      if (member.isYou) {
        onLeft();
        return;
      }
      setMembers((current) => current.filter((m) => m.userId !== member.userId));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Board members"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h2 className="modal-heading">Board members</h2>
          <button className="icon-btn" aria-label="Close" onClick={onClose}>
            &times;
          </button>
        </div>

        {isOwner && (
          <form className="inline-form" onSubmit={handleAdd}>
            <input
              type="email"
              aria-label="Email of the person to add"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <select aria-label="Role" value={newRole} onChange={(e) => setNewRole(e.target.value)}>
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
            </select>
            <button className="btn primary" type="submit">
              Add
            </button>
          </form>
        )}

        {error && <p className="error">{error}</p>}
        {loading && <p className="status">Loading members...</p>}

        <ul className="member-list">
          {members.map((member) => {
            const canRemove = member.role !== "owner" && (isOwner || member.isYou);
            return (
              <li key={member.userId} className="member-row">
                <div className="member-info">
                  <strong>
                    {member.name}
                    {member.isYou && " (you)"}
                  </strong>
                  <span className="status">{member.email}</span>
                </div>
                <span className="role-pill">{member.role}</span>
                {canRemove && (
                  <button className="btn" onClick={() => handleRemove(member)}>
                    {member.isYou ? "Leave" : "Remove"}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default ShareDialog;