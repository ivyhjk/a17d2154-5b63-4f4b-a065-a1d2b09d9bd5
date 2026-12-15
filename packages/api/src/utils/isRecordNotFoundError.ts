import { Prisma } from '../generated/prisma/client.js';

const RECORD_NOT_FOUND_CODE = 'P2025';

export default function isRecordNotFoundError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === RECORD_NOT_FOUND_CODE
  );
}
