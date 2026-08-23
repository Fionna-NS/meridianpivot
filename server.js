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