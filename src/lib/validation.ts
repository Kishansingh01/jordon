import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  email: z.string().trim().email(),
  password: z.string().min(8).max(128),
  currencyPreference: z.string().trim().min(3).max(3).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const profileSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  email: z.string().trim().email().optional(),
  currencyPreference: z.string().trim().min(3).max(3).optional(),
  currentPassword: z.string().min(1).optional(),
  newPassword: z.string().min(8).max(128).optional(),
}).refine((data) => {
  if (data.newPassword && !data.currentPassword) {
    return false;
  }

  return true;
}, {
  message: 'Current password is required when changing the password.',
  path: ['currentPassword'],
});
