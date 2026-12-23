import { useEffect, useState } from "react";
import EditableText from "./EditableText.jsx";

const PRIORITIES = ["low", "medium", "high", "urgent"];

function CardModal({ card, actions, canEdit, onClose }) {
  const [description, setDescription] = useState(card.description);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Card details"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <EditableText
            className="modal-title"
            value={card.title}
            readOnly={!canEdit}
            onSave={(title) => actions.updateCard(card.id, { title })}
          />
          <button className="icon-btn" aria-label="Close" onClick={onClose}>
            &times;
          </button>
        </div>

        <div className="modal-row">
          <div className="field">
            <label htmlFor="priority">Priority</label>
            <select
              id="priority"
              value={card.priority}
              disabled={!canEdit}
              onChange={(e) => actions.updateCard(card.id, { priority: e.target.value })}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="due">Due date</label>
            <div className="date-row">
              <input
                id="due"
                type="date"
                value={card.dueDate ?? ""}
                disabled={!canEdit}
                onChange={(e) =>
                  actions.updateCard(card.id, { dueDate: e.target.value || null })
                }
              />
              {canEdit && card.dueDate && (
                <button
                  className="btn"
                  onClick={() => actions.updateCard(card.id, { dueDate: null })}
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            rows={5}
            value={description}
            readOnly={!canEdit}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add more detail..."
          />
          {canEdit && (
            <button
              className="btn primary save-btn"
              disabled={description === card.description}
              onClick={() => actions.updateCard(card.id, { description })}
            >
              Save description
            </button>
          )}
        </div>

          {canEdit && (
            <button className="btn danger" onClick={() => actions.deleteCard(card.id)}>
              Delete card
            </button>
          )}
      </div>
    </div>
  );
}

export default CardModal;