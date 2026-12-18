import { Router } from 'express';
import authRouter from './authRoutes.js';
import usersRouter from './usersRoutes.js';
import articlesRouter from './articlesRouter.js';
import categoriesRouter from './categoriesRoutes.js';



const router = Router();

router.get('/health', (req, res) => res.json({ ok: true }));
router.use('/auth', authRouter);
router.use('/users', usersRouter);
router.use('/articles', articlesRouter);
router.use('/categories', categoriesRouter);

export default router;


