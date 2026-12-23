import { useState } from "react";

function EditableText({ value, onSave, className = "", readOnly = false }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  function startEditing() {
    setDraft(value);
    setEditing(true);
  }

  function save() {
    const trimmed = draft.trim();
    setEditing(false);
    if (trimmed !== "" && trimmed !== value) {
      onSave(trimmed);
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter") save();
    if (event.key === "Escape") {
      event.stopPropagation();
      setEditing(false)
    };
  }

  if (readOnly) {
    return <span className={`editable static ${className}`}>{value}</span>
  }

  if (editing) {
    return (
      <input
        className="inline-edit"
        aria-label="Edit title"
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => setEditing(false)}
      />
    );
  }

  return (
    <button className={`editable ${className}`} title="Click to rename" onClick={startEditing}>
      {value}
    </button>
  );
}

export default EditableText;