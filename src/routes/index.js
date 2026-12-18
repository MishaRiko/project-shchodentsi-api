import { Router } from 'express';
import authRouter from './authRouter.js';
import usersRouter from './usersRouter.js';
import articlesRouter from './articlesRouter.js';
import categoriesRouter from './categoriesRoute.js';



const router = Router();

router.get('/health', (req, res) => res.json({ ok: true }));
router.use('/auth', authRouter);
router.use('/users', usersRouter);
router.use('/articles', articlesRouter);
router.use('/categories', categoriesRouter);

export default router;


