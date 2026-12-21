export function readingTime(text) {
  const words = String(text ?? "").trim().match(/\S+/g)?.length ?? 0;
  return Math.max(1, Math.ceil(words / 200));
}
