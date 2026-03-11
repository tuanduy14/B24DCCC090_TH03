import { request } from 'umi';
import type { Review } from '@/models/lichhen/typings';

export async function queryReviews(): Promise<Review[]> {
  return request('/api/lichhen/reviews', { method: 'GET' });
}

export async function addReview(
  data: Omit<Review, 'id' | 'createdAt' | 'employeeReply'>,
): Promise<Review> {
  return request('/api/lichhen/reviews', { method: 'POST', data });
}

export async function replyReview(id: string, reply: string): Promise<void> {
  return request(`/api/lichhen/reviews/${id}/reply`, {
    method: 'PATCH',
    data: { reply },
  });
}

export async function removeReview(id: string): Promise<void> {
  return request(`/api/lichhen/reviews/${id}`, { method: 'DELETE' });
}
