const express = require('express');
const multer = require('multer');
const path = require('path');
const {
  getResume,
  viewResumeFile,
  uploadResume,
  deleteResume,
} = require('../controller/resume.controller');
const { requireAuth, requireAdmin } = require('../middleware/authGuard');

const router = express.Router();
const adminAuth = [requireAuth, requireAdmin];

const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const isPdf = file.mimetype === 'application/pdf' || ext === '.pdf';
    if (!isPdf) {
      return cb(new Error('Only PDF files are allowed'));
    }
    cb(null, true);
  },
});

const handlePdfUpload = (req, res, next) => {
  pdfUpload.single('file')(req, res, (err) => {
    if (err) {
      const message =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'PDF file size must be 10 MB or smaller'
          : err.message || 'Invalid PDF upload';
      return res.status(400).json({ message });
    }
    next();
  });
};

// Public routes
router.get('/', getResume);
router.get('/file', viewResumeFile);

// Protected admin routes
router.post('/', adminAuth, handlePdfUpload, uploadResume);
router.delete('/', adminAuth, deleteResume);

module.exports = router;
