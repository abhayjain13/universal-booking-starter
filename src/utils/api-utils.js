import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

// Simple latency & fault injection
// Injects random delay and occasional failure to simulate real-world backend behavior.
// Ensures all responses include an x-request-id header for traceability.
export async function withChaos(
  req,
  handler
) {
  const delay = Math.floor(Math.random() * 500) + 100; // 100-600ms
  const fail = Math.random() < 0.08; // 8% failure
  const reqId = req.headers.get('x-request-id') || Math.random().toString(36).slice(2);

  return new Promise((resolve) => {
    setTimeout(async () => {
      if (fail) {
        console.error(JSON.stringify({ level: 'error', event: 'api_error', reqId, route: req.url }));
        resolve(
          NextResponse.json({ error: 'Injected failure', reqId }, { status: 500, headers: { 'x-request-id': reqId } })
        );
        return;
      }
      try {
        const response = await handler(req, reqId);
        response.headers.set('x-request-id', reqId);
        resolve(response);
      } catch (e) {
        console.error(JSON.stringify({ level: 'error', event: 'unhandled', message: e?.message, stack: e?.stack, reqId }));
        resolve(
          NextResponse.json({ error: 'Unhandled error', reqId }, { status: 500, headers: { 'x-request-id': reqId } })
        );
      }
    }, delay);
  });
}

export function readConfig(vertical) {
  const p = path.join(process.cwd(), 'src', 'configs', `${vertical}.json`);
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

