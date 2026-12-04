import { useState } from "react";

function AddForm({ placeholder, buttonLabel, onAdd }) {
  const [title, setTitle] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = title.trim();
    if (trimmed === "") return;
    onAdd(trimmed);
    setTitle("");
  }

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <input
        aria-label={placeholder}
        placeholder={placeholder}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <button className="btn primary" type="submit">
        {buttonLabel}
      </button>
    </form>
  );
}

export default AddForm;