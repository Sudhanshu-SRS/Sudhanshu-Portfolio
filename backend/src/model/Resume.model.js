const mongoose = require('mongoose');

const ResumeSchema = new mongoose.Schema(
  {
    title: { type: String, default: 'Resume', trim: true },
    fileName: { type: String, required: true, trim: true },
    fileUrl: { type: String, default: '' },
    fileId: { type: String, default: '' },
    fileSize: { type: Number, default: 0 },
    mimeType: { type: String, default: 'application/pdf' },
    fileData: { type: Buffer, select: false },
  },
  { timestamps: true }
);

const ResumeModel = mongoose.model('Resume', ResumeSchema);

module.exports = ResumeModel;
