import "dotenv/config";
import express from 'express';
import cors from 'cors';
import type{ Habit, User} from './type.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from './db.js';
import { authenticateToken } from './auth.js';
import analyticsRouter, { syncUserTotalStreak } from './analytics.js';
import communityRouter from './community.js';
import settingsRouter from './settings.js';

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
app.use('/api/analytics', analyticsRouter)
app.use('/api/community', communityRouter)
app.use('/api/settings', settingsRouter)


if (!process.env.JWT_SECRET) {
    throw new Error("FATAL: JWT_SECRET is not defined in environment variables.");
}

const JWT_SECRET = process.env.JWT_SECRET;



// Register user
app.post('/api/register/user', async (req, res) => {
    console.log(req.body);
    try {
        const { name, username, email, password } = req.body;

        const existingUser = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

        if (existingUser.rows.length > 0) {
            res.status(400).json({ error: 'Email already in use' });
            return;
        }

        const hiddenPassword = await bcrypt.hash(password, 10);

        const queryText = `
            INSERT INTO users (name, username, email, password)
            VALUES ($1, $2, $3, $4)
            RETURNING id, name, username, email, totalstreak, createdat
        `;

        const values = [name, username, email, hiddenPassword];
        const result = await pool.query(queryText, values);
        const newUser = result.rows[0];

        // Generate JWT token upon registration
        const token = jwt.sign({ userId: newUser.id, email: newUser.email }, JWT_SECRET, { expiresIn: '1d' });

        res.status(201).json({ token, user: newUser });
    } catch (err: any) {
        console.error("Registration Error:", err.message);
        res.status(500).send('Server Error');
    }
});

// Login user
app.post('/api/login/user', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        const textQuery = `
            SELECT * FROM users
            WHERE username = $1
        `;

        const result = await pool.query(textQuery, [username]);

        if (result.rows.length === 0) {
            res.status(401).json({ error: 'Invalid username or password' });
            return;
        }
        
        const user = result.rows[0];

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            res.status(401).json({ error: 'Invalid username or password' });
            return;
        }

        const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '1d' });

        // Strip password before sending user object to frontend
        const { password: _, ...userWithoutPassword } = user;

        res.json({ token, user: userWithoutPassword });
    } catch (err: any) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// GET habits

app.get('/api/habits', authenticateToken, async (req, res) => {

        try {

        const userId = req.query.userId ? Number(req.query.userId) : undefined;

        if (!userId) {
            res.status(200).json([]);
            return;
        }

        const result = await pool.query('SELECT * FROM habits WHERE userid = $1', [userId]);

        const habitLogs = await pool.query(`SELECT * FROM habit_logs JOIN habits ON habit_logs.habit_id = habits.id WHERE habits.userid = $1`, [userId])
    
        const habitDatesById: Record<number, Set<string>> = {};

        for (const row of habitLogs.rows) {
            const dateStr = new Date(row.completed_date).toLocaleDateString('en-CA');
            const habitId = row.habit_id;
            
            if (!habitDatesById[habitId]) {
                habitDatesById[habitId] = new Set<string>();
            }

            habitDatesById[habitId].add(dateStr);
        }

        function getHabitStreak(dateSet: Set<string>) {
            const checkDate = new Date();
            const todayStr = checkDate.toLocaleDateString('en-CA');

            if (!dateSet.has(todayStr)) {
                checkDate.setDate(checkDate.getDate() - 1);
                checkDate.setHours(12, 0, 0, 0)
                const yesterdayStr = checkDate.toLocaleDateString('en-CA');
                if (!dateSet.has(yesterdayStr)) return 0 
            }

            let streak = 0;

            while (dateSet.has(checkDate.toLocaleDateString('en-CA'))) {
                streak++
                checkDate.setHours(12, 0, 0, 0)
                checkDate.setDate(checkDate.getDate() - 1);
            }

            return streak
        }

        const today = new Date().toLocaleDateString('en-CA');

        for (const habit of result.rows) {
            const dateSet = habitDatesById[habit.id] ?? new Set<string>();
            const isComplete = dateSet.has(today);
            const streak = getHabitStreak(dateSet);

            if (!isComplete && habit.metric) {
                if (habit.metric.kind === 'boolean') habit.metric.completed = false;
                else if (habit.metric.kind === 'numeric') habit.metric.current = 0;
                else if (habit.metric.kind === 'timer') habit.metric.durationSeconds = 0;
            }

            await pool.query(
                    'UPDATE habits SET iscomplete = $1, streak = $2, metric = $3 WHERE id = $4',
                    [isComplete, streak, JSON.stringify(habit.metric), habit.id]
                );
        }

        res.status(200).json(result.rows)
  
} catch(err:any) {
        console.error(err.message);
        res.status(500).send('Server Error');
}
})

// PATCH habits streak

