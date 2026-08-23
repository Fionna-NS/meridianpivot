// printerClient.js (synchronous version)
//
// This stands in for what the original spec actually asked for: calling
// the badge-printer vendor's REST API directly and waiting for its
// response before doing anything else. Compare this to the async
// version's printerSimulator.js, which fires a delayed webhook and
// returns immediately — this one is a plain async function the caller
// awaits, and nothing happens until it resolves.