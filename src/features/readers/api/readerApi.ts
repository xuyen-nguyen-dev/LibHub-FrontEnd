import { z } from 'zod';
import { axiosClient } from '@/shared/api/axiosClient';
import {
  dynamicQrDtoSchema,
  libraryCardDtoSchema,
  readerDtoSchema,
  type CreateReaderFormValues,
  type DynamicQrDto,
} from '@/features/readers/schemas/readerSchema';
import { mapReaderDtoToModel, type ReaderModel } from '@/features/readers/mappers/readerMapper';

export const readerApi = {
  async getReaders(params?: { search?: string; status?: string }): Promise<ReaderModel[]> {
    const res = await axiosClient.get('/readers', { params });
    const list = z.array(readerDtoSchema).parse(res.data);
    return list.map(mapReaderDtoToModel);
  },

  async createReader(payload: CreateReaderFormValues): Promise<ReaderModel> {
    const res = await axiosClient.post('/readers', payload);
    return mapReaderDtoToModel(readerDtoSchema.parse(res.data));
  },

  async updateReader(id: string, payload: CreateReaderFormValues): Promise<ReaderModel> {
    const res = await axiosClient.put(`/readers/${id}`, payload);
    return mapReaderDtoToModel(readerDtoSchema.parse(res.data));
  },

  async updateCardStatus(
    readerId: string,
    payload: { action: 'Lock' | 'Unlock' | 'Renew'; extendMonths?: number }
  ) {
    const res = await axiosClient.patch(`/readers/${readerId}/card/status`, payload);
    return libraryCardDtoSchema.parse(res.data);
  },

  async getMyDynamicQr(): Promise<DynamicQrDto> {
    const res = await axiosClient.get('/readers/me/qr-code');
    return dynamicQrDtoSchema.parse(res.data);
  },
};
