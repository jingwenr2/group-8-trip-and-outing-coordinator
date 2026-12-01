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

const jpegPrefix = 'data:image/jpeg;base64,';

function validPhoto(photo) {
  if (typeof photo !== 'string') return false;
  if (!photo) return true;
  if (photo.startsWith(jpegPrefix)) {
    if (photo.length > 65_536) return false;
    const encoded = photo.slice(jpegPrefix.length);
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) return false;
    const bytes = Buffer.from(encoded, 'base64');
    return bytes.length >= 5 && bytes.toString('base64') === encoded &&
      bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff &&
      bytes.at(-2) === 0xff && bytes.at(-1) === 0xd9;
  }
  if (photo.length > 2048) return false;
  try {
    return ['http:', 'https:'].includes(new URL(photo).protocol);
  } catch {
    return false;
  }
}

function validateProfile(body) {
  const { name, age, preferences, photo, birthdate = '', mbti = '', aboutMe = '' } = body ?? {};
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 120 ||
      !Array.isArray(preferences) || preferences.length > 20 ||
      preferences.some((item) => typeof item !== 'string' || !item.trim() || item.length > 60) ||
      !validPhoto(photo) || typeof mbti !== 'string' || (mbti && !/^[EI][NS][TF][JP]$/.test(mbti)) ||
      typeof aboutMe !== 'string' || aboutMe.length > 250 || typeof birthdate !== 'string') return null;

  if (birthdate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthdate)) return null;
    const date = new Date(`${birthdate}T00:00:00Z`);
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== birthdate ||
        date > new Date()) return null;
  }

  const parsedAge = age === '' || age === null ? null : Number(age);
  if (parsedAge !== null && (!['string', 'number'].includes(typeof age) ||
      !Number.isInteger(parsedAge) || parsedAge < 1 || parsedAge > 120)) return null;

  return { name: name.trim(), age: parsedAge, preferences, photo, birthdate, mbti, aboutMe };
}

async function writeProfile(req, res, next) {
  const profile = validateProfile(req.body);
  if (!profile) return res.status(400).json({ message: 'Enter valid profile details and choose a supported photo.' });

  try {
    return res.json(await saveUserProfile(req.auth.sub, profile, req.method === 'POST'));
  } catch (error) {
    return next(error);
  }
}

router.post('/me', writeProfile);
router.put('/me', writeProfile);

export default router;
