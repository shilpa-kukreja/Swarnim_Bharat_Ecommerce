import express from 'express';
const router = express.Router();
import {createContact,getContacts,deleteContact,markContactRead} from '../controllers/contactcontroller.js';

router.post('/add',createContact);
router.get('/get',getContacts);
router.delete('/delete/:id',deleteContact);
router.patch('/read/:id',markContactRead);

export default router;
