import { z } from "zod";

export const createCardSchema = z.object({
  collectionId: z.coerce.number().int().positive(),
  image: z.string().trim().min(1, "Image is required"),
});

export const listQuerySchema = z.object({
  collectionId: z.coerce.number().int().positive().optional(),
});

export type CreateCardInput = z.infer<typeof createCardSchema>;
