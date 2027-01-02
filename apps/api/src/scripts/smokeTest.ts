import assert from 'node:assert/strict';
import http from 'node:http';
import bcrypt from 'bcryptjs';
import { createApp } from '../app.js';
import { createMemoryRateLimiter } from '../db/redis.js';
import { createMemoryRepository } from '../db/repository.js';
import { MAX_UPLOAD_BYTES } from '../lib/media.js';
import type { ComplaintDoc } from '../types.js';

const ADMIN_EMAIL = 'mod@example.com';
const ADMIN_PASS = 'PinOor-Test-Pass-2026!';
const adminPasswordHash = await bcrypt.hash(ADMIN_PASS, 4);

const fortyDaysAgo = new Date(Date.now() - 40 * 86400 * 1000).toISOString();
const tenDaysAgo = new Date(Date.now() - 10 * 86400 * 1000).toISOString();

const seed: ComplaintDoc[] = [
  {
    id: 'PIN-ARCHIVED',
    title: 'Old resolved pothole',
    category: 'pothole',
    department: 'Roads',
    status: 'confirmed',
    lat: 12.945,
    lng: 80.21,
    location: { type: 'Point', coordinates: [80.21, 12.945] },
    localBody: 'GCC',
    zone: 'Zone 14 (Perungudi)',
    wardId: 'ward-190',
    ward: 'Ward 190',
    area: 'Pallikaranai',
    date: fortyDaysAgo.slice(0, 10),
    createdAt: fortyDaysAgo,
    updatedAt: fortyDaysAgo,
    resolvedAt: fortyDaysAgo,
    votes: 4,
    upvoterDeviceIds: [],
    reporterDeviceId: 'device-seed-1',
    overdue: false,
    safetyHazard: false,
    locationUnverified: false,
    photoMode: 'none',
    captureMeta: '',
    description: 'Resolved over 30 days ago',
    events: [{ date: fortyDaysAgo.slice(0, 10), status: 'confirmed', note: 'Fixed' }],
    flags: []
  },
  {
    id: 'PIN-RECENT-FIXED',
    title: 'Recently fixed streetlight',
    category: 'streetlight',
    department: 'Electrical',
    status: 'confirmed',
    lat: 12.946,
    lng: 80.212,
    location: { type: 'Point', coordinates: [80.212, 12.946] },
    localBody: 'GCC',
    zone: 'Zone 14 (Perungudi)',
    wardId: 'ward-190',
    ward: 'Ward 190',
    area: 'Pallikaranai',
    date: tenDaysAgo.slice(0, 10),
    createdAt: tenDaysAgo,
    updatedAt: tenDaysAgo,
    resolvedAt: tenDaysAgo,
    votes: 2,
    upvoterDeviceIds: [],
    reporterDeviceId: 'device-seed-2',
    overdue: false,
    safetyHazard: false,
    locationUnverified: false,
    photoMode: 'none',
    captureMeta: '',
    description: 'Resolved 10 days ago',
    events: [{ date: tenDaysAgo.slice(0, 10), status: 'confirmed', note: 'Fixed' }],
    flags: []
  }
];

const destroyedPublicIds: string[] = [];
const app = createApp({
  repo: createMemoryRepository(seed),
  rateLimiter: createMemoryRateLimiter(),
  uploader: async (_buf, mimeType) => ({
    url: 'https://res.cloudinary.com/demo/image/upload/fl_strip_profile/test.png',
    publicId: 'pinoor/reports/smoke-test-img',
    mimeType,
    bytes: _buf.length
  }),
  photoDestroyer: async (publicId) => {
    destroyedPublicIds.push(publicId || '');
    return true;
  },
  authConfig: () => ({
    adminEmail: ADMIN_EMAIL,
    adminPasswordHash,
    sessionSecret: 'smoke-test-secret-key-32-chars-minimum!'
  }),
  createLimitPerHour: 3,
  uploadLimitPerHour: 10
});

const server = http.createServer(app);
await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
const addr = server.address();
assert(addr && typeof addr === 'object');
const baseUrl = `http://127.0.0.1:${addr.port}`;

