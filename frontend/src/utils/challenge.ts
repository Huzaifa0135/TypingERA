export interface Challenge {
  title: string;
  text: string;
  wpm: number;
  accuracy: number;
}

const MAX_TEXT = 2000;

/** Encode a challenge into a URL-safe string (unicode-safe base64url). */
export function encodeChallenge(challenge: Challenge): string {
  const json = JSON.stringify({
    title: challenge.title.slice(0, 120),
    text: challenge.text.slice(0, MAX_TEXT),
    wpm: Math.round(challenge.wpm),
    accuracy: Math.round(challenge.accuracy * 10) / 10,
  });
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Decode a challenge param. Returns null for anything malformed. */
export function decodeChallenge(param: string | null | undefined): Challenge | null {
  if (!param) return null;
  try {
    const base64 = param.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes)) as Partial<Challenge>;
    if (
      typeof data.text !== "string" ||
      data.text.trim().length < 10 ||
      typeof data.wpm !== "number" ||
      !Number.isFinite(data.wpm) ||
      data.wpm <= 0 ||
      data.wpm > 300
    ) {
      return null;
    }
    return {
      title: typeof data.title === "string" && data.title ? data.title.slice(0, 120) : "Challenge",
      text: data.text.slice(0, MAX_TEXT),
      wpm: Math.round(data.wpm),
      accuracy:
        typeof data.accuracy === "number" && Number.isFinite(data.accuracy)
          ? Math.min(100, Math.max(0, data.accuracy))
          : 100,
    };
  } catch {
    return null;
  }
}

export function buildChallengeUrl(challenge: Challenge): string {
  const { origin, pathname } = window.location;
  return `${origin}${pathname}?challenge=${encodeChallenge(challenge)}`;
}

export function readChallengeFromUrl(): Challenge | null {
  return decodeChallenge(new URLSearchParams(window.location.search).get("challenge"));
}
