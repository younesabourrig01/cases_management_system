import crypto from 'node:crypto';

let counter = Math.floor(Math.random() * 0xffffff);

/**
 * Generates a 24-hex-character ObjectId string compatible with MongoDB.
 * Allows SQLite records created offline to have permanent, globally unique IDs.
 */
export const generateId = (): string => {
  // 4-byte timestamp (seconds)
  const time = Math.floor(Date.now() / 1000).toString(16).padStart(8, '0');
  // 5-byte random value
  const random = crypto.randomBytes(5).toString('hex');
  // 3-byte counter
  counter = (counter + 1) & 0xffffff;
  const count = counter.toString(16).padStart(6, '0');

  return (time + random + count).toLowerCase();
};
