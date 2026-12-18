const Resume = require('../model/Resume.model');
const imagekit = require('../config/Imagekit.config');
const { toFile } = require('@imagekit/nodejs');

const sanitizeResume = (doc) => {
  if (!doc) return null;
  return {
    _id: doc._id,
    title: doc.title,
    fileName: doc.fileName,
    fileUrl: doc.fileUrl || '',
    viewPath: '/api/resume/file',
    fileSize: doc.fileSize || 0,
    mimeType: doc.mimeType || 'application/pdf',
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
};

// Public: Get current active resume metadata
const getResume = async (req, res) => {
  try {
    const resume = await Resume.findOne().sort({ updatedAt: -1 }).lean();
    if (!resume) {
      return res.status(200).json(null);
    }
    return res.status(200).json(sanitizeResume(resume));
  } catch (error) {
    console.error('getResume error:', error);
    return res.status(500).json({ message: 'Failed to load resume' });
  }
};

// Public: View or download the PDF file
const viewResumeFile = async (req, res) => {
  try {
    const resume = await Resume.findOne().sort({ updatedAt: -1 }).select('+fileData');
    if (!resume) {
      return res.status(404).json({ message: 'No resume uploaded yet' });
    }

    const isDownload = req.query.download === '1' || req.query.download === 'true';

    if (resume.fileData && resume.fileData.length > 0) {
      const safeName = (resume.fileName || 'Resume.pdf').replace(/["\r\n]/g, '');
      res.removeHeader('X-Frame-Options');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Content-Type', resume.mimeType || 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `${isDownload ? 'attachment' : 'inline'}; filename="${safeName}"`
      );
      return res.send(resume.fileData);
    }

    if (resume.fileUrl) {
      if (isDownload && resume.fileUrl.includes('ik.imagekit.io')) {
        const separator = resume.fileUrl.includes('?') ? '&' : '?';
        return res.redirect(`${resume.fileUrl}${separator}ik-attachment=true`);
      }
      return res.redirect(resume.fileUrl);
    }

    return res.status(404).json({ message: 'Resume file unavailable' });
  } catch (error) {
    console.error('viewResumeFile error:', error);
    return res.status(500).json({ message: 'Failed to serve resume PDF' });
  }
};

// Admin: Upload or replace resume PDF
const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select a PDF file to upload' });
    }

    const title = (req.body?.title || 'Resume').trim() || 'Resume';
    const originalName = req.file.originalname || 'resume.pdf';
    const safeFileName = originalName.replace(/[^a-zA-Z0-9._-]/g, '_');

    let fileUrl = '';
    let fileId = '';
    let fileData;

    try {
      const result = await imagekit.files.upload({
        file: await toFile(req.file.buffer, safeFileName),
        fileName: safeFileName,
        folder: '/portfolio/resume',
        useUniqueFileName: true,
      });
      fileUrl = result.url || '';
      fileId = result.fileId || '';
    } catch (ikError) {
      console.warn('ImageKit PDF upload fallback to MongoDB storage:', ikError?.message || ikError);
      fileData = req.file.buffer;
    }

    // Clean up previous resume records (and ImageKit file if applicable)
    const previousResumes = await Resume.find().lean();
    for (const prev of previousResumes) {
      if (prev.fileId) {
        try {
          await imagekit.files.delete(prev.fileId);
        } catch (delErr) {
          console.warn('Failed to remove old resume from ImageKit:', delErr?.message || delErr);
        }
      }
    }
    await Resume.deleteMany({});

    const created = await Resume.create({
      title,
      fileName: originalName,
      fileUrl,
      fileId,
      fileSize: req.file.size,
      mimeType: req.file.mimetype || 'application/pdf',
      ...(fileData ? { fileData } : {}),
    });

    return res.status(201).json({
      message: 'Resume uploaded successfully',
      resume: sanitizeResume(created),
    });
  } catch (error) {
    console.error('uploadResume error:', error);
    return res.status(500).json({ message: 'Failed to upload resume' });
  }
};

// Admin: Delete active resume
const deleteResume = async (req, res) => {
  try {
    const existing = await Resume.find().lean();
    if (!existing.length) {
      return res.status(404).json({ message: 'No resume found to delete' });
    }

    for (const item of existing) {
      if (item.fileId) {
        try {
          await imagekit.files.delete(item.fileId);
        } catch (delErr) {
          console.warn('Failed to delete resume from ImageKit:', delErr?.message || delErr);
        }
      }
    }

    await Resume.deleteMany({});
    return res.status(200).json({ message: 'Resume deleted successfully' });
  } catch (error) {
    console.error('deleteResume error:', error);
    return res.status(500).json({ message: 'Failed to delete resume' });
  }
};

module.exports = {
  getResume,
  viewResumeFile,
  uploadResume,
  deleteResume,
};
