const { Pool, types } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

types.setTypeParser(1082, (val) => val);

const isProduction = process.env.RENDER === 'true';
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

const initDatabase = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role VARCHAR(20) DEFAULT 'standard_user',
        status VARCHAR(20) DEFAULT 'active',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        color_hex VARCHAR(7) DEFAULT '#3B82F6',
        icon_name VARCHAR(50) DEFAULT 'bookmark'
      );

      CREATE TABLE IF NOT EXISTS habits (
        id SERIAL PRIMARY KEY,
        user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        category_id INT REFERENCES categories(id) ON DELETE SET NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        frequency VARCHAR(50) DEFAULT 'daily',
        frequency_type VARCHAR(50) DEFAULT 'daily',
        frequency_value JSONB DEFAULT '[]'::jsonb,
        target_per_week INT DEFAULT 7,
        target_per_day INT DEFAULT 1,
        unit VARCHAR(50) DEFAULT '',
        score NUMERIC(5, 2) DEFAULT 0.0,
        reminder_time VARCHAR(5),
        is_archived BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS check_ins (
        id SERIAL PRIMARY KEY,
        habit_id INT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
        check_in_date DATE NOT NULL,
        notes TEXT,
        count INT DEFAULT 1,
        status BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(habit_id, check_in_date)
      );

      CREATE TABLE IF NOT EXISTS streaks (
        id SERIAL PRIMARY KEY,
        user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        habit_id INT UNIQUE NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
        current_streak INT DEFAULT 0,
        longest_streak INT DEFAULT 0,
        total_completed INT DEFAULT 0,
        score NUMERIC(5, 2) DEFAULT 0.0,
        last_check_in_date DATE
      );

      CREATE TABLE IF NOT EXISTS todos (
        id SERIAL PRIMARY KEY,
        user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        due_date DATE,
        completed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS audit_logs (
        log_id SERIAL PRIMARY KEY,
        admin_username VARCHAR(50),
        action VARCHAR(100),
        target_user_id INT,
        target_info TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    await pool.query(`
      ALTER TABLE habits ADD COLUMN IF NOT EXISTS frequency VARCHAR(50) DEFAULT 'daily';
      ALTER TABLE habits ADD COLUMN IF NOT EXISTS frequency_type VARCHAR(50) DEFAULT 'daily';
      ALTER TABLE habits ADD COLUMN IF NOT EXISTS frequency_value JSONB DEFAULT '[]'::jsonb;
      ALTER TABLE habits ADD COLUMN IF NOT EXISTS score NUMERIC(5, 2) DEFAULT 0.0;
      ALTER TABLE habits ADD COLUMN IF NOT EXISTS target_per_day INT DEFAULT 1;
      ALTER TABLE habits ADD COLUMN IF NOT EXISTS unit VARCHAR(50) DEFAULT '';
      ALTER TABLE habits ADD COLUMN IF NOT EXISTS tag VARCHAR(50) DEFAULT '';
      ALTER TABLE habits ADD COLUMN IF NOT EXISTS color_hex VARCHAR(7) DEFAULT '';
      ALTER TABLE habits ADD COLUMN IF NOT EXISTS reminder_time VARCHAR(5);
      ALTER TABLE streaks ADD COLUMN IF NOT EXISTS score NUMERIC(5, 2) DEFAULT 0.0;
      ALTER TABLE check_ins ADD COLUMN IF NOT EXISTS count INT DEFAULT 1;
      ALTER TABLE todos ADD COLUMN IF NOT EXISTS description TEXT;
      ALTER TABLE todos ADD COLUMN IF NOT EXISTS due_date DATE;
      ALTER TABLE todos ADD COLUMN IF NOT EXISTS completed BOOLEAN DEFAULT FALSE;
      ALTER TABLE todos ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
      ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS target_user_id INT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'standard_user';
      ALTER TABLE users ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active';
    `);

    await pool.query(`UPDATE users SET role = 'standard_user' WHERE role = 'user' OR role IS NULL;`);

    await pool.query(`
      INSERT INTO categories (name, color_hex, icon_name) VALUES
      ('Health', '#10B981', 'activity'),
      ('Code', '#6366F1', 'terminal'),
      ('Mind', '#F59E0B', 'sun'),
      ('Life', '#EC4899', 'heart'),
      ('Productivity', '#06B6D4', 'check-square'),
      ('Learning', '#8B5CF6', 'book-open')
      ON CONFLICT (name) DO NOTHING;
    `);

    const { rows: adminRows } = await pool.query("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
    if (adminRows.length === 0) {
      const defaultAdminUsername = process.env.ADMIN_USERNAME || 'admin';
      const defaultAdminPassword = process.env.ADMIN_PASSWORD || 'AdminPass123!';
      const defaultAdminEmail = process.env.ADMIN_EMAIL || 'admin@habittracker.local';
      const passwordHash = bcrypt.hashSync(defaultAdminPassword, 10);

      await pool.query(`
        INSERT INTO users (username, email, password_hash, role, status)
        VALUES ($1, $2, $3, 'admin', 'active')
        ON CONFLICT (username) DO UPDATE SET role = 'admin', status = 'active';
      `, [defaultAdminUsername, defaultAdminEmail, passwordHash]);

      console.log(`[SEED] Default admin user initialized: ${defaultAdminUsername}`);
    }

    console.log('PostgreSQL database initialized successfully.');
  } catch (err) {
    console.error('Database initialization error:', err);
  }
};

initDatabase();

module.exports = pool;