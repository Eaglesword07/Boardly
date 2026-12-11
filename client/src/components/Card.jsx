import { dueStatus, dueLabel } from "../utils/dates.js";

const PRIORITY_COLOURS = {
  low: "#94a3b8",
  medium: "#f59e0b",
  high: "#ea580c",
  urgent: "#dc2626",
};

function Card({ card, actions }) {
  return (
    <div className="card">
      <div className="card-main">
        <button className="card-open" onClick={() => actions.openCard(card.id)}>
          {card.title}
        </button>
        <div className="card-meta">
          <span className="priority">
            <i style={{ background: PRIORITY_COLOURS[card.priority] }} />
            {card.priority}
          </span>
          {card.dueDate && (
            <span className={`pill ${dueStatus(card.dueDate)}`}>
              {dueLabel(card.dueDate)}
            </span>
          )}
        </div>
      </div>
      <button
        className="icon-btn"
        aria-label={`Delete card ${card.title}`}
        onClick={() => actions.deleteCard(card.id)}
      >
        &times;
      </button>
    </div>
  );
}

export default Card;