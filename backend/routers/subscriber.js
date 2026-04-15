import express from 'express';
const router = express.Router();
import {createSubscriber,getSubscribers,deleteSubscriber} from '../controllers/subscribercontroller.js';

router.post('/subscribe',createSubscriber);
router.get('/get',getSubscribers);
router.delete('/delete/:id',deleteSubscriber);

export default router;