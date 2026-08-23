// test/simulate.js (synchronous version)
import { spawn } from 'node:child_process';

const PORT = 3200;
const BASE_URL = `http://localhost:${PORT}`;

let passed = 0;
let failed = 0;

function check(label, condition) {
  if (condition) {
    console.log(`  ✓ ${label}`);
    passed++;
  } else {
    console.log(`  ✗ ${label}`);
    failed++;
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForServer() {
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch(`${BASE_URL}/api/attendees`);
      if (res.ok) return;
    } catch {}
    await sleep(200);
  }
  throw new Error('Server did not start in time');
}

async function scan(attendeeId) {
  const res = await fetch(`${BASE_URL}/api/scan/${attendeeId}`, { method: 'POST' });
  return { status: res.status, body: await res.json() };
}

async function main() {
  console.log(`Starting server on port ${PORT}...`);
  const server = spawn('node', ['server.js'], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: 'pipe',
  });

  try {
    await waitForServer();
    console.log('Server is up.\n');

    console.log('Scenario 1: three attendees scan in sequentially');
    const r1 = await scan('a1');
    check('a1 request only resolves after printing (status CHECKED_IN in the same response)', r1.body.attendee.status === 'CHECKED_IN');
    const r2 = await scan('a2');
    check('a2 checked in', r2.body.attendee.status === 'CHECKED_IN');
    const r3 = await scan('a3');
    check('a3 checked in', r3.body.attendee.status === 'CHECKED_IN');

    console.log('\nScenario 2: duplicate scan after check-in');
    const dup = await scan('a1');
    check('duplicate scan (after check-in) is flagged', dup.body.duplicate === true);
    check('duplicate scan does not change status', dup.body.attendee.status === 'CHECKED_IN');

    console.log('\nScenario 3: duplicate scan WHILE a print is already in progress');
    // Fire two scans for a4 at nearly the same instant — start both
    // requests without awaiting the first, so they overlap while the
    // "printer" is still working. This is what actually exercises the
    // inProgress lock, as opposed to scenario 2, which only proves the
    // already-checked-in case (the two are genuinely different code
    // paths — see store.js's tryStartPrint).
    const [concurrentA, concurrentB] = await Promise.all([scan('a4'), scan('a4')]);
    const results = [concurrentA, concurrentB];
    const successes = results.filter((r) => r.body.duplicate === false);
    const blocked = results.filter((r) => r.body.duplicate === true);

    check('exactly one of the two concurrent scans proceeded to print', successes.length === 1);
    check('exactly one of the two concurrent scans was blocked as in-progress', blocked.length === 1);
    check(
      'the blocked one was rejected with 409 PRINT_IN_PROGRESS',
      blocked[0]?.status === 409 && blocked[0]?.body.reason === 'PRINT_IN_PROGRESS'
    );

    server.kill();
    console.log(`\n${passed} passed, ${failed} failed`);
    process.exit(failed === 0 ? 0 : 1);
  } catch (err) {
    console.error('Test run failed:', err);
    server.kill();
    process.exit(1);
  }
}

main();
