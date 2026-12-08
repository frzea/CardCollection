import type { TokenUser } from "../lib/token.js";

// Добавляем в Request поле user: его заполняет middleware requireAuth
declare global {
  namespace Express {
    interface Request {
      user?: TokenUser;
    }
  }
}

export { };

