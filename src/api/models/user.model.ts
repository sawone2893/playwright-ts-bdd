import { z } from 'zod';

export const CreateUserRequestSchema = z.object({
  name: z.string().min(1),
  username: z.string().min(1),
  email: z.string().email(),
});

export const UserResponseSchema = z
  .object({
    id: z.number().int().positive(),
    name: z.string(),
    username: z.string(),
    email: z.string(),
  })
  .passthrough();

export const CreateUserResponseSchema = z
  .object({
    id: z.number().int().positive(),
    name: z.string(),
    username: z.string(),
    email: z.string(),
  })
  .passthrough();

export type CreateUserRequest = z.infer<typeof CreateUserRequestSchema>;
export type UserResponse = z.infer<typeof UserResponseSchema>;
