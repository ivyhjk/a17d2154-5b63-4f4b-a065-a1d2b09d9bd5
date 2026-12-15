import { describe, expect, it } from 'vitest';

import getErrorMessage from '../../../src/api/getErrorMessage.js';

describe('error message from the API', () => {
  it('uses the error sent by the API', () => {
    expect(getErrorMessage({ error: 'Post 1 not found' }, 404)).toBe(
      'Post 1 not found',
    );
  });

  it.each([null, 'Bad gateway', { error: 1 }, { message: 'Example error' }])(
    'uses the status when the body is %j',
    (body) => {
      expect(getErrorMessage(body, 502)).toBe('Request failed with status 502');
    },
  );
});
