import { NextResponse } from 'next/server';
import { withChaos } from '../../../utils/api-utils';

async function handler(req, reqId) {
  const payload = await req.json().catch(() => ({}));
  const bookingId = 'bk_' + Math.random().toString(36).slice(2, 10);
  // Naive rule: if client passes capacityRemaining===0, reject; else confirm
  const status = payload.capacityRemaining === 0 ? 'rejected' : 'confirmed';
  
  console.log(JSON.stringify({
    level: 'info',
    event: 'booking_attempt',
    status,
    reqId,
    payloadSummary: { vertical: payload.vertical, selection: payload.selection },
  }));
  
  return NextResponse.json({ bookingId, status, reqId });
}

export async function POST(req) {
  return withChaos(req, handler);
}

