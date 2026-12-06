import { z } from "zod";

const collectionSchema = z.object({
  manhwaId: z.coerce.number().int().positive(),
  title: z.string().trim().min(4, "The name must be longer than 4 characters.").max(30, "No more than 30 characters"),
  description: z.string().trim().max(500, "No more than 500 characters"),
  releaseDate: z.iso.date("Format: YYYY-MM-DD"),
  cards: z.coerce.number().int().min(1, "From 1 to 32").max(32, "From 1 to 32"),
  image: z.string().nullable(),
});

const createCollectionSchema = collectionSchema.extend({
  description: collectionSchema.shape.description.default(""),
  image: collectionSchema.shape.image.default(null),
});

const listQuerySchema = z.object({
  manhwaId: z.coerce.number().int().positive().optional(),
});

// Изменение: все поля необязательные, перенести коллекцию в другую манхву нельзя
export const updateCollectionSchema = collectionSchema.omit({ manhwaId: true }).partial();

export type CreateCollectionInput = z.infer<typeof createCollectionSchema>;
export type UpdateCollectionInput = z.infer<typeof updateCollectionSchema>;

export { createCollectionSchema, listQuerySchema };

