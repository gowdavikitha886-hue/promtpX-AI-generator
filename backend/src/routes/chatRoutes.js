import { Router } from 'express';
import { createChat, getChats, getChat, sendMessage, streamMessage, deleteChat, clearChat } from '../controllers/chatController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.post('/', createChat);
router.get('/', getChats);
router.get('/:id', getChat);
router.post('/:id/message', sendMessage);
router.post('/:id/stream', streamMessage);
router.delete('/:id', deleteChat);
router.post('/:id/clear', clearChat);

export default router;
