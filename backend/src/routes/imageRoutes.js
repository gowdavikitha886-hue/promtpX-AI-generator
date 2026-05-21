import { Router } from 'express';
import { createImage, getImages, toggleFavorite, deleteImage } from '../controllers/imageController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.post('/', createImage);
router.get('/', getImages);
router.patch('/:id/favorite', toggleFavorite);
router.delete('/:id', deleteImage);

export default router;
