import { Pool } from "pg";

const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    })
  : new Pool({
      user: process.env.DB_USER || "postgres",
      password: process.env.DB_PASSWORD || "pavlebasket",
      host: process.env.DB_HOST || "localhost",
      database: process.env.DB_NAME || "habit_tracker_db",
      port: Number(process.env.DB_PORT) || 5432,
    });

export default pool;