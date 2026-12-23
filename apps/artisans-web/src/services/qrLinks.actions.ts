import { telarApi } from '@/integrations/api/telarApi';

export interface QrLink {
  id: string;
  code: string;
  destinationUrl: string;
  label: string | null;
  isActive: boolean;
  scanCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateQrLinkPayload {
  code: string;
  destinationUrl: string;
  label?: string;
  isActive?: boolean;
}

export type UpdateQrLinkPayload = Partial<CreateQrLinkPayload>;

export interface QrStats {
  total: number;
  byDay: { day: string; count: number }[];
  byCode: { code: string; count: number }[];
  byDevice: { deviceType: string; os: string; count: number }[];
  byCity: { city: string; region: string; country: string; count: number }[];
  byEvent: { code: string; eventType: string; count: number }[];
}

export async function getQrLinks(): Promise<QrLink[]> {
  const { data } = await telarApi.get<QrLink[]>('/qr-links');
  return data;
}

export async function createQrLink(payload: CreateQrLinkPayload): Promise<QrLink> {
  const { data } = await telarApi.post<QrLink>('/qr-links', payload);
  return data;
}

export async function updateQrLink(id: string, payload: UpdateQrLinkPayload): Promise<QrLink> {
  const { data } = await telarApi.patch<QrLink>(`/qr-links/${id}`, payload);
  return data;
}

export async function deleteQrLink(id: string): Promise<void> {
  await telarApi.delete(`/qr-links/${id}`);
}

export async function getQrStats(params: { from?: string; to?: string } = {}): Promise<QrStats> {
  const { data } = await telarApi.get<QrStats>('/qr-links/stats', { params });
  return data;
}
