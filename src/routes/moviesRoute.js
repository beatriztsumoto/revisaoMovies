import express from 'express';
import * as controller from '../controllers/moviesController.js';

const router = express.Router();

router.post('/movies', controller.create);
router.get('/movies', controller.getAll);
router.get('/movies/:id', controller.getById);
router.get('/movies/genre/:genre', controller.getByGenre);
router.get('/movies/title/:title', controller.getByTitle);
router.put('/movies/:id', controller.update);
router.delete('/movies/:id', controller.remove);

export default router;