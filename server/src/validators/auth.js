import { z } from 'zod';

export const registerSchema = z.object({
    name: z.string().trim().min(2).max(50),
    email: z.string().trim().toLowerCase().pipe(z.email()),
    password: z.string().min(8).refine((p) => Buffer.byteLength(p) <= 72, 'Password is too long' ),//bcrypt's limit
});

export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().pipe(z.email()),
    password: z.string().min(1).max(100),
});