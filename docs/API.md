# TypingERA — API Notes

There is no HTTP API yet: the app is fully client-side and stores data
in IndexedDB (Dexie) on the user's device.

## Challenge link format

`https://<host>/?challenge=<base64url>`

The parameter is unicode-safe base64url-encoded JSON:

```json
{ "title": "Sprint — Common Words", "text": "the of and ...", "wpm": 55, "accuracy": 97.5 }
```

Decoding validates the payload (text length, WPM range) and ignores
anything malformed. See `frontend/src/utils/challenge.ts`.

## Planned backend API

When online multiplayer lands, the server will own race text, timing,
and result validation (anti-cheat), with Socket.IO events for rooms,
countdown, live progress, and results.
