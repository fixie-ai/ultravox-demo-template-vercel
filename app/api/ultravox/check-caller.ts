import 'server-only';
import { createHash, timingSafeEqual } from 'node:crypto';

const MIN_PASSWORD_LENGTH = 16;

function sha256(text: string) {
  return createHash('sha256').update(text).digest();
}

// Decides who can start a call, which your account pays for. Returns why the caller can't,
// or null if they can.
//
// TODO: One shared password is enough for a demo. For a public site, add your own checks
// here, on the server, where visitors can't skip them:
// - Sign-in (best): check the visitor's session, and limit the calls of each user.
// - Rate limit: count calls per visitor, and per day for the whole site. Keep the counts in
//   shared storage such as Redis, because each server instance has its own memory.
// - CAPTCHA: verify the visitor's token with your provider's API. It slows bots down but
//   doesn't limit what calls cost, so use it together with a rate limit.
export async function checkCaller(password: unknown): Promise<{ error: string; status: number } | null> {
  const demoPassword = process.env.DEMO_PASSWORD ?? '';
  if (demoPassword.length < MIN_PASSWORD_LENGTH) {
    console.error(`Set DEMO_PASSWORD to at least ${MIN_PASSWORD_LENGTH} characters to allow calls.`);
    return { error: 'This demo is not set up yet.', status: 503 };
  }
  // Hashes have the same length, which timingSafeEqual needs.
  if (typeof password !== 'string' || !timingSafeEqual(sha256(password), sha256(demoPassword))) {
    return { error: 'Wrong password.', status: 401 };
  }
  return null;
}
