import { Router } from 'express';
import { upload } from '../middleware/upload';
import { uploadAndProcess, getData } from '../controllers/excelController';

const router = Router();

router.post('/excel/process', upload.single('file'), uploadAndProcess);
router.get('/data', getData);

export default router;
