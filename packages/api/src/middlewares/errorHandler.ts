import { stderr } from 'node:process';
import { inspect } from 'node:util';

import type { ApiErrorResponse } from '@app/core/schemas/apiErrorResponseSchema';
import type { NextFunction, Request, Response } from 'express';

import HTTP_STATUS from '../constants/httpStatus.js';

export default function errorHandler(
  error: unknown,
  _request: Request,
  response: Response<ApiErrorResponse>,
  _next: NextFunction,
): Response<ApiErrorResponse> {
  if (error instanceof SyntaxError) {
    return response
      .status(HTTP_STATUS.BAD_REQUEST)
      .json({ error: 'Malformed JSON body' });
  }

  stderr.write(`${inspect(error)}\n`);

  return response
    .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    .json({ error: 'Internal server error' });
}
