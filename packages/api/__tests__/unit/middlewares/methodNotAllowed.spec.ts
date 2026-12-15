import { describe, expect, it } from 'vitest';
import { mock, mockFn } from 'vitest-mock-extended';

import methodNotAllowed from '../../../src/middlewares/methodNotAllowed.js';

type HandlerParameters = Parameters<ReturnType<typeof methodNotAllowed>>;

describe('method not allowed handler', () => {
  it('responds 405 with the allowed methods in the Allow header', async () => {
    const response = mock<HandlerParameters[1]>();

    response.set.mockReturnValue(response);
    response.status.mockReturnValue(response);

    await methodNotAllowed(['GET', 'POST'])(
      mock<HandlerParameters[0]>(),
      response,
      mockFn<HandlerParameters[2]>(),
    );

    expect(response.set).toHaveBeenCalledExactlyOnceWith('Allow', 'GET, POST');
    expect(response.status).toHaveBeenCalledExactlyOnceWith(405);
    expect(response.json).toHaveBeenCalledExactlyOnceWith({
      error: 'Method not allowed',
    });
  });
});
