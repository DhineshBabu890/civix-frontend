import express from 'express';
import { protect, adminOnly } from '../middleware/auth.js';
import {
  getAchievedPetitions,
  getAllPolls,
  implementPetition,
  deletePetitionByAdmin,
  deletePollByAdmin
} from '../controllers/officialsController.js';

const router = express.Router();

// All routes require admin authentication
router.use(protect);
router.use(adminOnly);

router.get('/petitions', getAchievedPetitions);
router.get('/polls', getAllPolls);
router.put('/petitions/:id/implement', implementPetition);
router.delete('/petitions/:id', deletePetitionByAdmin);
router.delete('/polls/:id', deletePollByAdmin);

export default router;
