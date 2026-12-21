export class Router {
  constructor(routes = []) {
    this.routes = new Map();
    if (Array.isArray(routes)) {
      for (const route of routes) {
        if (route && typeof route === "object") {
          this.route(route.method, route.path, route.handler);
        }
      }
    }
  }

  route(method, path, handler) {
    if (typeof method === "object" && method !== null) {
      handler = method.handler;
      path = method.path;
      method = method.method;
    }
    if (typeof method !== "string" || typeof path !== "string" || typeof handler !== "function") {
      throw new TypeError("A route needs a method, path and handler");
    }
    this.routes.set(`${method.toUpperCase()} ${path}`, handler);
    return this;
  }

  add(method, path, handler) {
    return this.route(method, path, handler);
  }

  addRoute(method, path, handler) {
    return this.route(method, path, handler);
  }

  get(path, handler) {
    return this.route("GET", path, handler);
  }

  post(path, handler) {
    return this.route("POST", path, handler);
  }

  match(method, path) {
    if (typeof method !== "string" || typeof path !== "string") return null;
    return this.routes.get(`${method.toUpperCase()} ${path}`) ?? null;
  }

  async handle(method, path, request, response) {
    const handler = this.match(method, path);
    if (!handler) return false;
    await handler(request, response);
    return true;
  }
}

export function createRouter(routes = []) {
  return new Router(routes);
}
