import process from 'node:process';

export default function readRequiredEnv(name: string): string {
  const value = process.env[name];

  if (value === undefined || value === '') {
    throw new Error(`${name} environment variable is required`);
  }

  return value;
}
