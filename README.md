# meridianpivot
┌──────────────────────────────────┐
│       SOLSTICE EVENT CHECK-IN    │
├──────────────────────────────────┤
│                                  │
│        Scan your QR code         │
│                                  │
│        [  ATTENDEE QR  ]         │
│                                  │
│        ┌────────────────┐        │
│        │   SCAN QR      │        │
│        └────────────────┘        │
│                                  │
│  Status: ● Ready                 │
│                                  │
└──────────────────────────────────┘

QR Scan
   │
   ▼
Check attendee
   │
   ├── Already checked in ──► "Already checked in"
   │
   ▼
Create print request
   │
   ▼
Message Queue
   │
   ▼
Printer processes badge
   │
   ▼
Webhook callback
   │
   ▼
Update attendee
   │
   ▼
"✓ Checked In"
