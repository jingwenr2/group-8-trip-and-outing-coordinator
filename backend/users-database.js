//Name, first + last, member id, email, birthday, preferences (list alternative), 
// password, gender, age, photo

// when changing preferences, need to change both "list" and database columns

import sqlite3 from "sqlite3";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const dataDirectory = path.join(__dirname, "data");

mkdirSync(dataDirectory, { recursive: true });
const databasePath = join(dataDirectory, "users.sqlite");

const database = new sqlite3.Database(databasePath, (error) => {
    if (error) {
        console.error("Database connection error:", error);
    } else {
        console.log("Database connected successfully!");
    }
});

function run(sql, params = []) {
    return new Promise((resolve, reject) => {
        database.run(sql, params, function (error) {
            if (error) reject(error);
            else resolve(this);
        });
    });
}

function get(sql, params = []) {
    return new Promise((resolve, reject) => {
        database.get(sql, params, (error, row) => (error ? reject(error) : resolve(row)));
    });
}

function all(sql, params = []) {
    return new Promise((resolve, reject) => {
        database.all(sql, params, (error, rows) => (error ? reject(error) : resolve(rows)));
    });
}

const databaseReady = (async () => {
    // SQLite does not enforce foreign keys unless this is turned on (per connection)
    await run("PRAGMA foreign_keys = ON");

    await run(`CREATE TABLE IF NOT EXISTS users (
            member_id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL, 
            email TEXT NOT NULL UNIQUE,
            phone_number TEXT,
            birthday DATE,
            age INT NOT NULL,
            image_type TEXT,
            image_data BLOB
    )`);
    await run(`CREATE TABLE IF NOT EXISTS preferences (
        preference_id INTEGER PRIMARY KEY AUTOINCREMENT,
        member_id INTEGER NOT NULL,
        outdoor BOOLEAN NOT NULL,
        indoor BOOLEAN NOT NULL,
        food BOOLEAN NOT NULL,
        sports BOOLEAN NOT NULL,
        culture BOOLEAN NOT NULL,
        entertainment BOOLEAN NOT NULL,
        other BOOLEAN NOT NULL,
        FOREIGN KEY (member_id) REFERENCES users (member_id) ON DELETE CASCADE
    )`);
    await run("CREATE INDEX IF NOT EXISTS idx_preferences_member_id ON preferences (member_id)");
})();

//save user, phone#, age, bday, image details = null by default
export async function saveUser(name, email, phone_number = null, birthday = null, age, image_type = null, image_data = null) {
    await databaseReady;
    const result = await run(
        "INSERT INTO users (name, email, phone_number, birthday, age, image_type, image_data) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [name, email, phone_number, birthday, age, image_type, image_data],
    );
    return result.lastID;
}

//select user by id
export async function getUser(id) {
    await databaseReady;
    return get("SELECT * FROM users WHERE member_id = ?", [id]);
}

export async function convertGGID(memberId) {
    const paddedNumber = String(memberId).padStart(7, '0');
    return `GG-${paddedNumber}`;
}

//save user preferences, default = false
export async function savePreference(member_id, outdoor = false, indoor = false, food = false, sports = false, culture = false, entertainment = false, other = false) {
    await databaseReady;
    const result = await run(
        `INSERT INTO preferences (member_id, outdoor, indoor, food, sports, culture, entertainment, other)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [member_id, outdoor, indoor, food, sports, culture, entertainment, other],
    );
    return result.lastID;
}
//Change to return all preferences = TRUE given a member id
//Need to double check if this function works
const PREFERENCE_COLUMNS = [
    "outdoor", "indoor", "food", "sports", "culture", "entertainment", "other",
];
export async function getPreferences(member_id) {
    await databaseReady;
    const row = await get(
        "SELECT * FROM preferences WHERE member_id = ?",
        [member_id],
    );

    if (!row) return null;

    return PREFERENCE_COLUMNS.filter((column) => row[column] === 1);
}
export async function getPreferenceById(preference_id) {
    await databaseReady;
    return get("SELECT * FROM preferences WHERE preference_id = ?", [preference_id]);
}