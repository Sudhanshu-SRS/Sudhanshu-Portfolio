import { useEffect, useRef, useState } from 'react';
import {
  FileText,
  UploadCloud,
  ExternalLink,
  Download,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Eye,
} from 'lucide-react';
import api from '../services/api';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const formatBytes = (bytes) => {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const Resume = () => {
  const fileInputRef = useRef(null);
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [title, setTitle] = useState('Sudhanshu Sakhare — Resume');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text: string }
  const [showPreview, setShowPreview] = useState(true);

  const fetchResume = async () => {
    try {
      const res = await api.get('/resume');
      setResume(res.data || null);
      if (res.data?.title) {
        setTitle(res.data.title);
      }
    } catch (err) {
      console.error('Failed to fetch resume:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResume();
  }, []);

  const validateAndSelectFile = (file) => {
    if (!file) return;
    const isPdf =
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf');

    if (!isPdf) {
      setFeedback({ type: 'error', text: 'Only PDF files (.pdf) are supported.' });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setFeedback({ type: 'error', text: 'PDF file must be 10 MB or smaller.' });
      return;
    }

    setFeedback(null);
    setSelectedFile(file);
  };

  const handleFileChange = (e) => {
    validateAndSelectFile(e.target.files?.[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    validateAndSelectFile(e.dataTransfer.files?.[0]);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setFeedback({ type: 'error', text: 'Please select a PDF file first.' });
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('title', title.trim() || 'Resume');

    try {
      setUploading(true);
      setFeedback(null);

      const res = await api.post('/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setResume(res.data.resume);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setFeedback({
        type: 'success',
        text: 'Resume uploaded and published to your public portfolio.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to upload resume PDF.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Remove the currently published resume PDF?')) return;

    try {
      setDeleting(true);
      setFeedback(null);
      await api.delete('/resume');
      setResume(null);
      setFeedback({ type: 'success', text: 'Published resume removed.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to delete resume.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const viewUrl = resume?.fileUrl || `${API_BASE}/resume/file`;
  const downloadUrl = `${API_BASE}/resume/file?download=1`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-wide">Resume</h1>
          <p className="text-gray-400 text-sm mt-1">
            Upload your PDF resume to make it accessible from your public portfolio.
          </p>
        </div>

        {resume && (
          <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Live on Public Site
          </div>
        )}
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-3 p-4 rounded-xl border text-sm transition-all ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
              : 'bg-red-500/10 border-red-500/25 text-red-300'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload / Replace Form */}
        <form
          onSubmit={handleUpload}
          className="lg:col-span-5 p-6 rounded-2xl bg-[#15151A] border border-white/5 shadow-lg space-y-5 h-fit"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/15 text-purple-400">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">
                {resume ? 'Replace Resume PDF' : 'Upload Resume PDF'}
              </h2>
              <p className="text-xs text-gray-400">PDF format only • Max 10 MB</p>
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-400 font-medium mb-2 block tracking-wide">
              DOCUMENT TITLE
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Sudhanshu Sakhare — Resume"
              className="w-full bg-[#1A1A20] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none transition-all"
            />
          </div>

          <div>
            <label className="text-xs text-gray-400 font-medium mb-2 block tracking-wide">
              SELECT PDF FILE
            </label>
            <input
              ref={fileInputRef}
              id="resume-pdf-upload"
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleFileChange}
              className="hidden"
            />
            <label
              htmlFor="resume-pdf-upload"
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center text-center p-8 rounded-2xl border-2 border-dashed transition-all cursor-pointer ${
                isDragging
                  ? 'border-purple-400 bg-purple-500/10 text-white'
                  : 'border-white/10 bg-[#1A1A20]/60 text-gray-400 hover:border-purple-500/60 hover:text-white'
              }`}
            >
              <FileText className="w-9 h-9 mb-3 text-purple-400" />
              <span className="text-sm font-medium text-white">
                {selectedFile ? selectedFile.name : 'Click or drag & drop your PDF here'}
              </span>
              <span className="text-xs text-gray-400 mt-1">
                {selectedFile
                  ? `${formatBytes(selectedFile.size)} • Ready to publish`
                  : 'Uploading a new PDF automatically updates the live link'}
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={uploading || !selectedFile}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-95 transition-opacity disabled:opacity-45 cursor-pointer"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Uploading PDF...</span>
              </>
            ) : (
              <>
                <UploadCloud className="w-4 h-4" />
                <span>{resume ? 'Publish Updated Resume' : 'Upload & Publish Resume'}</span>
              </>
            )}
          </button>
        </form>

        {/* Active Resume Status & Preview */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-[#15151A] border border-white/5 shadow-lg space-y-5">
          {loading ? (
            <div className="flex items-center justify-center py-20 text-gray-400 text-sm gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-purple-400" />
              <span>Loading current resume...</span>
            </div>
          ) : !resume ? (
            <div className="flex flex-col items-center justify-center text-center py-20 px-4 border border-dashed border-white/10 rounded-2xl bg-[#1A1A20]/40">
              <FileText className="w-12 h-12 text-gray-600 mb-3" />
              <h3 className="text-base font-semibold text-white">No Resume Published Yet</h3>
              <p className="text-xs sm:text-sm text-gray-400 mt-1 max-w-sm">
                Upload a PDF resume on the left so visitors can view and download it from your portfolio navbar.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/5">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="p-3 rounded-xl bg-indigo-500/15 text-indigo-400 shrink-0">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-white truncate">
                      {resume.title || 'Resume'}
                    </h3>
                    <p className="text-xs text-gray-400 truncate mt-0.5">
                      {resume.fileName} • {formatBytes(resume.fileSize)}
                    </p>
                    {resume.updatedAt && (
                      <p className="text-[11px] text-gray-500 mt-1">
                        Updated {new Date(resume.updatedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowPreview((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-200 text-xs font-medium transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{showPreview ? 'Hide Preview' : 'Preview'}</span>
                  </button>

                  <a
                    href={viewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/30 text-indigo-200 text-xs font-medium transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open</span>
                  </a>

                  <a
                    href={downloadUrl}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-200 text-xs font-medium transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-300 text-xs font-medium transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {deleting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              {showPreview && (
                <div className="rounded-xl overflow-hidden border border-white/10 bg-black/50 h-[460px]">
                  <iframe
                    title="Resume PDF Preview"
                    src={viewUrl}
                    className="w-full h-full"
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Resume;
