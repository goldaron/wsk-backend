import express from 'express';
import catRouter from './routes/cat-router.js';
import userRouter from './routes/user-router.js';

const router = express.Router();

// Kiinnitetään kissa-reititin polkuun /cats (kokonaispolku: /api/v1/cats)
router.use('/cats', catRouter);

// Kiinnitetään käyttäjä-reititin polkuun /users (kokonaispolku: /api/v1/users)
router.use('/users', userRouter);

export default router;