app.patch('/api/habits/:id', authenticateToken, async (req, res) => {

    const client = await pool.connect()
    
    try {
        await client.query('BEGIN')
        const habitId = req.params.id;
        const habitResult = await client.query(`SELECT * FROM habits WHERE id = $1`, [habitId]);

        if (habitResult.rows.length === 0) {
            res.status(404).send('Habit not found');
            return;
        }

        const habit = habitResult.rows[0] as Habit;
        const today = new Date().toLocaleDateString('en-CA');

        let newStreak = Number(habit.streak);
        let newLastCompleted = habit.last_completed_date;

        const wasCompleted =
            (habit as any).iscomplete === true ||
            (habit as any).iscomplete === 'true' ||
            (habit as any).iscomplete === 1;

        let finalIsComplete = false;
        let updatedMetric: any = habit.metric;


        const addRowTxt = `
            INSERT INTO habit_logs (habit_id, completed_date) VALUES ($1, $2);
        `;

        const removeRowTxt = `
            DELETE FROM habit_logs WHERE habit_id = $1 AND completed_date = $2
        `;

        const values = [habitId, today];

        if (habit.metric.kind === 'boolean') {
            const { isComplete: incomingIsComplete } = req.body; // boolean from frontend
            finalIsComplete = incomingIsComplete;
            if (finalIsComplete && !wasCompleted) {
                newStreak += 1;
                newLastCompleted = today;
                await client.query(addRowTxt, values);
            } else if (!finalIsComplete && wasCompleted) {
                newStreak = Math.max(0, newStreak - 1);
                newLastCompleted = null;
                await client.query(removeRowTxt, values);
            }

            updatedMetric = {
                kind: 'boolean',
                completed: finalIsComplete,
            };
        } else if (habit.metric.kind === 'numeric') {
            const { increment } = req.body;
            const currentCount = Number(habit.metric.current || 0);
            const targetCount = Number(habit.metric.target || 1);

            const newCurrent = Math.max(0, currentCount + (increment || 0));
            finalIsComplete = newCurrent >= targetCount;

            if (finalIsComplete && !wasCompleted) {
                newStreak += 1;
                newLastCompleted = today;
                await client.query(addRowTxt, values);
            } else if (!finalIsComplete && wasCompleted) {
                newStreak = Math.max(0, newStreak - 1);
                newLastCompleted = null;
                await client.query(removeRowTxt, values);
            }

            updatedMetric = {
                kind: 'numeric',
                current: newCurrent,
                target: targetCount,
            };
        } else if (habit.metric.kind === 'timer') {
            const { durationSeconds } = req.body;
            const currentSeconds = Number(habit.metric.durationSeconds || 0);
            const targetMinutes = Number(habit.metric.targetMinutes || 1);
            const targetSeconds = targetMinutes * 60;

            const newCurrentTime = currentSeconds + (durationSeconds || 0);
            finalIsComplete = newCurrentTime >= targetSeconds;

            if (finalIsComplete && !wasCompleted) {
                newStreak += 1;
                newLastCompleted = today;
                await client.query(addRowTxt, values);
            } else if (!finalIsComplete && wasCompleted) {
                newStreak = Math.max(0, newStreak - 1);
                newLastCompleted = null;
                await client.query(removeRowTxt, values);
            }

            updatedMetric = {
                kind: 'timer',
                durationSeconds: newCurrentTime,
                targetMinutes: targetMinutes,
            };
        }

        const updateResult = await client.query(
            `UPDATE habits
             SET iscomplete = $1,
                 streak = $2,
                 last_completed_date = $3,
                 last_reset_date = $4,
                 metric = $5
             WHERE id = $6
             RETURNING *`,
            [finalIsComplete, newStreak, newLastCompleted, today, JSON.stringify(updatedMetric), habitId]
        );


        const ownerId = Number((habit as any).userid);
        await syncUserTotalStreak(ownerId);

        // Return table of group challenges id and target value rule_type completions
        const completionsResult = await client.query(
            `SELECT group_challenges.id, group_challenges.target_value
            FROM group_challenges
            JOIN challenge_participants ON challenge_participants.challenge_id = group_challenges.id
            WHERE challenge_participants.user_id = $1
            AND group_challenges.rule_type = 'completions'
            AND group_challenges.start_date <= $2
            AND group_challenges.end_date >= $2`,
            [ownerId, today]
        );
        
        const activeDaysResult = await client.query(
            `SELECT group_challenges.id, group_challenges.target_value
                FROM group_challenges
                JOIN challenge_participants ON challenge_participants.challenge_id = group_challenges.id
                WHERE challenge_participants.user_id = $1
                AND group_challenges.rule_type = 'active_days'
                AND group_challenges.start_date <= $2
                AND group_challenges.end_date >= $2`,
                [ownerId, today]
            );

            const streakResult = await client.query(
            `SELECT group_challenges.id,
                    group_challenges.target_value,
                    group_challenges.start_date,
                    group_challenges.end_date,
                    group_members.joined_at
            FROM group_challenges
            JOIN challenge_participants ON challenge_participants.challenge_id = group_challenges.id
            JOIN group_members
            ON group_members.group_id = group_challenges.group_id
            AND group_members.user_id = challenge_participants.user_id
            WHERE challenge_participants.user_id = $1
            AND group_challenges.rule_type = 'streak'
            AND group_challenges.start_date <= $2
            AND group_challenges.end_date >= $2`,
            [ownerId, today]
            );

            const groupResult = await client.query(
                `SELECT group_challenges.id, group_challenges.target_value
                FROM group_challenges
                JOIN challenge_participants ON challenge_participants.challenge_id = group_challenges.id
                WHERE challenge_participants.user_id = $1
                AND group_challenges.rule_type = 'group_total'
                AND group_challenges.start_date <= $2
                AND group_challenges.end_date >= $2`,
                [ownerId, today]
            );

            for (const challenge of completionsResult.rows) {
                const countResult = await client.query(
                    `SELECT COUNT(habit_logs.id)
                    FROM habit_logs
                    JOIN habits ON habits.id = habit_logs.habit_id
                    JOIN group_challenges ON group_challenges.id = $2
                    JOIN group_members
                    ON group_members.group_id = group_challenges.group_id
                    AND group_members.user_id = habits.userid
                    WHERE habits.userid = $1
                    AND habit_logs.completed_date >= GREATEST(group_challenges.start_date, group_members.joined_at::date)
                    AND habit_logs.completed_date <= group_challenges.end_date`,
                    [ownerId, challenge.id]
                );

                const currentValue = Number(countResult.rows[0].count);
                const completedAt = currentValue >= Number(challenge.target_value) ? new Date() : null;

                await client.query(
                    `UPDATE challenge_participants
                    SET current_value = $1, completed_at = $2
                    WHERE challenge_id = $3 AND user_id = $4`,
                    [currentValue, completedAt, challenge.id, ownerId]
    );
}

            // Loop over completionsResult and get the count of every completed habit in the date range
           for (const challenge of activeDaysResult.rows) {
                const countResult = await client.query(
                    `SELECT COUNT(DISTINCT habit_logs.completed_date)
                    FROM habit_logs
                    JOIN habits ON habits.id = habit_logs.habit_id
                    JOIN group_challenges ON group_challenges.id = $2
                    JOIN group_members
                    ON group_members.group_id = group_challenges.group_id
                    AND group_members.user_id = habits.userid
                    WHERE habits.userid = $1
                    AND habit_logs.completed_date >= GREATEST(group_challenges.start_date, group_members.joined_at::date)
                    AND habit_logs.completed_date <= group_challenges.end_date`,
                    [ownerId, challenge.id]
                );

                const currentValue = Number(countResult.rows[0].count);
                const completedAt = currentValue >= Number(challenge.target_value) ? new Date() : null;

                await client.query(
                    `UPDATE challenge_participants
                    SET current_value = $1, completed_at = $2
                    WHERE challenge_id = $3 AND user_id = $4`,
                    [currentValue, completedAt, challenge.id, ownerId]
                );
            }

            for (const challenge of streakResult.rows) {

                const toLocalDay = (val: any): Date => {
                if (val instanceof Date) {
                    return new Date(val.getFullYear(), val.getMonth(), val.getDate());
                }
                const [y, m, d] = val.slice(0, 10).split("-").map(Number);
                return new Date(y, m - 1, d);
            };

            const startDay = toLocalDay(challenge.start_date);
            const joinedDay = challenge.joined_at ? toLocalDay(challenge.joined_at) : startDay;
            const effectiveStartDay = startDay > joinedDay ? startDay : joinedDay;
            const effectiveStartStr = effectiveStartDay.toLocaleDateString('en-CA');

                const logsResult = await client.query(
                    `SELECT DISTINCT habit_logs.completed_date
                    FROM habit_logs
                    JOIN habits ON habits.id = habit_logs.habit_id
                    WHERE habits.userid = $1
                    AND habit_logs.completed_date >= $2
                    AND habit_logs.completed_date <= $3`,
                    [ownerId, effectiveStartStr, challenge.end_date]
                );

                const activeDates = new Set<string>();

                    for (const row of logsResult.rows) {
                        const d = row.completed_date instanceof Date
                            ? row.completed_date
                            : new Date(row.completed_date);
                        activeDates.add(d.toLocaleDateString('en-CA'));
                    }

                    let currentStreak = 0;
                    let bestStreak = 0;

                    const cursor = new Date(effectiveStartDay);
                    const endDay = toLocalDay(challenge.end_date);
                    const todayDay = toLocalDay(today);
                    const endBound = endDay < todayDay ? endDay : todayDay;

                    while (cursor <= endBound) {
                        const key = cursor.toLocaleDateString('en-CA');
                        if (activeDates.has(key)) {
                            currentStreak += 1;
                            if (currentStreak > bestStreak) {
                                bestStreak = currentStreak;
                            }
                        } else {
                            currentStreak = 0;
                        }
                        cursor.setDate(cursor.getDate() + 1);
                    }

                    const completedAt = bestStreak >= Number(challenge.target_value) ? new Date() : null;

                    await client.query(
                        `UPDATE challenge_participants
                        SET current_value = $1, completed_at = $2
                        WHERE challenge_id = $3 AND user_id = $4`,
                        [bestStreak, completedAt, challenge.id, ownerId]
                    );
            }

            for (const challenge of groupResult.rows) {
                const countResult = await client.query(
                    `SELECT COUNT(DISTINCT habit_logs.id)
                    FROM habit_logs
                    JOIN habits ON habits.id = habit_logs.habit_id
                    JOIN group_challenges ON group_challenges.id = $1
                    JOIN group_members
                    ON group_members.group_id = group_challenges.group_id
                    AND group_members.user_id = habits.userid
                    WHERE group_challenges.id = $1
                    AND habit_logs.completed_date >= GREATEST(group_challenges.start_date, group_members.joined_at::date)
                    AND habit_logs.completed_date <= group_challenges.end_date`,
                    [challenge.id]
                );

                const currentValue = Number(countResult.rows[0].count);
                const completedAt = currentValue >= Number(challenge.target_value) ? new Date() : null;

                await client.query(
                    `UPDATE challenge_participants
                    SET current_value = $1, completed_at = $2
                    WHERE challenge_id = $3`,
                    [currentValue, completedAt, challenge.id]
                );
            }

            await client.query('COMMIT');

            res.status(201).json(updateResult.rows[0]);
        } catch (err: any) {
            console.error("PATCH Error:", err.message);
            try {
                await client.query('ROLLBACK');
            } catch (rbErr: any) {
                console.error("ROLLBACK Error:", rbErr.message);
            }
            res.status(500).send('Server Error');
        } finally {
            client.release();
        }
    });

    // POST habits

    app.post('/api/habits', authenticateToken, async (req, res) => {
        try{

        const queryText = `
        INSERT INTO habits ( userid, title, category, metric, streak, iscomplete)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
        `;

        const values = [ req.body.userId, req.body.title, req.body.category, req.body.metric, req.body.streak, req.body.isComplete];
        const result = await pool.query(queryText, values);

        res.status(201).json(result.rows[0])
    } catch(err: any) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
    })

