// app.js (synchronous version)
//
// Notice what's MISSING compared to the async version's app.js: no
// setInterval, no polling loop. There's nothing to poll for — the server
// has no intermediate state for us to catch mid-flight. The only way this
// UI can show "in progress" is a LOCAL flag we set the instant the button
// is clicked, entirely on the client side, because the server won't tell
// us anything until it's completely done.
//
// That's worth sitting with: in the async version, "Pending" was real
// server-side state, visible to anyone who asked. Here, "Printing..." is
// just this one browser tab's guess about what's happening, based on
// "I sent a request and haven't heard back yet." If you refreshed the page
// mid-print, that local state would vanish and you'd see stale PENDING
// until the request completes.

const listEl = document.getElementById('attendee-list');

// Tracks which attendee IDs THIS browser tab currently has an in-flight
// scan request for. Purely local UI state — the server doesn't know about
// this map at all.
const printingLocally = new Set();

function render(attendees) {
  listEl.innerHTML = '';

  for (const attendee of attendees) {
    const card = document.createElement('div');
    card.className = 'attendee-card';

    const name = document.createElement('span');
    name.className = 'attendee-name';
    name.textContent = attendee.name;

    const isPrinting = printingLocally.has(attendee.id);
    const displayStatus = isPrinting ? 'PRINTING' : attendee.status;

    const badge = document.createElement('span');
    badge.className = `status-badge status-${displayStatus}`;
    badge.textContent = displayStatus.replace('_', ' ');

    const right = document.createElement('div');
    right.style.display = 'flex';
    right.style.alignItems = 'center';
    right.appendChild(badge);

    const scanBtn = document.createElement('button');
    scanBtn.className = 'scan-btn';
    scanBtn.textContent = isPrinting ? 'Printing...' : 'Scan';
    scanBtn.disabled = attendee.status !== 'PENDING' || isPrinting;
    scanBtn.addEventListener('click', () => scan(attendee.id));
    right.appendChild(scanBtn);

    card.appendChild(name);
    card.appendChild(right);
    listEl.appendChild(card);
  }
}

async function fetchAttendees() {
  const res = await fetch('/api/attendees');
  render(await res.json());
}
