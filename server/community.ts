import express from 'express';
import { authenticateToken } from './auth.js';
import pool from './db.js';

const router = express.Router();

const STREAK_MILESTONES = [3, 5, 10, 15, 20, 30, 50, 75, 100];

console.log('authenticateToken type:', typeof authenticateToken);
 
async function cleanupExpiredChallenges() {
    const today = new Date().toLocaleDateString('en-CA');
    const client = await pool.connect();

    try{
        await client.query('BEGIN')

        await client.query(`
            DELETE FROM challenge_participants
            WHERE challenge_id IN (
                SELECT id FROM group_challenges WHERE end_date::date <= $1::date
            )`, [today])

        await client.query(
            `DELETE FROM group_challenges
             WHERE end_date::date <= $1::date
            `, [today]
        )

        await client.query('COMMIT')
    } 
    catch(err){
        await client.query('ROLLBACK');
        console.error('Cleanup error:', err);
    } 
    finally {
        client.release();
    }
}

cleanupExpiredChallenges();
setInterval(cleanupExpiredChallenges, 60 * 60 * 1000);

// GROUP CHALLENGES ROUTES

router.get('/challenges', authenticateToken, async (req, res) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ message: 'Error user not found' });
        }

        const queryTxt = `
            SELECT
                gc.id,
                gc.group_id,
                gc.title,
                gc.rule_type,
                gc.start_date,
                gc.end_date,
                gc.target_value,
                cp.current_value,
                cp.completed_at
            FROM challenge_participants cp
            JOIN group_challenges gc ON cp.challenge_id = gc.id
            JOIN group_members gm ON gc.group_id = gm.group_id
            WHERE cp.user_id = $1 AND gm.user_id = $1
            ORDER BY gc.end_date ASC, gc.id ASC
        `;

        const result = await pool.query(queryTxt, [userId]);

        const participantsResult = await pool.query(
            `
            SELECT
                cp.id,
                cp.challenge_id,
                cp.current_value,
                cp.completed_at,
                UPPER(LEFT(u.name, 1)) AS initial
                FROM challenge_participants cp
                JOIN users u ON cp.user_id = u.id
                WHERE cp.challenge_id IN(
                    SELECT cp2.challenge_id
                    FROM challenge_participants cp2
                    JOIN group_challenges gc ON gc.id = cp2.challenge_id 
                    JOIN group_members gm ON gm.group_id = gc.group_id
                    WHERE cp2.user_id = $1 AND gm.user_id = $1 
                )
            ORDER BY cp.challenge_id ASC, cp.current_value DESC
            `,
            [userId]
        );

        const participantsByChallenge = new Map<
            number,
            Array<{
                id: number;
                initial: string;
                current_value: number;
                completed_at: string | null;
            }>
        >();

        for (const row of participantsResult.rows) {
            const list = participantsByChallenge.get(row.challenge_id) ?? [];
            list.push({
                id: row.id,
                initial: row.initial,
                current_value: row.current_value,
                completed_at: row.completed_at,
            });
            participantsByChallenge.set(row.challenge_id, list);
        }

        const challenges = result.rows.map((challenge) => ({
            ...challenge,
            participants: participantsByChallenge.get(challenge.id) ?? [],
        }));

        return res.status(200).json({ challenges });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: 'Error occurred while fetching challenges' });
    }
});


router.post('/challenges', authenticateToken, async (req, res) => {

    const client = await pool.connect();

    try {
        const {group_id, title, rule_type, target_value, start_date, end_date} = req.body;
        const allowedRules = ['completions', 'streak', 'active_days', 'group_total'];
        const parsedTarget = Number(target_value);
        const start = new Date(start_date);
        const end = new Date(end_date);

        if (!group_id ||
            !title?.trim() ||
            !allowedRules.includes(rule_type) ||
            !Number.isFinite(parsedTarget) ||
            parsedTarget <= 0 ||
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime()) ||
            start >= end
        ) {
            return res.status(400).json({ message: 'Invalid or missing challenge fields' });
        }

        await client.query('BEGIN')

        const insertChallenge = await client.query(
                `INSERT INTO group_challenges (group_id, title, rule_type, target_value, start_date, end_date)
                VALUES ($1, $2, $3, $4, $5, $6)
                RETURNING *`,
                [group_id, title.trim(), rule_type, parsedTarget, start.toISOString(), end.toISOString()]
            )

        const challenge = insertChallenge.rows[0];
        
        await client.query(
          `INSERT INTO challenge_participants (challenge_id, user_id)
           SELECT $1, user_id 
           FROM group_members
           WHERE group_id = $2
           ON CONFLICT (challenge_id, user_id) DO NOTHING
          `, [challenge.id, group_id]
        )

        await client.query('COMMIT');

        res.status(201).json({ message: 'Challenge added successfully', challenge });
    } catch (err) {
        await client.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ error: 'Failed to create group challenge' });
  } finally {
        client.release();
  }
})

