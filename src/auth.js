const jwt = require('jsonwebtoken');
const db = require('./db');
const publicUser = { id: true, email: true, name: true, role: true };
function secret() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('Set JWT_SECRET (32+ characters)');
  return process.env.JWT_SECRET;
}
function accessToken(user) {
  return jwt.sign({}, secret(), { algorithm: 'HS256', subject: String(user.id), expiresIn: '15m', audience: 'blog-api' });
}
async function identify(token) {
  const { sub } = jwt.verify(token, secret(), { algorithms: ['HS256'], audience: 'blog-api' });
  return db.user.findUnique({ where: { id: Number(sub) }, select: publicUser });
}
async function authenticate(req, res, next) {
  try {
    req.user = await identify((req.get('authorization') || '').replace(/^Bearer /i, ''));
  } catch (err) {
    if (!(err instanceof jwt.JsonWebTokenError)) return next(err);
  }
  if (!req.user) return res.status(401).json({ error: 'Authentication required' });
  next();
}
function roles(...allowed) {
  return (req, res, next) => allowed.includes(req.user.role) ? next() : res.status(403).json({ error: 'Forbidden' });
}
module.exports = { publicUser, identify, authenticate, roles, accessToken, secret };
