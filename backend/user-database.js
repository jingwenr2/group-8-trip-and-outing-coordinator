import sqlite3 from 'sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const databasePath = process.env.USER_DATABASE_PATH ||
  fileURLToPath(new URL('./data/users.sqlite', import.meta.url));
mkdirSync(dirname(databasePath), { recursive: true });
const database = new sqlite3.Database(databasePath);
database.configure('busyTimeout', 5000);

function query(sql, values = []) {
  return new Promise((resolve, reject) => {
    database.get(sql, values, (error, result) => error ? reject(error) : resolve(result));
  });
}

const optionalFields = ['birthdate', 'mbti', 'aboutMe'];
const fields = 'name, age, preferences, photo, birthdate, mbti, aboutMe';
const ready = (async () => {
  await query('BEGIN IMMEDIATE');
  try {
    await query(`
      CREATE TABLE IF NOT EXISTS user_profile (
        cognito_sub TEXT NOT NULL PRIMARY KEY,
        name TEXT NOT NULL,
        age INTEGER,
        preferences TEXT NOT NULL,
        photo TEXT NOT NULL,
        birthdate TEXT NOT NULL DEFAULT '',
        mbti TEXT NOT NULL DEFAULT '',
        aboutMe TEXT NOT NULL DEFAULT ''
      )
    `);
    for (const field of optionalFields) {
      const exists = await query('SELECT 1 FROM pragma_table_info(?) WHERE name = ?', ['user_profile', field]);
      if (!exists) await query(`ALTER TABLE user_profile ADD COLUMN ${field} TEXT NOT NULL DEFAULT ''`);
    }
    await query('COMMIT');
  } catch (error) {
    await query('ROLLBACK');
    throw error;
  }
})();

function deserialize(row) {
  return row ? { ...row, age: row.age ?? '', preferences: JSON.parse(row.preferences) } : null;
}

export async function getUserProfile(sub) {
  await ready;
  return deserialize(await query(
    `SELECT ${fields} FROM user_profile WHERE cognito_sub = ?`, [sub],
  ));
}

export async function saveUserProfile(sub, profile, createOnly) {
  await ready;
  const conflict = createOnly ? 'DO NOTHING' : `DO UPDATE SET
    name = excluded.name, age = excluded.age, preferences = excluded.preferences, photo = excluded.photo,
    birthdate = excluded.birthdate, mbti = excluded.mbti, aboutMe = excluded.aboutMe`;
  const row = await query(`
    INSERT INTO user_profile (cognito_sub, ${fields}) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(cognito_sub) ${conflict}
    RETURNING ${fields}
  `, [sub, profile.name, profile.age, JSON.stringify(profile.preferences), profile.photo,
    profile.birthdate, profile.mbti, profile.aboutMe]);
  return row ? deserialize(row) : getUserProfile(sub);
}
