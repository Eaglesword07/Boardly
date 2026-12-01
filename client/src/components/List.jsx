import Card from "./Card.jsx";

function List({ title, cards }) {
  return (
    <section className="list">
      <h2 className="list-title">
        {title} <span className="count">{cards.length}</span>
      </h2>
      {cards.length === 0 && <p className="empty">No cards yet</p>}
      {cards.map((card) => (
        <Card key={card.id} title={card.title} />
      ))}
    </section>
  );
}

export default List;