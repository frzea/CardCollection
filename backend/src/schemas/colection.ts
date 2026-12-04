import { z } from "zod";

const colectionSchema = z.object({
  manhwaId: z.coerce.number().int().positive(),
  title: z.string().trim().min(4, "The name must be longer than 4 characters.").max(30, "No more than 30 characters"),
  descriptions: z.string().trim().max(500, "No more than 500 characters"),
  releaseDate: z.iso.date("Format: YYYY-MM-DD"),
  cards: z.coerce.number().int().min(1, "From 1 to 32").max(32, "From 1 to 32"),
  image: z.string().nullable(),
});
