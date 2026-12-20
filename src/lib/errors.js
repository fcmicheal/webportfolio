export class ContentError extends Error {
  constructor(code, message, file = "unknown") {
    if (!["PARSE", "VALIDATION", "DUPLICATE_SLUG", "NOT_FOUND", "RESUME_MISSING"].includes(code)) {
      throw new TypeError("Unknown ContentError code");
    }
    if (typeof message !== "string" || typeof file !== "string") {
      throw new TypeError("ContentError requires string message and file values");
    }

    super(message);
    this.name = "ContentError";
    this.code = code;
    this.file = file;
  }
}
