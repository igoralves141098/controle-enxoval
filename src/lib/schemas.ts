import { z } from 'zod';
import { isSafeHttpUrl, parseBRLToCents } from '@/lib/utils';

export const loginFormSchema = z.object({
  email: z.string().trim().email('Informe um e-mail válido.'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres.'),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;

export const registerFormSchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(2, 'Informe seu nome com pelo menos 2 caracteres.')
      .max(60, 'O nome pode ter no máximo 60 caracteres.'),
    email: z.string().trim().email('Informe um e-mail válido.'),
    password: z
      .string()
      .min(6, 'A senha deve ter pelo menos 6 caracteres.')
      .max(100, 'A senha pode ter no máximo 100 caracteres.'),
    confirmPassword: z.string().min(6, 'Confirme sua senha.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não conferem.',
    path: ['confirmPassword'],
  });

export type RegisterFormValues = z.infer<typeof registerFormSchema>;

export const createHouseholdSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Informe um nome para o enxoval (ex: Enxoval da Ana & João).')
    .max(60, 'O nome pode ter no máximo 60 caracteres.'),
});

export type CreateHouseholdFormValues = z.infer<typeof createHouseholdSchema>;

export const joinHouseholdSchema = z.object({
  inviteCode: z
    .string()
    .trim()
    .transform((val) => val.toUpperCase())
    .refine((val) => /^[A-Z0-9]{6}$/.test(val), {
      message: 'Informe o código de convite com 6 caracteres (letras e números).',
    }),
});

export type JoinHouseholdFormValues = z.infer<typeof joinHouseholdSchema>;

export const environmentFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Informe um nome com pelo menos 2 caracteres.')
    .max(60, 'O nome pode ter no máximo 60 caracteres.'),
  icon: z.string().trim().optional(),
  color: z.string().trim().optional(),
});

export type EnvironmentFormValues = z.infer<typeof environmentFormSchema>;

export const subcategoryFormSchema = z.object({
  environmentId: z.string().min(1, 'Selecione o ambiente.'),
  name: z
    .string()
    .trim()
    .min(2, 'Informe um nome com pelo menos 2 caracteres.')
    .max(60, 'O nome pode ter no máximo 60 caracteres.'),
  color: z.string().trim().optional(),
});

export type SubcategoryFormValues = z.infer<typeof subcategoryFormSchema>;

export const itemFormSchema = z.object({
  environmentId: z.string().min(1, 'Selecione um ambiente.'),
  subcategoryId: z.string().min(1, 'Selecione uma subclasse.'),
  name: z
    .string()
    .trim()
    .min(2, 'Informe o nome do item (mín. 2 caracteres).')
    .max(100, 'O nome pode ter no máximo 100 caracteres.'),
  priceFormatted: z
    .string()
    .trim()
    .refine((val) => parseBRLToCents(val) >= 0, {
      message: 'Informe um valor válido em reais.',
    }),
  isPurchased: z.boolean(),
  externalImageUrl: z
    .string()
    .trim()
    .refine((val) => isSafeHttpUrl(val), {
      message: 'Informe uma URL de imagem válida iniciando com http:// ou https://.',
    }),
  purchaseUrl: z
    .string()
    .trim()
    .refine((val) => isSafeHttpUrl(val), {
      message: 'Informe uma URL válida iniciando com http:// ou https://.',
    }),
  notes: z
    .string()
    .trim()
    .max(500, 'As observações podem ter no máximo 500 caracteres.'),
});

export type ItemFormValues = z.infer<typeof itemFormSchema>;
