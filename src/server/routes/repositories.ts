import { Router, Request, Response } from 'express';
import { isAuthenticated, auditLog, userRateLimit } from '../middleware/auth';
import { query } from '../../database';
import { Repository } from '../../types';

const router = Router();

// Apply authentication to all routes
router.use(isAuthenticated);

// Get all repositories for current user
router.get('/', async (req: Request, res: Response) => {
  try {
    const user = req.user as any;

    const result = await query(
      `SELECT id, name, url, description, is_active, created_at, updated_at
       FROM repositories
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [user.id]
    );

    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length
    });
  } catch (error) {
    console.error('Get repositories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch repositories'
    });
  }
});

// Get single repository
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const { id } = req.params;

    const result = await query(
      `SELECT id, name, url, description, is_active, created_at, updated_at
       FROM repositories
       WHERE id = $1 AND user_id = $2`,
      [id, user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Repository not found'
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Get repository error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch repository'
    });
  }
});

// Create new repository
router.post('/',
  userRateLimit(20, 60000), // 20 requests per minute
  auditLog('CREATE_REPOSITORY'),
  async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const { name, url, description } = req.body;

      // Validation
      if (!name || !url) {
        return res.status(400).json({
          success: false,
          message: 'Name and URL are required'
        });
      }

      // Validate URL format
      try {
        new URL(url);
      } catch {
        return res.status(400).json({
          success: false,
          message: 'Invalid URL format'
        });
      }

      // Check if repository already exists for this user
      const existing = await query(
        'SELECT id FROM repositories WHERE user_id = $1 AND url = $2',
        [user.id, url]
      );

      if (existing.rows.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'Repository with this URL already exists'
        });
      }

      // Create repository
      const result = await query(
        `INSERT INTO repositories (user_id, name, url, description)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, url, description, is_active, created_at, updated_at`,
        [user.id, name, url, description || null]
      );

      res.status(201).json({
        success: true,
        data: result.rows[0],
        message: 'Repository created successfully'
      });
    } catch (error) {
      console.error('Create repository error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create repository'
      });
    }
  }
);

// Update repository
router.put('/:id',
  auditLog('UPDATE_REPOSITORY'),
  async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const { id } = req.params;
      const { name, url, description, is_active } = req.body;

      // Check if repository exists and belongs to user
      const existing = await query(
        'SELECT id FROM repositories WHERE id = $1 AND user_id = $2',
        [id, user.id]
      );

      if (existing.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Repository not found'
        });
      }

      // Validate URL if provided
      if (url) {
        try {
          new URL(url);
        } catch {
          return res.status(400).json({
            success: false,
            message: 'Invalid URL format'
          });
        }
      }

      // Build update query dynamically
      const updates: string[] = [];
      const values: any[] = [];
      let paramCount = 1;

      if (name !== undefined) {
        updates.push(`name = $${paramCount++}`);
        values.push(name);
      }
      if (url !== undefined) {
        updates.push(`url = $${paramCount++}`);
        values.push(url);
      }
      if (description !== undefined) {
        updates.push(`description = $${paramCount++}`);
        values.push(description);
      }
      if (is_active !== undefined) {
        updates.push(`is_active = $${paramCount++}`);
        values.push(is_active);
      }

      if (updates.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No fields to update'
        });
      }

      values.push(id, user.id);

      const result = await query(
        `UPDATE repositories
         SET ${updates.join(', ')}
         WHERE id = $${paramCount} AND user_id = $${paramCount + 1}
         RETURNING id, name, url, description, is_active, created_at, updated_at`,
        values
      );

      res.json({
        success: true,
        data: result.rows[0],
        message: 'Repository updated successfully'
      });
    } catch (error) {
      console.error('Update repository error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update repository'
      });
    }
  }
);

// Delete repository
router.delete('/:id',
  auditLog('DELETE_REPOSITORY'),
  async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const { id } = req.params;

      const result = await query(
        'DELETE FROM repositories WHERE id = $1 AND user_id = $2 RETURNING id',
        [id, user.id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Repository not found'
        });
      }

      res.json({
        success: true,
        message: 'Repository deleted successfully'
      });
    } catch (error) {
      console.error('Delete repository error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete repository'
      });
    }
  }
);

// Toggle repository active status
router.patch('/:id/toggle',
  auditLog('TOGGLE_REPOSITORY'),
  async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const { id } = req.params;

      const result = await query(
        `UPDATE repositories
         SET is_active = NOT is_active
         WHERE id = $1 AND user_id = $2
         RETURNING id, name, url, description, is_active, created_at, updated_at`,
        [id, user.id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Repository not found'
        });
      }

      res.json({
        success: true,
        data: result.rows[0],
        message: 'Repository status toggled successfully'
      });
    } catch (error) {
      console.error('Toggle repository error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to toggle repository status'
      });
    }
  }
);

// Get repository statistics
router.get('/stats/summary', async (req: Request, res: Response) => {
  try {
    const user = req.user as any;

    const stats = await query(
      `SELECT
         COUNT(*) as total,
         COUNT(*) FILTER (WHERE is_active = true) as active,
         COUNT(*) FILTER (WHERE is_active = false) as inactive
       FROM repositories
       WHERE user_id = $1`,
      [user.id]
    );

    res.json({
      success: true,
      data: stats.rows[0]
    });
  } catch (error) {
    console.error('Get repository stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch repository statistics'
    });
  }
});

export default router;
