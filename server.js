// server.js (synchronous version)
import express from 'express';
import { seedAttendees, listAttendees, tryStartPrint, finishPrint } from './store.js';

const app = express();
app.use(express.json());
app.use(express.static('public'));

seedAttendees([
  { id: 'a1', name: 'Ada Lovelace' },
  { id: 'a2', name: 'Grace Hopper' },
  { id: 'a3', name: 'Alan Turing' },
  { id: 'a4', name: 'Katherine Johnson' },
]);

app.get('/api/attendees', (req, res) => {
  res.json(listAttendees());
});

// POST /api/scan/:attendeeId
//
// This is the whole difference from the async version, condensed into one
// endpoint: the HTTP response does not get sent until printing is done.
// The client's request sits open for however long printBadge() takes
// (0.5–3s here). There is no "Pending -> later, Checked In" transition
// visible to the client at all — the client only ever sees the FINAL
// status, because that's the only status this endpoint is capable of
// reporting. The UI's job is just to reflect that the request is in
// flight (a spinner, a disabled button) — it has no separate "Pending"
// server-side state to poll for, unlike the async version.
app.post('/api/scan/:attendeeId', async (req, res) => {
  const { attendeeId } = req.params;
  const start = tryStartPrint(attendeeId);

  if (!start.ok) {
    return res.status(409).json(start);
  }

  const result = finishPrint(attendeeId);
  return res.json(result);
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});

