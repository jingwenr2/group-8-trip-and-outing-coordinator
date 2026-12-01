import express from 'express';
import { getUserProfile, saveUserProfile } from '../user-database.js';

const router = express.Router();

router.get('/', (_req, res) => {
  res.send('respond with a resource');
});

router.use('/me', (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

router.get('/me', async (req, res, next) => {
  try {
    const profile = await getUserProfile(req.auth.sub);
    if (!profile) return res.status(404).json({ message: 'Profile not found.' });
    return res.json(profile);
  } catch (error) {
    return next(error);
  }
});

function validateProfile(body) {
  const { name, age, preferences, photo } = body ?? {};
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 120 ||
      !Array.isArray(preferences) || preferences.length > 20 ||
      preferences.some((item) => typeof item !== 'string' || !item.trim() || item.length > 60) ||
      typeof photo !== 'string' || photo.length > 2048) return null;

  const parsedAge = age === '' || age === null ? null : Number(age);
  if (parsedAge !== null && (!['string', 'number'].includes(typeof age) ||
      !Number.isInteger(parsedAge) || parsedAge < 1 || parsedAge > 120)) return null;

  if (photo) {
    try {
      if (!['http:', 'https:'].includes(new URL(photo).protocol)) return null;
    } catch {
      return null;
    }
  }

  return { name: name.trim(), age: parsedAge, preferences, photo };
}

async function writeProfile(req, res, next) {
  const profile = validateProfile(req.body);
  if (!profile) return res.status(400).json({ message: 'Enter a valid name, age, preferences, and photo URL.' });

  try {
    return res.json(await saveUserProfile(req.auth.sub, profile, req.method === 'POST'));
  } catch (error) {
    return next(error);
  }
}

router.post('/me', writeProfile);
router.put('/me', writeProfile);

export default router;
