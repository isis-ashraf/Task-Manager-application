import { z } from 'zod';

export const signupSchema = z.object({
  email: z.string().email('Enter a valid email'),
  fullName: z.string().trim().min(1, 'Full name is required'),
  password: z
    .string()
    .min(8, 'At least 8 characters')
    .regex(/[A-Za-z]/, 'Include at least one letter')
    .regex(/\d/, 'Include at least one number')
    .regex(/[^A-Za-z0-9]/, 'Include at least one special character'),
});

export type SignupInput = z.infer<typeof signupSchema>;

export const signinSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export type SigninInput = z.infer<typeof signinSchema>;

export const taskSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(255, 'Title is too long'),
  description: z.string().max(2000, 'Description is too long').optional(),
});

export type TaskInput = z.infer<typeof taskSchema>;