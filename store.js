// store.js (synchronous version)
//
// Compare this to the async version's store.js — that one needed a
// PRINT_QUEUED state and two separate idempotency guards to handle
// webhooks arriving late, twice, or out of order. This one doesn't need
// any of that, because there's no queue and no webhook: a scan either
// succeeds or fails within the lifetime of a single HTTP request.
//
// What it DOES need, that the async version didn't: an explicit
// "currently printing" lock (`inProgress`). In the async version, the
// PRINT_QUEUED status itself was enough to block a duplicate scan, because
// that status gets set the instant a print request is created, before any
// waiting happens. Here, the attendee stays PENDING for the entire
// duration of the (blocking) printer call — there's no intermediate state
// to protect them — so without this lock, two scans arriving milliseconds
// apart could both pass the "are they PENDING?" check before either one
// finishes.

const attendees = new Map();
const inProgress = new Set(); // attendeeIds currently mid-print

export const STATUS = {
  PENDING: 'PENDING',
  CHECKED_IN: 'CHECKED_IN',
  FAILED: 'FAILED',
};

export function seedAttendees(list) {
  for (const { id, name } of list) {
    attendees.set(id, { id, name, status: STATUS.PENDING });
  }
}

export function listAttendees() {
  return [...attendees.values()];
}

export function getAttendee(id) {
  return attendees.get(id);
}

// Called BEFORE we dial the printer. Claims the lock, or tells us why we
// can't proceed. This is a synchronous function with no `await` inside it,
// so — same reasoning as the async version — two near-simultaneous calls
// can't both pass the checks before one of them claims the lock.
export function tryStartPrint(attendeeId) {
  const attendee = attendees.get(attendeeId);
  if (!attendee) {
    return { ok: false, reason: 'NOT_FOUND' };
  }

  if (attendee.status === STATUS.CHECKED_IN) {
    return { ok: false, reason: 'ALREADY_CHECKED_IN', attendee };
  }

  if (inProgress.has(attendeeId)) {
    return { ok: false, reason: 'PRINT_IN_PROGRESS', attendee };
  }

  inProgress.add(attendeeId);
  return { ok: true, attendee };
}

// Called AFTER the synchronous printer call resolves, success or failure.
// Always releases the lock — this has to run on both paths, or a single
// failed print would permanently wedge that attendee.
export function finishPrint(attendeeId, success) {
  inProgress.delete(attendeeId);
  const attendee = attendees.get(attendeeId);
  attendee.status = success ? STATUS.CHECKED_IN : STATUS.FAILED;
  return attendee;
}
