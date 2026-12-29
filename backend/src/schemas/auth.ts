import { z } from "zod";

const deviceSchema = z.string().trim().max(100).optional();

export const registerSchema = z.object({
  login: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,20}$/, "Login: 3–20 characters, Latin, numbers, _"),
  name: z.string().trim().min(1, "Enter name").max(50, "Max 50 characters"),
  password: z.string().min(6, "Min 6 characters").max(72, "Max 72 characters"),
  device: deviceSchema,
});

export const loginSchema = z.object({
  login: z.string().trim().toLowerCase().min(1, "Login is required"),
  password: z.string().min(1, "Password is required"),
  device: deviceSchema,
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
