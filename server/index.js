import express from 'express';
import multer from 'multer';
import { nanoid } from 'nanoid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Storage setup
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadId = req.uploadId;
    const uploadPath = path.join(uploadsDir, uploadId);
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});

const upload = multer({ storage });

// In-memory storage for file metadata
const fileStore = new Map();

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

// Upload endpoint
app.post('/api/upload', (req, res, next) => {
  req.uploadId = nanoid(10);
  next();
}, upload.array('files'), (req, res) => {
  const { maxDownloads, expiryTime } = req.body;
  const id = req.uploadId;
  
  const expiresAt = Date.now() + parseInt(expiryTime) * 1000;
  
  const fileData = {
    id,
    files: req.files.map(f => ({
      filename: f.filename,
      originalName: f.originalname,
      size: f.size,
      path: f.path
    })),
    maxDownloads: parseInt(maxDownloads),
    downloadsLeft: parseInt(maxDownloads),
    expiresAt,
    createdAt: Date.now()
  };
  
  fileStore.set(id, fileData);
  
  // Schedule cleanup
  setTimeout(() => cleanupFile(id), parseInt(expiryTime) * 1000);
  
  res.json({
    id,
    maxDownloads: fileData.maxDownloads,
    expiresAt
  });
});

// Get file info
app.get('/api/file/:id', (req, res) => {
  const fileData = fileStore.get(req.params.id);
  
  if (!fileData) {
    return res.status(404).json({ error: 'File not found or expired' });
  }
  
  if (Date.now() > fileData.expiresAt) {
    cleanupFile(req.params.id);
    return res.status(404).json({ error: 'File expired' });
  }
  
  if (fileData.downloadsLeft <= 0) {
    cleanupFile(req.params.id);
    return res.status(404).json({ error: 'Download limit reached' });
  }
  
  res.json({
    files: fileData.files.map(f => ({
      originalName: f.originalName,
      size: f.size
    })),
    downloadsLeft: fileData.downloadsLeft,
    expiresAt: fileData.expiresAt
  });
});

// Download endpoint
app.get('/api/download/:id', (req, res) => {
  const fileData = fileStore.get(req.params.id);
  
  if (!fileData) {
    return res.status(404).json({ error: 'File not found or expired' });
  }
  
  if (Date.now() > fileData.expiresAt) {
    cleanupFile(req.params.id);
    return res.status(404).json({ error: 'File expired' });
  }
  
  if (fileData.downloadsLeft <= 0) {
    cleanupFile(req.params.id);
    return res.status(404).json({ error: 'Download limit reached' });
  }
  
  // Decrement downloads
  fileData.downloadsLeft--;
  
  if (fileData.files.length === 1) {
    // Single file download
    const file = fileData.files[0];
    res.download(file.path, file.originalName);
  } else {
    // Multiple files - create zip
    import('archiver').then(({ default: archiver }) => {
      const archive = archiver('zip', { zlib: { level: 9 } });
      
      res.attachment('files.zip');
      archive.pipe(res);
      
      fileData.files.forEach(file => {
        archive.file(file.path, { name: file.originalName });
      });
      
      archive.finalize();
    }).catch(() => {
      res.status(500).json({ error: 'Failed to create archive' });
    });
  }
  
  // Cleanup if no downloads left
  if (fileData.downloadsLeft <= 0) {
    setTimeout(() => cleanupFile(req.params.id), 5000);
  }
});

// Serve download page
app.get('/download/:id', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'download.html'));
});

function cleanupFile(id) {
  const fileData = fileStore.get(id);
  if (!fileData) return;
  
  const uploadPath = path.join(uploadsDir, id);
  if (fs.existsSync(uploadPath)) {
    fs.rmSync(uploadPath, { recursive: true, force: true });
  }
  
  fileStore.delete(id);
  console.log(`Cleaned up file: ${id}`);
}

// Periodic cleanup of expired files
setInterval(() => {
  const now = Date.now();
  for (const [id, data] of fileStore.entries()) {
    if (now > data.expiresAt || data.downloadsLeft <= 0) {
      cleanupFile(id);
    }
  }
}, 60000); // Check every minute

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Local network access: http://YOUR_LOCAL_IP:${PORT}`);
});
