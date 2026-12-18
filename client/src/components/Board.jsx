import { DragDropContext } from "@hello-pangea/dnd";
import List from "./List.jsx";
import AddForm from "./AddForm.jsx";

function Board({ board, actions }) {
  return (
    <main className="board-page">
      <h1>{board.title}</h1>
      <DragDropContext onDragEnd={actions.moveCard}>
        <div className="lists">
          {board.lists.map((list) => (
            <List key={list.id} list={list} actions={actions} />
          ))}
          <div className="list new-list">
            <AddForm placeholder="Add a list" buttonLabel="Add list" onAdd={actions.addList} />
          </div>
        </div>
      </DragDropContext>
    </main>
  );
}

export default Board;