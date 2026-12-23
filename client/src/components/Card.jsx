import { Draggable } from "@hello-pangea/dnd";
import { dueStatus, dueLabel } from "../utils/dates.js";

const PRIORITY_COLOURS = {
  low: "#94a3b8",
  medium: "#f59e0b",
  high: "#ea580c",
  urgent: "#dc2626",
};

function Card({ card, index, actions, canEdit }) {
  return (
    <Draggable draggableId={String(card.id)} index={index} isDragDisabled={!canEdit}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={`card ${snapshot.isDragging ? "dragging" : ""}`}
        >
          <span
            className={`grip ${canEdit ? "" : "off"}`}
            {...provided.dragHandleProps}
            aria-label={`Drag card ${card.title}`}
          >
            &#8942;&#8942;
          </span>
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
          {canEdit && (
            <button
              className="icon-btn"
              aria-label={`Delete card ${card.title}`}
              onClick={() => actions.deleteCard(card.id)}
            >
              &times;
            </button>
          )}
        </div>
      )}
    </Draggable>
  );
}

export default Card;