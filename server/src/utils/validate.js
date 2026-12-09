// Helper functions for validating input and parsing IDs
export function isValidTitle(title) {
  return typeof title === "string" && title.trim() !== "";
}

export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export const PRIORITIES = ["low", "medium", "high", "urgent"];

export function isValidDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}