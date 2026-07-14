import { z } from 'zod';

// Zod schemas for validation
export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  fingerprint: z.string().min(1, 'Fingerprint requerido'),
});

export const userSchema = z.object({
  name: z.string().min(2, 'El nombre es muy corto'),
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres').optional(),
  role: z.string().min(1, 'El rol es obligatorio'),
  active: z.boolean().default(true),
});

export const roleSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  description: z.string().optional(),
  permissions: z.array(z.number()).optional(),
});
