import { z } from 'zod'

export const panSchema = z.string()
  .min(10).max(10)
  .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format (e.g. ABCDE1234F)')

export const aadhaarSchema = z.string()
  .min(12).max(12)
  .regex(/^\d{12}$/, 'Aadhaar must be 12 digits')

export const ifscSchema = z.string()
  .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid IFSC format (e.g. SBIN0001234)')

export const mobileSchema = z.string()
  .regex(/^[6-9]\d{9}$/, 'Invalid Indian mobile number')

export const pinSchema = z.string()
  .regex(/^\d{6}$/, 'PIN code must be 6 digits')

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const registerStudentSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  date_of_birth: z.string().min(1, 'Date of birth is required'),
  phone: mobileSchema,
  batch_code: z.string().min(6, 'Enter valid batch code'),
})

export const registerMentorSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  organization: z.string().min(2, 'Organization name required'),
  phone: mobileSchema,
})

export const personalInfoSchema = z.object({
  full_name: z.string().min(2),
  pan: panSchema,
  date_of_birth: z.string().min(1),
  gender: z.enum(['male', 'female', 'other']),
  aadhaar: aadhaarSchema,
  mobile: mobileSchema,
  email: z.string().email(),
  address_flat: z.string().min(1),
  address_street: z.string().min(1),
  address_city: z.string().min(1),
  address_state: z.string().min(1),
  address_pin: pinSchema,
  address_country: z.string().default('India'),
  residential_status: z.enum(['resident', 'nri', 'rnor']),
  filing_section: z.string().min(1),
})

export const bankDetailsSchema = z.object({
  account_number: z.string().min(9).max(18),
  ifsc: ifscSchema,
  bank_name: z.string().min(2),
  account_type: z.enum(['savings', 'current']),
  is_refund_account: z.boolean(),
})
