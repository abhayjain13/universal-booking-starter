import { NextResponse } from 'next/server';
import { withChaos } from '../../../utils/api-utils';

async function handler(req, reqId) {
  const { searchParams } = new URL(req.url);
  const itemId = searchParams.get('itemId');
  const startDate = searchParams.get('startDate');
  const endDate = searchParams.get('endDate');
  
  const sd = startDate ? new Date(startDate) : new Date();
  const ed = endDate ? new Date(endDate) : new Date(sd.getTime() + 7 * 24 * 3600 * 1000);
  const days = Math.ceil((ed.getTime() - sd.getTime()) / (24 * 3600 * 1000));
  const inventory = [];
  const base = itemId === 'apt_city' ? 3 : 8;
  
  for (let i = 0; i < days; i++) {
    const d = new Date(sd.getTime() + i * 24 * 3600 * 1000);
    // Random bookings reduce availability
    const booked = Math.floor(Math.random() * Math.min(5, base));
    const availableCount = Math.max(0, base - booked);
    inventory.push({
      date: d.toISOString().slice(0, 10),
      availableCount,
    });
  }
  
  return NextResponse.json({ itemId, inventory });
}

export async function GET(req) {
  return withChaos(req, handler);
}

