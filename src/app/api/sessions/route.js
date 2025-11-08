import { NextResponse } from 'next/server';
import { withChaos } from '../../../utils/api-utils';

async function handler(req, reqId) {
  const { searchParams } = new URL(req.url);
  const classId = searchParams.get('classId');
  const start = searchParams.get('start');
  const end = searchParams.get('end');
  
  const startDate = start ? new Date(start) : new Date();
  const sessions = [];
  
  for (let d = 0; d < 7; d++) {
    const dayStart = new Date(startDate.getTime() + d * 24 * 3600 * 1000);
    for (const hour of [7, 9, 18]) {
      const s = new Date(dayStart);
      s.setHours(hour, 0, 0, 0);
      const seatsTotal = classId === 'pilates' ? 15 : 20;
      const seatsBooked = Math.floor(Math.random() * seatsTotal);
      sessions.push({
        id: `sess_${s.getTime()}`,
        classId,
        start: s.toISOString(),
        end: new Date(s.getTime() + 60 * 60 * 1000).toISOString(),
        seatsTotal,
        seatsBooked,
      });
    }
  }
  
  return NextResponse.json({ classId, sessions });
}

export async function GET(req) {
  return withChaos(req, handler);
}

