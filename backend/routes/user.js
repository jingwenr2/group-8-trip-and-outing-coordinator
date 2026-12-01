import express from 'express';
import { getUser, saveUser, savePreference, getPreferences, getPreferenceById,  } from '../users-database.js';

const router = express.Router();

// Handles GET /users/
router.get('/', (req, res) => {
  res.json({ message: 'all users' });
});

// Handles GET /user/:id
router.get('/id/:id', async (req, res, next) => {
  try {
    const result = await getUser(req.params.id);
    if (!result) return res.status(404).json({ message: 'User not found.' });
    return res.json(result);
  } catch (error) {
    return next(error);
  }
});

// Handles POST /user/
router.post('/', (req, res) => {
  res.status(201).json(req.body);
});

// /users/temp-user
// creates placeholder users and preferences
router.get('/temp-user', async (req, res) => {
    let name = "UserB";
    let email = "userb@example.com";
    //let phone_number = "123-456-7890";
    //let birthday = "1990-01-01";
    let age = 34;
    const memberId = await saveUser(name, email, null, null, age);
    res.status(201).json({ memberId });
});

// /users/makePreference/:memberId
// currently creates true on pref1 & false for the rest
router.get('/makePreference/:memberId', async (req, res) => {
    const { memberId } = req.params;
    const preferenceId = await savePreference(memberId, true);
    const preferences = await getPreferenceById(preferenceId);
    res.status(200).json({ preferences });
});

// /users/preferences/:memberId
// retrieves all preferences for a given member
router.get('/preferences/:memberId', async (req, res) => {
    try {
        const { memberId } = req.params;
        const preferences = await getPreferences(memberId);

        if (!preferences) {
            return res.status(404).json({ error: 'Member not found' });
        }

        res.status(200).json({ preferences });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to load preferences' });
    }
});

export default router;