// PUT habits

app.put('/api/habits/:id', authenticateToken, async (req, res) => {
    try {
        const habitId = Number(req.params.id);
        const {title, category, streak, isComplete, metric} = req.body;

        const queryText = `
            UPDATE habits
            SET title = $1, category = $2, streak = $3, iscomplete = $4, metric = $5
            WHERE id = $6
            RETURNING *
        `

        const value = [title, category, streak, isComplete, JSON.stringify(metric), habitId];

        const result = await pool.query(queryText, value);

        if (result.rowCount === 0) {
            res.status(404).json({ message: 'Habit not found' });
            return;
        }

        res.status(200).json(result.rows[0]);

    } catch (err: any) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }  
});

// DELETE habits

app.delete('/api/habits/:id', authenticateToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const habitId = Number(req.params.id);
    if (!Number.isInteger(habitId) || habitId <= 0) {
      return res.status(400).json({ message: 'Invalid habit ID' });
    }

    const userId = (req as any).user?.id ?? (req as any).user?.userId;

    await client.query('BEGIN');

    await client.query('DELETE FROM habit_logs WHERE habit_id = $1', [habitId]);

    const result = await client.query(
    `DELETE FROM habits
    WHERE id = $1 AND userid = $2
    RETURNING *`,
    [habitId, userId]
    );

    await client.query('COMMIT');

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    return res.status(200).json(result.rows[0]);
  } catch (err: any) {
    await client.query('ROLLBACK');
    console.error('DELETE /api/habits/:id error:', err.code, err.message);

    if (err.code === '23503') {
      return res.status(409).json({ message: 'Cannot delete habit while related records exist' });
    }

    return res.status(500).json({ message: 'Server Error' });
  } finally {
    client.release();
  }
});

// Connection check

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

app.get('/api/test-db', async (req, res) => {
   try{
    const result = await pool.query('SELECT NOW()')
    res.json({ message: 'Database connected successfully!', time: result.rows[0] });
   } catch(err: any) {
    console.error(err.message);
    res.status(500).send('Server Error');
   }
})
