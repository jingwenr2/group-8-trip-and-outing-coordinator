import sqlite3 from 'sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const databasePath = process.env.USER_DATABASE_PATH ||
  fileURLToPath(new URL('./data/users.sqlite', import.meta.url));
mkdirSync(dirname(databasePath), { recursive: true });
const database = new sqlite3.Database(databasePath);

function query(sql, values = []) {
  return new Promise((resolve, reject) => {
    database.get(sql, values, (error, result) => error ? reject(error) : resolve(result));
  });
}

const ready = query(`
  CREATE TABLE IF NOT EXISTS user_profile (
    cognito_sub TEXT NOT NULL PRIMARY KEY,
    name TEXT NOT NULL,
    age INTEGER,
    preferences TEXT NOT NULL,
    photo TEXT NOT NULL
  )
`);

function deserialize(row) {
  return row ? { ...row, age: row.age ?? '', preferences: JSON.parse(row.preferences) } : null;
}

export async function getUserProfile(sub) {
  await ready;
  return deserialize(await query(
    'SELECT name, age, preferences, photo FROM user_profile WHERE cognito_sub = ?', [sub],
  ));
}

export async function saveUserProfile(sub, profile, createOnly) {
  await ready;
  const conflict = createOnly ? 'DO NOTHING' : `DO UPDATE SET
    name = excluded.name, age = excluded.age, preferences = excluded.preferences, photo = excluded.photo`;
  const row = await query(`
    INSERT INTO user_profile (cognito_sub, name, age, preferences, photo) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(cognito_sub) ${conflict}
    RETURNING name, age, preferences, photo
  `, [sub, profile.name, profile.age, JSON.stringify(profile.preferences), profile.photo]);
  return row ? deserialize(row) : getUserProfile(sub);
}