let passed = 0;
async function check(name: string, fn: () => Promise<void>) {
  await fn();
  console.log(`PASS: ${name}`);
  passed += 1;
}

try {
  // 1. Health check
  await check('GET /api/health returns ok', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { ok: boolean };
    assert.equal(body.ok, true);
  });

  // 2. 30-day resolved archive filter
  await check('30-day resolved archive filter excludes >30d pins by default and returns them on archiveOnly=true', async () => {
    const def = (await (await fetch(`${baseUrl}/api/complaints`)).json()) as { items: ComplaintDoc[] };
    const defIds = def.items.map((i) => i.id);
    assert(defIds.includes('PIN-RECENT-FIXED'));
    assert(!defIds.includes('PIN-ARCHIVED'));

    const arch = (await (await fetch(`${baseUrl}/api/complaints?archiveOnly=true`)).json()) as {
      items: ComplaintDoc[];
    };
    const archIds = arch.items.map((i) => i.id);
    assert(archIds.includes('PIN-ARCHIVED'));
    assert(!archIds.includes('PIN-RECENT-FIXED'));
  });

  // 3. Valid create
  let createdId = '';
  const validPayload = {
    clientRequestId: 'req-smoke-001',
    title: 'Deep pothole near Velachery Main Rd',
    category: 'pothole',
    description: 'Water-filled pothole',
    lat: 12.9425,
    lng: 80.2088,
    deviceId: 'device-alpha-01'
  };

  await check('POST /api/complaints creates valid Ward 190 pin (201)', async () => {
    const res = await fetch(`${baseUrl}/api/complaints`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validPayload)
    });
    assert.equal(res.status, 201);
    const body = (await res.json()) as { ok: boolean; item: { id: string; wardId: string } };
    assert.equal(body.ok, true);
    assert.equal(body.item.wardId, 'ward-190');
    createdId = body.item.id;
  });

  // 4. Idempotent retry
  await check('POST /api/complaints with same clientRequestId is idempotent (200)', async () => {
    const res = await fetch(`${baseUrl}/api/complaints`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validPayload)
    });
    assert.equal(res.status, 200);
    const body = (await res.json()) as { idempotent: boolean; item: { id: string } };
    assert.equal(body.idempotent, true);
    assert.equal(body.item.id, createdId);
  });

  // 5. Duplicate guard (409)
  await check('POST /api/complaints within 50 m same category returns 409 duplicate', async () => {
    const res = await fetch(`${baseUrl}/api/complaints`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validPayload,
        clientRequestId: 'req-smoke-dup-002',
        lat: 12.94265,
        lng: 80.2089
      })
    });
    assert.equal(res.status, 409);
    const body = (await res.json()) as { code: string };
    assert.equal(body.code, 'DUPLICATE_NEARBY');
  });

  // 6. Rate limit (429) — createLimitPerHour was set to 3 in smoke test
  await check('POST /api/complaints enforces rate limit (429)', async () => {
    const res = await fetch(`${baseUrl}/api/complaints`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validPayload,
        clientRequestId: 'req-smoke-rl-004',
        lat: 12.9225,
        lng: 80.2102
      })
    });
    assert.equal(res.status, 429);
  });

  // 7. Ward boundary rejection (422)
  await check('POST /api/complaints rejects pin outside Ward 190/191 (422)', async () => {
    const appBoundary = createApp({
      repo: createMemoryRepository(),
      rateLimiter: createMemoryRateLimiter(),
      createLimitPerHour: 10
    });
    const srv = http.createServer(appBoundary);
    await new Promise<void>((resolve) => srv.listen(0, '127.0.0.1', resolve));
    const a = srv.address();
    assert(a && typeof a === 'object');
    try {
      const res = await fetch(`http://127.0.0.1:${a.port}/api/complaints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientRequestId: 'req-outside-ward',
          title: 'Outside ward test',
          category: 'garbage',
          lat: 13.0827,
          lng: 80.2707,
          deviceId: 'device-beta-01'
        })
      });
      assert.equal(res.status, 422);
      const body = (await res.json()) as { code: string };
      assert.equal(body.code, 'OUTSIDE_WARD_BOUNDARY');
    } finally {
      srv.close();
    }
  });

  // 8. Upload security (400 bad magic bytes, 413 over 2 MB, 201 valid PNG)
  await check('POST /api/uploads/photo rejects bad magic bytes (400)', async () => {
    const fakeJpg = Buffer.from('NOT_A_REAL_JPEG_FILE_AT_ALL', 'utf8');
    const res = await fetch(`${baseUrl}/api/uploads/photo`, {
      method: 'POST',
      headers: { 'Content-Type': 'image/jpeg' },
      body: fakeJpg
    });
    assert.equal(res.status, 400);
  });

  await check('POST /api/uploads/photo rejects > 2 MB payload (413)', async () => {
    const big = Buffer.alloc(MAX_UPLOAD_BYTES + 2048, 0xff);
    const res = await fetch(`${baseUrl}/api/uploads/photo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream' },
      body: big
    });
    assert.equal(res.status, 413);
  });

  await check('POST /api/uploads/photo accepts valid PNG magic bytes (201)', async () => {
    const validPng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52
    ]);
    const res = await fetch(`${baseUrl}/api/uploads/photo`, {
      method: 'POST',
      headers: { 'Content-Type': 'image/png' },
      body: validPng
    });
    assert.equal(res.status, 201);
    const body = (await res.json()) as { url: string };
    assert(body.url.startsWith('https://'));
  });

  // 9. Moderator auth (401 unauthenticated -> login -> 200 queue)
  await check('GET /api/moderation/queue returns 401 when unauthenticated', async () => {
    const res = await fetch(`${baseUrl}/api/moderation/queue`);
    assert.equal(res.status, 401);
  });

  await check('Moderator login sets HttpOnly cookie and unlocks queue (200)', async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASS })
    });
    assert.equal(loginRes.status, 200);
    const setCookie = loginRes.headers.get('set-cookie') || '';
    assert(setCookie.includes('HttpOnly'));
    assert(setCookie.includes('SameSite=Lax'));
    const cookiePair = setCookie.split(';')[0];

    const queueRes = await fetch(`${baseUrl}/api/moderation/queue`, {
      headers: { Cookie: cookiePair }
    });
    assert.equal(queueRes.status, 200);
    const queueBody = (await queueRes.json()) as { ok: boolean; items: unknown[] };
    assert.equal(queueBody.ok, true);
  });

  // 10. Phase 2: deleteToken, official-ref, DELETE owner & moderator, no Origin (Flutter), no secret leak
  await check('Phase 2: deleteToken + official-ref + owner DELETE + moderator DELETE + Cloudinary destroy + no leaks', async () => {
    const appP2 = createApp({
      repo: createMemoryRepository(),
      rateLimiter: createMemoryRateLimiter(),
      photoDestroyer: async (publicId) => {
        if (publicId) destroyedPublicIds.push(publicId);
        return true;
      },
      authConfig: () => ({
        adminEmail: ADMIN_EMAIL,
        adminPasswordHash,
        sessionSecret: 'smoke-test-secret-key-32-chars-minimum!'
      }),
      createLimitPerHour: 20
    });
    const srv = http.createServer(appP2);
    await new Promise<void>((resolve) => srv.listen(0, '127.0.0.1', resolve));
    const a = srv.address();
    assert(a && typeof a === 'object');
    const url = `http://127.0.0.1:${a.port}`;
    try {
      const clientDeleteToken = 'a'.repeat(64);
      // No Origin header (simulates Flutter native mobile)
      const createRes = await fetch(`${url}/api/complaints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientRequestId: 'req-p2-owner-01',
          deleteToken: clientDeleteToken,
          title: 'Phase 2 test pothole',
          category: 'pothole',
          lat: 12.9425,
          lng: 80.2088,
          deviceId: 'device-flutter-01',
          photoUrl: 'https://res.cloudinary.com/demo/image/upload/p2.jpg',
          photoPublicId: 'pinoor/reports/p2-public-id'
        })
      });
      assert.equal(createRes.status, 201);
      const createBody = (await createRes.json()) as {
        deleteToken: string;
        item: Record<string, unknown> & { id: string };
      };
      assert.equal(createBody.deleteToken, clientDeleteToken);
      assert.equal('deleteTokenHash' in createBody.item, false);
      assert.equal('photoPublicId' in createBody.item, false);
      const id1 = createBody.item.id;

      // GET never leaks deleteTokenHash or photoPublicId
      const getRes = await fetch(`${url}/api/complaints/${encodeURIComponent(id1)}`);
      assert.equal(getRes.status, 200);
      const getBody = (await getRes.json()) as { item: Record<string, unknown> };
      assert.equal('deleteTokenHash' in getBody.item, false);
      assert.equal('photoPublicId' in getBody.item, false);

      // PATCH official-ref rejects missing/wrong token (401)
      const badRefRes = await fetch(`${url}/api/complaints/${encodeURIComponent(id1)}/official-ref`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'X-Delete-Token': 'b'.repeat(64) },
        body: JSON.stringify({ portal: 'gcc_pgr', referenceId: 'GCC-998877' })
      });
      assert.equal(badRefRes.status, 401);

      // PATCH official-ref succeeds with valid X-Delete-Token (200)
      const okRefRes = await fetch(`${url}/api/complaints/${encodeURIComponent(id1)}/official-ref`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'X-Delete-Token': clientDeleteToken },
        body: JSON.stringify({ portal: 'gcc_pgr', referenceId: 'GCC-998877' })
      });
      assert.equal(okRefRes.status, 200);
      const okRefBody = (await okRefRes.json()) as { item: { officialRef: { portal: string; referenceId: string } } };
      assert.equal(okRefBody.item.officialRef.portal, 'gcc_pgr');
      assert.equal(okRefBody.item.officialRef.referenceId, 'GCC-998877');

      // DELETE rejects wrong token (401)
      const badDelRes = await fetch(`${url}/api/complaints/${encodeURIComponent(id1)}`, {
        method: 'DELETE',
        headers: { 'X-Delete-Token': 'b'.repeat(64) }
      });
      assert.equal(badDelRes.status, 401);

      // DELETE succeeds with valid X-Delete-Token (200) and destroys Cloudinary photo
      const okDelRes = await fetch(`${url}/api/complaints/${encodeURIComponent(id1)}`, {
        method: 'DELETE',
        headers: { 'X-Delete-Token': clientDeleteToken }
      });
      assert.equal(okDelRes.status, 200);
      const okDelBody = (await okDelRes.json()) as { deleted: boolean; id: string };
      assert.equal(okDelBody.deleted, true);
      assert.equal(okDelBody.id, id1);
      assert(destroyedPublicIds.includes('pinoor/reports/p2-public-id'));

      // Confirm deleted pin returns 404
      const afterDelRes = await fetch(`${url}/api/complaints/${encodeURIComponent(id1)}`);
      assert.equal(afterDelRes.status, 404);

      // Create second pin with server-generated deleteToken & delete via moderator cookie + Origin
      const create2Res = await fetch(`${url}/api/complaints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientRequestId: 'req-p2-mod-02',
          title: 'Mod delete test',
          category: 'garbage',
          lat: 12.9225,
          lng: 80.2102,
          deviceId: 'device-citizen-02'
        })
      });
      assert.equal(create2Res.status, 201);
      const create2Body = (await create2Res.json()) as { deleteToken: string; item: { id: string } };
      assert(typeof create2Body.deleteToken === 'string' && create2Body.deleteToken.length === 64);

      const modLoginRes = await fetch(`${url}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASS })
      });
      const cookiePair = (modLoginRes.headers.get('set-cookie') || '').split(';')[0];

      // Valid Origin matches WEB_ORIGIN default (http://localhost:5173)
      const modDelRes = await fetch(`${url}/api/complaints/${encodeURIComponent(create2Body.item.id)}`, {
        method: 'DELETE',
        headers: { Cookie: cookiePair, Origin: 'http://localhost:5173' }
      });
      assert.equal(modDelRes.status, 200);
    } finally {
      srv.close();
    }
  });

  console.log(`\nAll ${passed} smoke tests passed.`);
} finally {
  server.close();
}
