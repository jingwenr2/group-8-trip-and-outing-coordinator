//Event route
import express from 'express';
import { getEvent, saveEvent, saveActivity, getActivitiesForEvent } from '../events-database.js';
import { getEventbyUser, getParticipants, addParticipant, removeParticipant } from '../events-database.js';

const router = express.Router();

// Handles GET /event/
router.get('/', (req, res) => {
  res.json({ message: 'all events' });
});

// Handles GET /event/:id
router.get('/id/:id', async (req, res, next) => {
  try {
    const result = await getEvent(req.params.id);
    if (!result) return res.status(404).json({ message: 'Event not found.' });
    return res.json(result);
  } catch (error) {
    return next(error);
  }
});

// Handles POST /event/
router.post('/', (req, res) => {
  res.status(201).json(req.body);
});

router.get('/temp-event', async (req, res) => {
    let name = "EventA";
    let date = "2024-06-01";
    let location = "LocationA";
    let category = "CategoryA";
    let description = "DescriptionA";
    const eventId = await saveEvent(name, date, location, category, description);
    res.status(201).json({ eventId });
});

router.get('/temp-activity', async (req, res) => {
    let name = "EventA";
    let time = "10:00";
    let description = "DescriptionA";
    const eventId = await saveActivity(1, name, time, description);
    res.status(201).json({ activityId: eventId });
});

router.get('/participant/:memberId', async (req, res) => {
    const { memberId } = req.params;
    const events = await getEventbyUser(memberId);
    res.status(200).json({ events });
});

router.get('/activities/:eventId', async (req, res) => {
    const { eventId } = req.params;
    const activities = await getActivitiesForEvent(eventId);
    res.status(200).json({ activities });
});

router.get('/participants/:eventId', async (req, res) => {
    const { eventId } = req.params;
    const participants = await getParticipants(eventId);
    res.status(200).json({ participants });
});

router.get('/addParticipant/:eventId/:memberId', async (req, res) => {
    const { eventId, memberId } = req.params;
    const changes = await addParticipant(eventId, memberId);
    res.status(200).json({ changes });
});
router.get('/removeParticipant/:eventId/:memberId', async (req, res) => {
    const { eventId, memberId } = req.params;
    const changes = await removeParticipant(eventId, memberId);
    res.status(200).json({ changes });
});

export default router;
