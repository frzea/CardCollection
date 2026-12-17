import express from "express";
import { requireAuth } from "./middleware/auth.js";
import { errorHandler } from "./middleware/error-handler.js";
import { logger } from "./middleware/logger.js";
import { notFound } from "./middleware/not-found.js";
import { authRouter } from "./routes/auth.js";
import { cardRouter } from "./routes/card.js";
import { collectionRouter } from "./routes/collection.js";
import { manhwaRouter } from "./routes/manhwa.js";
import { meRouter, userCardsRouter } from "./routes/me.js";

export const app = express();

app.use(logger);
app.use(express.json()); // для чтения тела из запроса

app.use("/auth", authRouter); // вход и регистрация — без токена

app.use(requireAuth); // всё, что ниже, — только с токеном

app.use("/manhwa", manhwaRouter);
app.use("/collections", collectionRouter);
app.use("/cards", cardRouter);
app.use("/me", meRouter); // ← новое
app.use("/userCards", userCardsRouter); // ← новое

app.use(notFound);
app.use(errorHandler);
