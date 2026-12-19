import express from "express";
import path from "node:path";
import { PUBLIC_DIR } from "./lib/upload.js";
import { requireAuth } from "./middleware/auth.js";
import { errorHandler } from "./middleware/error-handler.js";
import { logger } from "./middleware/logger.js";
import { notFound } from "./middleware/not-found.js";
import { authRouter } from "./routes/auth.js";
import { cardRouter } from "./routes/card.js";
import { collectionRouter } from "./routes/collection.js";
import { manhwaRouter } from "./routes/manhwa.js";
import { meRouter, userCardsRouter } from "./routes/me.js";
import { uploadRouter } from "./routes/upload.js";

export const app = express();

app.use(logger);
app.use(express.json()); // для чтения тела из запроса

// Картинки отдаём без токена: компонент <Image> не умеет слать заголовок Authorization
app.use("/images", express.static(path.join(PUBLIC_DIR, "images")));
app.use("/images", notFound); // нет такого файла → 404, а не 401

app.use("/auth", authRouter); // вход и регистрация — без токена

app.use(requireAuth); // всё, что ниже, — только с токеном

app.use("/manhwa", manhwaRouter);
app.use("/collections", collectionRouter);
app.use("/cards", cardRouter);
app.use("/me", meRouter);
app.use("/userCards", userCardsRouter);
app.use("/upload", uploadRouter);

app.use(notFound);
app.use(errorHandler);