// GROUP ROUTES

router.get('/', authenticateToken, async (req, res) => {
    try{
        
        const userId = req.user?.userId;

    if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    const groupResult = await pool.query(`
        SELECT
        community_groups.id,
        community_groups.slug,
        community_groups.group_title,
        community_groups.category,
        COUNT(group_members.user_id) AS members_count
        FROM community_groups
        LEFT OUTER JOIN group_members
        ON community_groups.id = group_members.group_id
        GROUP BY
        community_groups.id,
        community_groups.slug,
        community_groups.group_title,
        community_groups.category
        ORDER BY community_groups.id;
        `)

    const joinedResult = await pool.query(`
        SELECT group_id FROM group_members WHERE user_id = $1 
        `, [userId]
    )

    const joinedGroupIds = new Set(joinedResult.rows.map((row) => row.group_id))
    
    const groups = groupResult.rows.map((group) => ({
            ...group,
            members_count: Number(group.members_count),
            is_member: joinedGroupIds.has(group.id),
        }))

        return res.status(200).json({groups});

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch data' })
    }
})

router.post('/:groupId', authenticateToken, async (req, res) => {

    const client = await pool.connect()

    try{

        const userId = req.user?.userId;
        const groupId = req.params.groupId;
        const today = new Date();

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        
        const isMember = await client.query(`
            SELECT group_id FROM group_members WHERE user_id = $1 AND group_id = $2
            `, [userId, groupId])
            
            if (isMember.rows.length > 0) {
                return res.status(200).json({message: 'User is already a member'});
            }

            await client.query('BEGIN')
        
            await client.query(`
            INSERT INTO group_members (group_id, user_id, joined_at)
            VALUES ($1, $2, $3)    
            `, [groupId, userId, today])
        
            await client.query(`
                INSERT INTO challenge_participants (challenge_id, user_id, current_value, completed_at)
                SELECT id, $2, 0, NULL
                FROM group_challenges
                WHERE group_id = $1
                AND end_date >= NOW()
                ON CONFLICT (challenge_id, user_id)
                DO UPDATE SET current_value = 0, completed_at = NULL;`,
                [groupId, userId]
            );

            await client.query('COMMIT')
            
        res.status(201).json({message: 'New member added'});
        }   catch (err: any) {
                console.error("Join group error:", err.message);
            try {
                await client.query('ROLLBACK');
            } catch (rbErr: any) {
                console.error("ROLLBACK Error:", rbErr.message);
            }
                res.status(500).send('Server Error');
            } finally {
            client.release();
            }}
    )

