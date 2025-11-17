import { Router, Request, Response } from 'express';
import { isAuthenticated, auditLog } from '../middleware/auth';
import { query } from '../../database';

const router = Router();

// Apply authentication to all routes
router.use(isAuthenticated);

// Get user profile
router.get('/profile', async (req: Request, res: Response) => {
  try {
    const user = req.user as any;

    const result = await query(
      `SELECT id, email, name, avatar, created_at, last_login
       FROM users
       WHERE id = $1`,
      [user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile'
    });
  }
});

// Update user profile
router.put('/profile',
  auditLog('UPDATE_PROFILE'),
  async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const { name } = req.body;

      if (!name) {
        return res.status(400).json({
          success: false,
          message: 'Name is required'
        });
      }

      const result = await query(
        `UPDATE users
         SET name = $1
         WHERE id = $2
         RETURNING id, email, name, avatar, created_at, last_login`,
        [name, user.id]
      );

      res.json({
        success: true,
        data: result.rows[0],
        message: 'Profile updated successfully'
      });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update profile'
      });
    }
  }
);

// Get user activity logs
router.get('/activity', async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    const result = await query(
      `SELECT action, resource_type, resource_id, details, ip_address, created_at
       FROM audit_logs
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [user.id, limit, offset]
    );

    const countResult = await query(
      'SELECT COUNT(*) as total FROM audit_logs WHERE user_id = $1',
      [user.id]
    );

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        total: parseInt(countResult.rows[0].total),
        limit,
        offset,
        hasMore: parseInt(countResult.rows[0].total) > offset + limit
      }
    });
  } catch (error) {
    console.error('Get activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch activity logs'
    });
  }
});

// Get active sessions
router.get('/sessions', async (req: Request, res: Response) => {
  try {
    const user = req.user as any;

    const result = await query(
      `SELECT id, ip_address, user_agent, created_at, expires_at
       FROM user_sessions
       WHERE user_id = $1 AND expires_at > CURRENT_TIMESTAMP
       ORDER BY created_at DESC`,
      [user.id]
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sessions'
    });
  }
});

// Revoke a specific session
router.delete('/sessions/:id',
  auditLog('REVOKE_SESSION'),
  async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const { id } = req.params;

      const result = await query(
        'DELETE FROM user_sessions WHERE id = $1 AND user_id = $2 RETURNING id',
        [id, user.id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Session not found'
        });
      }

      res.json({
        success: true,
        message: 'Session revoked successfully'
      });
    } catch (error) {
      console.error('Revoke session error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to revoke session'
      });
    }
  }
);

// Get user statistics
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const user = req.user as any;

    // Get repository count
    const repoCount = await query(
      'SELECT COUNT(*) as count FROM repositories WHERE user_id = $1',
      [user.id]
    );

    // Get active sessions count
    const sessionCount = await query(
      'SELECT COUNT(*) as count FROM user_sessions WHERE user_id = $1 AND expires_at > CURRENT_TIMESTAMP',
      [user.id]
    );

    // Get recent activity count (last 7 days)
    const activityCount = await query(
      `SELECT COUNT(*) as count FROM audit_logs
       WHERE user_id = $1 AND created_at > CURRENT_TIMESTAMP - INTERVAL '7 days'`,
      [user.id]
    );

    res.json({
      success: true,
      data: {
        repositories: parseInt(repoCount.rows[0].count),
        activeSessions: parseInt(sessionCount.rows[0].count),
        recentActivity: parseInt(activityCount.rows[0].count)
      }
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics'
    });
  }
});

export default router;
