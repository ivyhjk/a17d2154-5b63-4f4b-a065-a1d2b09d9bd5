import type { ApiErrorResponse } from '@app/core/schemas/apiErrorResponseSchema';
import type { RequestHandler } from 'express';

import HTTP_STATUS from '../constants/httpStatus.js';

export default function methodNotAllowed(
  allowedMethods: string[],
): RequestHandler<Record<string, string>, ApiErrorResponse> {
  const allow = allowedMethods.join(', ');

  return (_request, response) => {
    response
      .set('Allow', allow)
      .status(HTTP_STATUS.METHOD_NOT_ALLOWED)
      .json({ error: 'Method not allowed' });
  };
}
