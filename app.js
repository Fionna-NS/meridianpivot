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