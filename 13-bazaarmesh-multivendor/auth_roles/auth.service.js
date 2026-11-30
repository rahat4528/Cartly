const crypto = require('crypto');

// In-memory persistent state store for demo & testing
const users = [];

const ROLES = {
  ADMIN: 'admin',
  VENDOR: 'vendor',
  BUYER: 'buyer'
};

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function registerUser({ name, email, password, role = ROLES.BUYER, storefrontName = null }) {
  if (!name || !email || !password) {
    throw new Error('Name, email, and password are required');
  }
  const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    throw new Error('User with this email already registered');
  }

  const validRole = Object.values(ROLES).includes(role) ? role : ROLES.BUYER;
  const user = {
    id: `usr_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    name,
    email: email.toLowerCase(),
    passwordHash: hashPassword(password),
    role: validRole,
    storefrontName: validRole === ROLES.VENDOR ? (storefrontName || `${name}'s Store`) : null,
    createdAt: new Date().toISOString()
  };

  users.push(user);
  return sanitizeUser(user);
}

function loginUser({ email, password }) {
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user || user.passwordHash !== hashPassword(password)) {
    throw new Error('Invalid email or password');
  }
  // Generate session token
  const token = Buffer.from(JSON.stringify({ id: user.id, role: user.role, email: user.email })).toString('base64');
  return {
    user: sanitizeUser(user),
    token
  };
}

function verifyToken(token) {
  try {
    const decoded = JSON.parse(Buffer.from(token, 'base64').toString('utf8'));
    const user = users.find(u => u.id === decoded.id);
    if (!user) return null;
    return sanitizeUser(user);
  } catch (err) {
    return null;
  }
}

function sanitizeUser(user) {
  const { passwordHash, ...safe } = user;
  return safe;
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authorization header missing or invalid' });
    }
    const token = authHeader.split(' ')[1];
    const user = verifyToken(token);
    if (!user) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    if (allowedRoles.length && !allowedRoles.includes(user.role)) {
      return res.status(403).json({ error: `Forbidden: Requires one of [${allowedRoles.join(', ')}]` });
    }
    req.user = user;
    next();
  };
}

module.exports = {
  ROLES,
  users,
  registerUser,
  loginUser,
  verifyToken,
  requireRole,
  hashPassword
};
