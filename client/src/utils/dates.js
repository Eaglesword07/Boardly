function todayText() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
}

export function dueStatus(dueDate) {
    if (!dueDate) return null;
    const today = todayText();
    if (dueDate < today) return "overdue";
    if (dueDate === today) return "today";
    return "upcoming";
}

export function formatDate(dueDate) {
    const [year, month, day] = dueDate.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
    });
}

export function dueLabel(dueDate) {
    const status = dueStatus(dueDate);
    if (status === "today") return "Due today";
    if (status === "overdue") return `Overdue · ${formatDate(dueDate)}`;
    return formatDate(dueDate);
}