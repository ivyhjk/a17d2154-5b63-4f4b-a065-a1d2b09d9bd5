import { apiErrorResponseSchema } from '@app/core/schemas/apiErrorResponseSchema';

export default function getErrorMessage(body: unknown, status: number): string {
  const result = apiErrorResponseSchema.safeParse(body);

  if (result.success) {
    return result.data.error;
  }

  return `Request failed with status ${status}`;
}
