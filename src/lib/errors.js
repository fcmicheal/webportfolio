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

export class DomainError extends Error {
  constructor(code, message, fields = undefined) {
    if (typeof code !== "string" || typeof message !== "string") {
      throw new TypeError("DomainError requires string code and message values");
    }
    super(message);
    this.name = "DomainError";
    this.code = code;
    if (fields !== undefined) {
      this.fields = fields;
    }
  }
}
