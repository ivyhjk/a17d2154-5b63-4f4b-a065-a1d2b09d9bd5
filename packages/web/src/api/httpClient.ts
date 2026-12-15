import type { ZodType } from 'zod';

import getErrorMessage from './getErrorMessage.js';

export default class HttpClient {
  readonly #baseUrl: string;

  constructor(baseUrl: string) {
    this.#baseUrl = baseUrl;
  }

  async #request<TResponse>(
    path: string,
    init: RequestInit,
    schema: ZodType<TResponse>,
  ): Promise<TResponse> {
    const response = await globalThis.fetch(`${this.#baseUrl}${path}`, init);
    const body: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(getErrorMessage(body, response.status));
    }
    const result = schema.safeParse(body);
    if (!result.success) {
      throw new Error(`Unexpected response from ${path}`);
    }
    return result.data;
  }

  // oxlint-disable-next-line typescript/promise-function-async
  get<TResponse>(path: string, schema: ZodType<TResponse>): Promise<TResponse> {
    return this.#request<TResponse>(path, { method: 'GET' }, schema);
  }

  // oxlint-disable-next-line typescript/promise-function-async
  post<TResponse>(
    path: string,
    payload: unknown,
    schema: ZodType<TResponse>,
  ): Promise<TResponse> {
    return this.#request<TResponse>(
      path,
      {
        body: JSON.stringify(payload),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      },
      schema,
    );
  }

  // oxlint-disable-next-line typescript/promise-function-async
  delete<TResponse>(
    path: string,
    schema: ZodType<TResponse>,
  ): Promise<TResponse> {
    return this.#request<TResponse>(path, { method: 'DELETE' }, schema);
  }
}
