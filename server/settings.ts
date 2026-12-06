import express from "express"
import { authenticateToken } from "./auth.js"
import pool from "./db.js";
import bcrypt from 'bcrypt';


const router = express.Router() 

router.delete('/', authenticateToken, async (req, res) => {
    const client = await pool.connect();

    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized: user not found' });
        }

        await client.query('BEGIN');

        await client.query(
            `DELETE FROM habit_logs
             WHERE habit_id IN (
                 SELECT id FROM habits WHERE userid = $1
             )`,
            [userId]
        );

 
        await client.query(
            `DELETE FROM habits WHERE userid = $1`,
            [userId]
        );

       
        await client.query(
            `DELETE FROM milestone_reactions
             WHERE user_id = $1
             OR milestone_id IN (
                 SELECT id FROM community_milestones WHERE user_id = $1
             )`,
            [userId]
        );

        await client.query(
            `DELETE FROM community_milestones WHERE user_id = $1`,
            [userId]
        );

      
        await client.query(
            `DELETE FROM challenge_participants WHERE user_id = $1`,
            [userId]
        );

        await client.query(
            `DELETE FROM group_members WHERE user_id = $1`,
            [userId]
        );

   
        const result = await client.query(
            `DELETE FROM users WHERE id = $1 RETURNING id`,
            [userId]
        );

        if (result.rowCount === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ error: 'User not found' });
        }

        await client.query('COMMIT');

        return res.status(200).json({ message: `User ${userId} deleted` });
    } catch (err: any) {
        console.error('Remove user error:', err.message);
        try {
            await client.query('ROLLBACK');
        } catch (rbErr: any) {
            console.error('ROLLBACK Error:', rbErr.message);
        }
        return res.status(500).json({ error: err.message || 'Server Error' });
    } finally {
        client.release();
    }
});

router.patch('/profile', authenticateToken, async (req, res) => {
    const client = await pool.connect();

    try {
        const { name, username, email } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized: user not found' });
        }

        if (
            !name ||
            !username ||
            !email ||
            typeof name !== 'string' ||
            typeof username !== 'string' ||
            typeof email !== 'string'
        ) {
            return res.status(400).json({
                error: 'Invalid input',
            });
        }

        const trimmedName = name.trim();
        const trimmedUsername = username.trim();
        const trimmedEmail = email.trim().toLowerCase();

        await client.query('BEGIN');

        const updatedResult = await client.query(
            `UPDATE users
             SET name = $1, username = $2, email = $3
             WHERE id = $4
             RETURNING id, name, username, email`,
            [trimmedName, trimmedUsername, trimmedEmail, userId]
        );

        if (updatedResult.rowCount === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ error: 'User not found' });
        }

        await client.query('COMMIT');

        return res.status(200).json({
            message: 'User profile updated successfully',
            user: updatedResult.rows[0],
        });
    } catch (err: any) {
        console.error('Update user profile:', err.message);
        try {
            await client.query('ROLLBACK');
        } catch (rbErr: any) {
            console.error('ROLLBACK Error:', rbErr.message);
        }

        if (err?.code === '23505') {
            return res.status(409).json({ error: 'Username or email is already in use' });
        }

        return res.status(500).json({ error: err.message || 'Server Error' });
    } finally {
        client.release();
    }
});

router.patch('/password', authenticateToken, async (req, res) => {
    const client = await pool.connect();

    try {
        const { previousPassword, newPassword } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized: user not found' });
        }

        if (
            typeof previousPassword !== 'string' ||
            typeof newPassword !== 'string' ||
            !previousPassword ||
            newPassword.length < 6
        ) {
            return res.status(400).json({
                error: 'Previous password and a new password (min 6 chars) are required',
            });
        }

        await client.query('BEGIN');

        const resultUser = await client.query(
            `SELECT id, password FROM users WHERE id = $1`,
            [userId]
        );

        if (resultUser.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ error: 'User not found' });
        }

        const isMatch = await bcrypt.compare(previousPassword, resultUser.rows[0].password);

        if (!isMatch) {
            await client.query('ROLLBACK');
            return res.status(400).json({ error: 'Previous password is incorrect' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await client.query(
            `UPDATE users SET password = $1 WHERE id = $2`,
            [hashedPassword, userId]
        );

        await client.query('COMMIT');

        return res.status(200).json({ message: 'Password changed successfully' });
    } catch (err: any) {
        console.error('Change password:', err.message);
        try {
            await client.query('ROLLBACK');
        } catch (rbErr: any) {
            console.error('ROLLBACK Error:', rbErr.message);
        }
        return res.status(500).json({ error: err.message || 'Server Error' });
    } finally {
        client.release();
    }
});

export default router