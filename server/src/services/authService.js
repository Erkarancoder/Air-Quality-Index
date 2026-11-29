const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'air_quality_secret_jwt_key_2026_dev';
const JWT_EXPIRE = process.env.JWT_EXPIRE || '7d';

/**
 * Authentication Service
 */
class AuthService {
  constructor() {
    // In-memory mock store before MongoDB collection activation in Phase 4
    this.users = [];
  }

  async register({ name, email, password }) {
    const existing = this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      const err = new Error('A user account with this email address already exists');
      err.statusCode = 409;
      err.code = 'USER_ALREADY_EXISTS';
      throw err;
    }

    // Password Hashing (10 Salt Rounds)
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = {
      id: `usr-${Date.now()}`,
      name,
      email: email.toLowerCase(),
      passwordHash,
      defaultCity: 'Delhi',
      createdAt: new Date().toISOString(),
    };

    this.users.push(newUser);

    const token = this.generateToken(newUser);

    return {
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        defaultCity: newUser.defaultCity,
      },
      token,
    };
  }

  async login({ email, password }) {
    const user = this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      const err = new Error('Invalid email or password combination');
      err.statusCode = 401;
      err.code = 'INVALID_CREDENTIALS';
      throw err;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      const err = new Error('Invalid email or password combination');
      err.statusCode = 401;
      err.code = 'INVALID_CREDENTIALS';
      throw err;
    }

    const token = this.generateToken(user);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        defaultCity: user.defaultCity,
      },
      token,
    };
  }

  generateToken(user) {
    return jwt.sign(
      { id: user.id, email: user.email, name: user.name },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRE }
    );
  }
}

module.exports = new AuthService();
