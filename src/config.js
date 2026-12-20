function readPort(value) {
  if (value === undefined || value === "") {
    return 3000;
  }
  const port = Number(value);
  return Number.isInteger(port) && port >= 0 && port <= 65535 ? port : 3000;
}

export const PORT = readPort(process.env.PORT);
export const config = Object.freeze({ port: PORT });
