import { Router } from 'express';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import articlesRoutes from './articlesRoutes.js';
import categoriesRoutes from './categoriesRoute.js';

const router = Router();

router.get('/health', (req, res) => res.json({ ok: true }));
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/articles', articlesRoutes);
router.use('/categories', categoriesRoutes);

export default router;
