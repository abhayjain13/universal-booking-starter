import { NextResponse } from 'next/server';
import { withChaos } from '../../../utils/api-utils';

async function handler(req, reqId) {
  const { searchParams } = new URL(req.url);
  const serviceId = searchParams.get('serviceId');
  const providerId = searchParams.get('providerId');
  const start = searchParams.get('start');
  const end = searchParams.get('end');
  
  // Generate 15-min slots between start and end
  const startTs = start ? new Date(start).getTime() : Date.now();
  const endTs = end ? new Date(end).getTime() : (startTs + 24 * 3600 * 1000);
  const interval = 15 * 60 * 1000;
  const slots = [];
  
  for (let t = startTs; t < endTs; t += interval) {
    const available = Math.random() > 0.2; // 80% available
    const capacityRemaining = available ? (Math.random() > 0.7 ? 2 : 1) : 0;
    slots.push({
      start: new Date(t).toISOString(),
      end: new Date(t + interval).toISOString(),
      available,
      capacityRemaining,
    });
  }
  
  return NextResponse.json({ serviceId, providerId, slots });
}

export async function GET(req) {
  return withChaos(req, handler);
}

