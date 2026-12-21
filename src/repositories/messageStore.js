import { mkdir, appendFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export async function appendMessage(message, options = {}) {
  const dataDir = typeof options === "string"
    ? options
    : options.dataDir ?? process.env.DATA_DIR ?? "data";
  const now = typeof options === "number"
    ? options
    : typeof options?.now === "function"
      ? options.now()
      : typeof options?.now === "number"
        ? options.now
        : Date.now();
  const record = {
    id: randomUUID(),
    createdAt: new Date(now).toISOString(),
    name: message.name,
    email: message.email,
    message: message.message,
  };

  await mkdir(dataDir, { recursive: true });
  await appendFile(path.join(dataDir, "messages.jsonl"), `${JSON.stringify(record)}\n`, "utf8");
  return record;
}
