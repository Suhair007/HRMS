const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Organisation, User } = require('../models');
const { createLog } = require('../utils/logger');

/**
 * Register a new organisation and admin user
 */
async function register(req, res, next) {
  try {
    const { orgName, adminName, email, password } = req.body;

    // Validation
    if (!orgName || !email || !password) {
      return res.status(400).json({
        message: 'Missing required fields',
        required: ['orgName', 'email', 'password'],
      });
    }

    // Check if email already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    // Create organisation
    const organisation = await Organisation.create({ name: orgName });

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);

    // Create admin user
    const user = await User.create({
      organisation_id: organisation.id,
      email,
      password_hash,
      name: adminName || null,
    });

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, orgId: organisation.id },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    // Log organisation creation
    await createLog(organisation.id, user.id, 'organisation_created', {
      organisationId: organisation.id,
      organisationName: organisation.name,
    });

    res.status(201).json({
      message: 'Organisation and user created successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        organisationId: organisation.id,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Login user
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required',
      });
    }

    // Find user with organisation
    const user = await User.findOne({
      where: { email },
      include: [{ model: Organisation, as: 'organisation' }],
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, orgId: user.organisation_id },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    // Log login action
    await createLog(user.organisation_id, user.id, 'login', {
      userId: user.id,
      email: user.email,
    });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        organisationId: user.organisation_id,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Logout user (logs the action)
 */
async function logout(req, res, next) {
  try {
    const { orgId, userId } = req.user;

    // Log logout action
    await createLog(orgId, userId, 'logout', {
      userId,
    });

    res.json({ message: 'Logout successful' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  logout,
};

