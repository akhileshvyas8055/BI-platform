import express from 'express';
import multer from 'multer';
import fs from 'fs';
import csv from 'csv-parser';
import XLSX from 'xlsx';
import prisma from '../config/db.js';
import { protect, authorize } from '../middleware/auth.js';
import { logActivity } from '../utils/logActivity.js';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.get('/', protect, async (req, res) => {
  const datasets = await prisma.dataset.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(datasets);
});

router.post('/upload', protect, authorize('ADMIN', 'ANALYST'), upload.single('file'), async (req, res) => {
  const file = req.file;
  const datasetName = req.body.name || file.originalname;
  const ext = file.originalname.split('.').pop().toLowerCase();
  const rows = [];

  if (ext === 'csv') {
    await new Promise((resolve, reject) => {
      fs.createReadStream(file.path)
        .pipe(csv())
        .on('data', (data) => rows.push(data))
        .on('end', resolve)
        .on('error', reject);
    });
  } else if (ext === 'xlsx') {
    const workbook = XLSX.readFile(file.path);
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(firstSheet);
    rows.push(...data);
  } else {
    fs.unlinkSync(file.path);
    return res.status(400).json({ message: 'Unsupported file format' });
  }

  const dataset = await prisma.dataset.create({
    data: {
      name: datasetName,
      sourceType: ext,
      fileName: file.originalname,
      uploadedBy: req.user.id,
      schemaInfo: rows[0] ? { fields: Object.keys(rows[0]) } : {}
    }
  });

  for (const row of rows) {
    await prisma.datasetRow.create({
      data: {
        datasetId: dataset.id,
        rawData: row
      }
    });
  }

  fs.unlinkSync(file.path);
  await logActivity(req.user.id, 'DATASET_UPLOADED', { datasetName, rowCount: rows.length, type: ext });
  res.json({ message: 'Dataset uploaded successfully', dataset, previewCount: rows.length });
});

router.delete('/:id', protect, authorize('ADMIN', 'ANALYST'), async (req, res) => {
  try {
    const datasetId = parseInt(req.params.id);
    const dataset = await prisma.dataset.findUnique({ where: { id: datasetId } });
    if (!dataset) return res.status(404).json({ message: 'Dataset not found' });

    // Optional Check: Only allow creator or admin
    if (dataset.uploadedBy !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Forbidden: You can only delete your own datasets' });
    }

    await prisma.dataset.delete({ where: { id: datasetId } });
    await logActivity(req.user.id, 'DATASET_DELETED', { datasetName: dataset.name });
    res.json({ message: 'Dataset deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error while deleting dataset' });
  }
});

// Dataset preview - returns first 100 rows as table data
router.get('/:id/preview', protect, async (req, res) => {
  const datasetId = parseInt(req.params.id);
  const dataset = await prisma.dataset.findUnique({ where: { id: datasetId } });
  if (!dataset) return res.status(404).json({ message: 'Dataset not found' });

  const rows = await prisma.datasetRow.findMany({
    where: { datasetId },
    take: 100,
    orderBy: { id: 'asc' }
  });

  const data = rows.map(r => r.rawData);
  const columns = data.length > 0 ? Object.keys(data[0]) : [];
  res.json({ dataset, columns, rows: data, totalShown: data.length });
});

export default router;
