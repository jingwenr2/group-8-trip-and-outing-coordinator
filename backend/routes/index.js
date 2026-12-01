//import 'dotenv/config';
import express from 'express';
import usersRouter from './user.js';
import eventRouter from './event.js'; 

const router = express.Router();
router.use('/user', usersRouter);
router.use('/event', eventRouter);

/* GET home page. */
router.get('/', (req, res, next) => {
  res.render('index', { title: 'Express' });
});

router.get('/map', (req, res) => {
  res.render('map', { GOOGLE_MAPS_API_KEY: process.env.GOOGLE_MAPS_API_KEY });
});

router.get('/advmap', (req, res) => {
  res.render('auto_map', { GOOGLE_MAPS_API_KEY: process.env.GOOGLE_MAPS_API_KEY });
});

export default router;