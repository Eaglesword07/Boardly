import { Droppable } from "@hello-pangea/dnd";
import Card from "./Card.jsx";
import EditableText from "./EditableText.jsx";
import AddForm from "./AddForm.jsx";

function List({ list, actions, canEdit }) {
  return (
    <section className="list">
      <div className="list-header">
        <EditableText
          className="list-title"
          value={list.title}
          readOnly={!canEdit}
          onSave={(title) => actions.renameList(list.id, title)}
        />
        <span className="count">{list.cards.length}</span>
        {canEdit && (
          <button
            className="icon-btn"
            aria-label={`Delete list ${list.title}`}
            onClick={() => actions.deleteList(list.id)}
          >
            &times;
          </button>
        )}
      </div>

      <Droppable droppableId={String(list.id)} isDropDisabled={!canEdit}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`cards ${snapshot.isDraggingOver ? "over" : ""}`}
          >
            {list.cards.length === 0 && !snapshot.isDraggingOver && (
              <p className="empty">No cards yet</p>
            )}
            {list.cards.map((card, index) => (
              <Card key={card.id} card={card} index={index} actions={actions} canEdit={canEdit} />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>

      {canEdit && (
        <AddForm
          placeholder="Add a card"
          buttonLabel="Add"
          onAdd={(title) => actions.addCard(list.id, title)}
        />
      )}
    </section>
  );
}

export default List;