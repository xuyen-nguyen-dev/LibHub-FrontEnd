import { z } from 'zod';

export const libraryCardDtoSchema = z.object({
  id: z.string(),
  cardNumber: z.string(),
  issuedDate: z.string(),
  expiryDate: z.string(),
  status: z.enum(['Active', 'Locked', 'Expired']),
});

export const readerDtoSchema = z.object({
  id: z.string(),
  userId: z.string(),
  studentCode: z.string(),
  fullName: z.string(),
  className: z.string(),
  email: z.string().email(),
  phone: z.string(),
  activeLoansCount: z.number(),
  unpaidFineAmount: z.number(),
  overdueRate: z.number().optional().default(0),
  card: libraryCardDtoSchema,
});

export const dynamicQrDtoSchema = z.object({
  qrPayload: z.string(),
  cardNumber: z.string(),
  studentName: z.string(),
  studentCode: z.string(),
  cardStatus: z.enum(['Active', 'Locked', 'Expired']),
  expiryDate: z.string(),
  expiresAt: z.string(),
  ttlSeconds: z.number(),
});

export const createReaderFormSchema = z.object({
  username: z.string().min(3, 'Tên đăng nhập tối thiểu 3 ký tự').optional().or(z.literal('')),
  studentCode: z.string().min(3, 'Mã sinh viên tối thiểu 3 ký tự'),
  fullName: z.string().min(2, 'Nhập họ và tên'),
  className: z.string().min(2, 'Nhập lớp / đơn vị'),
  email: z.string().email('Email không hợp lệ'),
  phone: z.string().min(9, 'Số điện thoại không hợp lệ'),
});

export type CreateReaderFormValues = z.infer<typeof createReaderFormSchema>;
export type ReaderDto = z.infer<typeof readerDtoSchema>;
export type DynamicQrDto = z.infer<typeof dynamicQrDtoSchema>;