router.delete('/:groupId', authenticateToken, async(req, res) => {

    const client = await pool.connect();

    try{
        const userId = req.user?.userId;
        const groupId = req.params.groupId;

        await client.query('BEGIN')

        await client.query(`
            DELETE FROM challenge_participants 
            WHERE user_id = $1
            AND challenge_id IN (
                SELECT id 
                FROM group_challenges
                WHERE group_id = $2
            )
            `, [userId, groupId])

        const result = await client.query(`
            DELETE FROM group_members WHERE user_id = $1 AND group_id = $2 
            `, [userId, groupId]
        )

        if (result.rowCount === 0) {
            await client.query('ROLLBACK');
            return res.status(403).json({ error: 'Unauthorized' })
        }
        
        await client.query('COMMIT');

        res.status(200).json({ message: 'Left group successfully' })
    } catch (err: any) {
                console.error("Leave group error:", err.message);
            try {
                await client.query('ROLLBACK');
            } catch (rbErr: any) {
                console.error("ROLLBACK Error:", rbErr.message);
            }
                res.status(500).send('Server Error');
            } finally {
            client.release();
            }}
)

    // MILESTONES ROUTES 

    router.get('/milestones', authenticateToken, async (req, res) => {
        try {
            const userId = req.user?.userId;

            if (!userId) {
            res.status(401).json('Error user not found');
            return;
            }

            const usersData = await pool.query(`
            SELECT id, username, totalstreak
            FROM users
            `);

            const groupsData = await pool.query(`
            SELECT
                community_groups.id AS group_id,
                community_groups.group_title,
                group_members.user_id,
                group_members.joined_at
            FROM community_groups
            JOIN group_members ON community_groups.id = group_members.group_id
            `);

            const getStreakMilestones = async () => {
            for (const user of usersData.rows) {
                const usersStreaks: number[] = [];

                for (const milestone of STREAK_MILESTONES) {
                if (Number(user.totalstreak) >= milestone) {
                    usersStreaks.push(milestone);
                }
                }

                if (usersStreaks.length > 0) {
                const max = Math.max(...usersStreaks);

                const queryTxt = `
                    INSERT INTO community_milestones (user_id, milestone_type, milestone_value, message)
                    VALUES ($1, $2, $3, $4)
                    ON CONFLICT (user_id, milestone_type, milestone_value) DO NOTHING
                    RETURNING *
                `;

                const values = [
                    user.id,
                    'streak',
                    max,
                    `${user.username} just hit a ${max} day streak`,
                ];

                await pool.query(queryTxt, values);
                }
            }
            };

            const getJoinedLog: any = async () => {
            const today = new Date().toLocaleDateString('en-CA');

            for (const data of groupsData.rows) {
                if (
                data.joined_at &&
                new Date(data.joined_at).toLocaleDateString('en-CA') === today
                ) {
                const curUserId = data.user_id;

                for (const user of usersData.rows) {
                    if (user.id === curUserId) {
                    const queryTxt = `
                        INSERT INTO community_milestones (user_id, milestone_type, milestone_value, message)
                        VALUES ($1, $2, $3, $4)
                        ON CONFLICT (user_id, milestone_type, milestone_value) DO NOTHING
                        RETURNING *
                    `;

                    const values = [
                        user.id,
                        'group_join',
                        data.group_id,
                        `${user.username} has joined ${data.group_title}`,
                    ];

                    await pool.query(queryTxt, values);
                    }
                }
                }
            }
            };

            await getStreakMilestones();
            await getJoinedLog();

            const REACTION_TYPE = 'clap';

            const milestonesRes = await pool.query(
            `SELECT * FROM community_milestones cm
            WHERE cm.created_at + INTERVAL '3 days' > NOW()
            ORDER BY created_at DESC`
            );

            const reactionsRes = await pool.query(
            `SELECT milestone_id, user_id FROM milestone_reactions WHERE reaction_type = $1`,
            [REACTION_TYPE]
            );

            const countByMilestone = new Map<number, number>();
            const likedByCurrentUser = new Set<number>();

            for (const row of reactionsRes.rows) {
            const currentCount = countByMilestone.get(row.milestone_id) ?? 0;
            countByMilestone.set(row.milestone_id, currentCount + 1);

            if (Number(row.user_id) === Number(userId)) {
                likedByCurrentUser.add(row.milestone_id);
            }
            }

            const milestonesWithReactions = milestonesRes.rows.map((milestone) => ({
            ...milestone,
            reaction_count: countByMilestone.get(milestone.id) ?? 0,
            liked_by_me: likedByCurrentUser.has(milestone.id),
            }));

            console.log(milestonesWithReactions)

            res.status(200).json({
            milestones: milestonesWithReactions,
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: 'Failed to fetch milestones' });
        }
        });

    router.post('/milestones/:id/reactions', authenticateToken, async (req, res) => {
        try {
            const milestoneId = req.params.id;
            const userId = req.user?.userId;

            if (!userId) {
            res.status(401).json('Error user not found');
            return;
            }

            const queryTxt = `
            INSERT INTO milestone_reactions (milestone_id, user_id, reaction_type)
            VALUES ($1, $2, 'clap')
            ON CONFLICT (milestone_id, user_id, reaction_type) DO NOTHING
            RETURNING *
            `;

            const values = [milestoneId, userId];

            const result = await pool.query(queryTxt, values);

            // If reaction already exists
            if (result.rows.length === 0) {
            res.status(200).json({ message: 'Reaction already exists', added: false });
            return;
            }

            res.status(201).json({ reaction: result.rows[0], added: true });
        } catch (err) {
            console.log(err);
            res.status(500).json({ error: 'Failed to add reaction' });
        }
        });

    router.delete('/milestones/:id/reactions', authenticateToken, async (req, res) => {
        try {
            const milestoneId = req.params.id;
            const userId = req.user?.userId;

            if (!userId) {
            res.status(401).json('Error user not found');
            return;
            }

            const queryTxt = `
            DELETE FROM milestone_reactions
            WHERE milestone_id = $1 AND user_id = $2 AND reaction_type = 'clap'
            `;

            const values = [milestoneId, userId];

            const result = await pool.query(queryTxt, values);

            if (result.rowCount === 0) {
            res.status(404).json({ message: 'Reaction not found' });
            return;
            }

            res.status(200).json({ message: 'Reaction removed' });
        } catch (err) {
            console.log(err);
            res.status(500).json({ error: 'Failed to remove reaction' });
        }
        });


    // LEADERBOARD ROUTE    

    router.get('/leaderboard', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json('Error user not found');
      return;
    }

    const result = await pool.query(
      `
      WITH ranked_users AS (
        SELECT
          id,
          name,
          username,
          totalstreak,
          ROW_NUMBER() OVER (ORDER BY totalstreak DESC NULLS LAST, id ASC)::int AS rank
        FROM users
      )
      SELECT id, name, username, totalstreak, rank
      FROM ranked_users
      WHERE rank <= 10 OR id = $1
      ORDER BY rank ASC
      `,
      [userId]
    );

    res.status(200).json({
      resultLeaderBoard: result.rows,
      currentUserId: userId,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Falied to fetch leaderboard data' });
  }
});


   


export default router;


