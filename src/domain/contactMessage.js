import { DomainError } from "../lib/errors.js";

function trimString(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function validateContactMessage(input) {
  const source = input && typeof input === "object" ? input : {};
  const name = trimString(source.name);
  const email = trimString(source.email);
  const message = trimString(source.message);
  const fields = {};

  if (name.length < 1) {
    fields.name = "Name is required.";
  } else if (name.length > 80) {
    fields.name = "Name must be 80 characters or fewer.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fields.email = "Enter a valid email address.";
  }

  if (message.length < 10) {
    fields.message = "Message must be at least 10 characters.";
  } else if (message.length > 2000) {
    fields.message = "Message must be 2000 characters or fewer.";
  }

  if (Object.keys(fields).length > 0) {
    throw new DomainError("VALIDATION", "Please correct the highlighted fields.", fields);
  }

  return { name, email, message };
}
