import { Router } from 'express';
import passport from '../config/passport';
import jwt from 'jsonwebtoken';
import { query } from '../../database';
import { isAuthenticated } from '../middleware/auth';

const router = Router();

// Google OAuth login
router.get('/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    prompt: 'select_account'
  })
);

// Google OAuth callback
router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: '/login' }),
  async (req, res) => {
    try {
      const user = req.user as any;

      // Generate JWT token
      const token = jwt.sign(
        {
          userId: user.id,
          email: user.email
        },
        process.env.JWT_SECRET!,
        { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
      );

      // Store session in database
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24);

      await query(
        `INSERT INTO user_sessions (user_id, token_hash, expires_at, ip_address, user_agent)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          user.id,
          token.substring(0, 50), // Store hash/prefix for reference
          expiresAt,
          req.ip,
          req.headers['user-agent']
        ]
      );

      // Set secure cookie
      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
      });

      // Redirect to frontend
      const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
      res.redirect(`${clientUrl}/dashboard?token=${token}`);
    } catch (error) {
      console.error('OAuth callback error:', error);
      res.redirect('/login?error=auth_failed');
    }
  }
);

// Get current user
router.get('/me', isAuthenticated, async (req, res) => {
  try {
    const user = req.user as any;
    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user information'
    });
  }
});

// Logout
router.post('/logout', isAuthenticated, async (req, res) => {
  try {
    const user = req.user as any;

    // Remove user sessions from database
    await query('DELETE FROM user_sessions WHERE user_id = $1', [user.id]);

    // Log audit
    await query(
      'INSERT INTO audit_logs (user_id, action) VALUES ($1, $2)',
      [user.id, 'LOGOUT']
    );

    // Destroy session
    req.logout((err) => {
      if (err) {
        console.error('Logout error:', err);
      }
    });

    // Clear cookie
    res.clearCookie('token');

    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to logout'
    });
  }
});

// Check authentication status
router.get('/status', (req, res) => {
  res.json({
    success: true,
    authenticated: req.isAuthenticated(),
    user: req.isAuthenticated() ? req.user : null
  });
});

export default router;
