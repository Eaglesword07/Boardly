import EditableText from "./EditableText.jsx";

function Card({ card, actions }) {
  return (
    <div className="card">
      <EditableText
        className="card-title"
        value={card.title}
        onSave={(title) => actions.renameCard(card.id, title)}
      />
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