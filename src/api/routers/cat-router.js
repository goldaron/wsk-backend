import express from 'express';
import { getAllCats, getOneCatById, postCat } from '../controllers/cat-controller.js';

const catRouter = express.Router();

catRouter.route('/').get(getAllCats);
catRouter.route('/').post(postCat);
catRouter.route('/:id').get(getOneCatById);

export default catRouter;