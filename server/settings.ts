import express from "express"
import { authenticateToken } from "./auth.js"
import pool from "./db.js";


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

router.patch('/profile', authenticateToken, (req, res) => {
    try {} catch (err) {}
})

router.patch('/password', authenticateToken, (req, res) => {
    try {} catch (err) {}
})


export default router