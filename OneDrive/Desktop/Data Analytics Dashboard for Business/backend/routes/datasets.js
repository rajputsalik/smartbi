/**
 * Dataset routes - upload CSV/XLSX, list, get one, delete
 */
const express = require('express');
const path = require('path');
const fs = require('fs');
const Dataset = require('../models/Dataset');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { processFile } = require('../utils/dataProcessor');
const { runAlerts } = require('../utils/alerts');

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// POST /api/datasets/upload - upload and process file
router.post('/upload', protect, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    const filePath = req.file.path;
    const result = processFile(filePath);
    const dataset = await Dataset.create({
      userId: req.user._id,
      name: req.body.name || req.file.originalname || 'Untitled Dataset',
      originalFileName: req.file.originalname,
      columnMapping: result.columnMapping,
      rows: result.rows,
      stats: {
        totalRows: result.totalRows,
        cleanedRows: result.cleanedRows,
        uploadedAt: new Date(),
      },
    });
    // Run alerts after upload
    await runAlerts(req.user._id, dataset._id, result.rows);
    // Remove temp file
    try { fs.unlinkSync(filePath); } catch (_) {}
    res.status(201).json(dataset);
  } catch (error) {
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      try { fs.unlinkSync(req.file.path); } catch (_) {}
    }
    res.status(500).json({ message: error.message || 'Upload failed' });
  }
});

// GET /api/datasets - list user's datasets
router.get('/', protect, async (req, res) => {
  try {
    const datasets = await Dataset.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select('name originalFileName stats createdAt _id');
    res.json(datasets);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// GET /api/datasets/:id - get single dataset with rows
router.get('/:id', protect, async (req, res) => {
  try {
    const dataset = await Dataset.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!dataset) return res.status(404).json({ message: 'Dataset not found' });
    res.json(dataset);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// DELETE /api/datasets/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const dataset = await Dataset.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!dataset) return res.status(404).json({ message: 'Dataset not found' });
    res.json({ message: 'Dataset deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

module.exports = router;
