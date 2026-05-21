import { Router } from 'express';
import { createPrompt, getPrompts, toggleBookmark, deletePrompt, downloadPromptPDF, searchPrompts } from '../controllers/promptController.js';
import { protect, optionalAuth } from '../middleware/auth.js';

const router = Router();

router.post('/', optionalAuth, createPrompt);
router.get('/', protect, getPrompts);
router.get('/search', protect, searchPrompts);
router.patch('/:id/bookmark', protect, toggleBookmark);
router.delete('/:id', protect, deletePrompt);
router.get('/:id/pdf', protect, downloadPromptPDF);

export default router;
