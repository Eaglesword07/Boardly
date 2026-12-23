import { DragDropContext } from "@hello-pangea/dnd";
import List from "./List.jsx";
import AddForm from "./AddForm.jsx";

function Board({ board, actions, canEdit }) {
  return (
    <main className="board-page">
      <h1>
        {board.title}
        {board.role !== "owner" && <span className="role-pill">{board.role}</span>}
      </h1>
      <DragDropContext onDragEnd={actions.moveCard}>
        <div className="lists">
          {board.lists.map((list) => (
            <List key={list.id} list={list} actions={actions} canEdit={canEdit} />
          ))}
          {canEdit && (
            <div className="list new-list">
              <AddForm placeholder="Add a list" buttonLabel="Add list" onAdd={actions.addList} />
            </div>
          )}
        </div>
      </DragDropContext>
    </main>
  );
}

export default Board;