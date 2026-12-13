import { z } from "zod";

// /me/cards/:cardId
export const cardIdParamSchema = z.object({
  cardId: z.coerce.number().int().positive(),
});
