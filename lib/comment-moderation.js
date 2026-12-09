import {createHmac, timingSafeEqual} from 'node:crypto';

const secret = () => {
  const value = process.env.COMMENT_MODERATION_SECRET;
  if (!value) throw new Error('Comment moderation is not configured.');
  return value;
};

export function createModerationToken(id, action) {
  if (!['approve', 'reject'].includes(action)) throw new Error('Invalid moderation action.');
  const payload = Buffer.from(JSON.stringify({
    id,
    action,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  })).toString('base64url');
  const signature = createHmac('sha256', secret()).update(payload).digest('base64url');
  return payload + '.' + signature;
}

export function verifyModerationToken(token) {
  if (typeof token !== 'string' || token.length > 1200) throw new Error('Invalid or expired link.');
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) throw new Error('Invalid or expired link.');
  const expected = createHmac('sha256', secret()).update(payload).digest();
  let actual;
  try { actual = Buffer.from(signature, 'base64url'); } catch { throw new Error('Invalid or expired link.'); }
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) throw new Error('Invalid or expired link.');
  let data;
  try { data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')); } catch { throw new Error('Invalid or expired link.'); }
  if (!data.id || !/^[a-f0-9-]{36}$/i.test(data.id) || !['approve', 'reject'].includes(data.action) || !Number.isFinite(data.exp) || data.exp < Date.now()) {
    throw new Error('This moderation link is invalid or has expired.');
  }
  return data;
}
