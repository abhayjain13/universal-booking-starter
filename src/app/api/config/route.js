import { NextResponse } from 'next/server';
import { withChaos, readConfig } from '../../../utils/api-utils';

async function handler(req, reqId) {
  const { searchParams } = new URL(req.url);
  const vertical = (searchParams.get('vertical') || 'salon').toString();
  const data = readConfig(vertical);
  return NextResponse.json(data);
}

export async function GET(req) {
  return withChaos(req, handler);
}

