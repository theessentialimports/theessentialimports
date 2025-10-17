import { NextResponse } from 'next/server';
import { generateCsrfToken } from '../../../lib/csrf';

// Simple GET endpoint to issue a CSRF token. Sets/refreshes secret cookie via generateCsrfToken.
export async function GET() {
  const token = generateCsrfToken();
  return NextResponse.json({ token });
}
