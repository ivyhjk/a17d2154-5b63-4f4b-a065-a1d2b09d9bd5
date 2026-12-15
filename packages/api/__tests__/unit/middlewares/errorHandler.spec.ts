import { stderr } from 'node:process';

import { describe, expect, it, vi } from 'vitest';
import { mock, mockFn, type MockProxy } from 'vitest-mock-extended';

import errorHandler from '../../../src/middlewares/errorHandler.js';

type HandlerParameters = Parameters<typeof errorHandler>;
type HandlerResponse = HandlerParameters[2];

function createResponse(): MockProxy<HandlerResponse> & HandlerResponse {
  const response = mock<HandlerResponse>();

  response.status.mockReturnValue(response);

  return response;
}

function callErrorHandler(error: unknown, response: HandlerResponse): void {
  errorHandler(
    error,
    mock<HandlerParameters[1]>(),
    response,
    mockFn<HandlerParameters[3]>(),
  );
}

describe('error handler', () => {
  it('responds 400 when the JSON body is malformed', () => {
    const response = createResponse();

    callErrorHandler(new SyntaxError('Unexpected end of JSON input'), response);

    expect(response.status).toHaveBeenCalledExactlyOnceWith(400);
    expect(response.json).toHaveBeenCalledExactlyOnceWith({
      error: 'Malformed JSON body',
    });
  });

  it('logs any other error and responds 500', () => {
    const write = vi.spyOn(stderr, 'write').mockReturnValue(true);

    const response = createResponse();

    callErrorHandler(new Error('Connection lost'), response);

    expect(write).toHaveBeenCalledOnce();
    expect(response.status).toHaveBeenCalledExactlyOnceWith(500);
    expect(response.json).toHaveBeenCalledExactlyOnceWith({
      error: 'Internal server error',
    });
  });
});
