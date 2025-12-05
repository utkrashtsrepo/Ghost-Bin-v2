import express from 'express';
import multer from 'multer';
import { nanoid } from 'nanoid';
import archiver from 'archiver';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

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
  },
});

const upload = multer({ 
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }
});

// In-memory storage for file metadata
const fileStore = new Map();

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'dist')));

// Upload endpoint for encrypted and non-encrypted files
app.post(
  '/api/upload',
  (req, res, next) => {
    req.uploadId = nanoid(10);
    next();
  },
  upload.array('files'),
  (req, res) => {
    const { maxDownloads, expiryTime, fileCount, encrypted } = req.body;
    const id = req.uploadId;
    const isEncrypted = encrypted === 'true';

    const expiresAt = Date.now() + parseInt(expiryTime) * 1000;

    // Extract file metadata
    const files = [];
    for (let i = 0; i < parseInt(fileCount); i++) {
      const uploadedFile = req.files[i];
      
      if (isEncrypted) {
        const encryptedName = req.body[`encryptedName_${i}`];
        const originalSize = req.body[`originalSize_${i}`];
        
        files.push({
          filename: uploadedFile.filename,
          encryptedName: encryptedName,
          size: parseInt(originalSize),
          encryptedSize: uploadedFile.size,
          path: uploadedFile.path
        });
      } else {
        const originalName = req.body[`originalName_${i}`];
        const originalSize = req.body[`originalSize_${i}`];
        
        files.push({
          filename: uploadedFile.filename,
          originalName: originalName,
          size: parseInt(originalSize),
          path: uploadedFile.path
        });
      }
    }

    const fileData = {
      id,
      files,
      maxDownloads: parseInt(maxDownloads),
      downloadsLeft: parseInt(maxDownloads),
      expiresAt,
      createdAt: Date.now(),
      encrypted: isEncrypted
    };

    fileStore.set(id, fileData);

    // Schedule cleanup
    setTimeout(() => cleanupFile(id), parseInt(expiryTime) * 1000);

    console.log(`New ${isEncrypted ? 'encrypted' : 'unencrypted'} upload: ${id} (${files.length} file(s))`);

    res.json({
      id,
      maxDownloads: fileData.maxDownloads,
      expiresAt,
    });
  }
);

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

  if (fileData.encrypted) {
    // For encrypted files, don't reveal filenames
    res.json({
      files: fileData.files.map((f) => ({
        encryptedName: f.encryptedName,
        size: f.size
      })),
      fileCount: fileData.files.length,
      downloadsLeft: fileData.downloadsLeft,
      expiresAt: fileData.expiresAt,
      encrypted: true
    });
  } else {
    // For non-encrypted files, show filenames
    res.json({
      files: fileData.files.map((f) => ({
        originalName: f.originalName,
        size: f.size
      })),
      downloadsLeft: fileData.downloadsLeft,
      expiresAt: fileData.expiresAt,
      encrypted: false
    });
  }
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
  console.log(`Download: ${req.params.id} (${fileData.downloadsLeft} remaining)`);

  try {
    if (fileData.encrypted) {
      // Handle encrypted files
      if (fileData.files.length === 1) {
        // Single encrypted file
        const file = fileData.files[0];
        const encryptedData = fs.readFileSync(file.path, 'utf8');
        
        res.setHeader('Content-Type', 'text/plain');
        res.setHeader('X-File-Metadata', JSON.stringify({
          files: [{
            size: file.size
          }]
        }));
        res.send(encryptedData);
      } else {
        // Multiple encrypted files - send concatenated with separator
        const encryptedFiles = fileData.files.map(file => 
          fs.readFileSync(file.path, 'utf8')
        );
        
        const combined = encryptedFiles.join('|||FILE_SEPARATOR|||');
        
        res.setHeader('Content-Type', 'text/plain');
        res.setHeader('X-File-Metadata', JSON.stringify({
          files: fileData.files.map(f => ({
            size: f.size
          }))
        }));
        res.send(combined);
      }
    } else {
      // Handle non-encrypted files
      if (fileData.files.length === 1) {
        // Single file download
        const file = fileData.files[0];
        res.download(file.path, file.originalName);
      } else {
        // Multiple files - create zip
        const archive = archiver('zip', { zlib: { level: 9 } });
        
        res.attachment('files.zip');
        archive.pipe(res);
        
        fileData.files.forEach((file) => {
          archive.file(file.path, { name: file.originalName });
        });
        
        archive.finalize();
      }
    }

    // Cleanup if no downloads left
    if (fileData.downloadsLeft <= 0) {
      console.log(`Auto-cleanup scheduled: ${req.params.id}`);
      setTimeout(() => cleanupFile(req.params.id), 5000);
    }
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ error: 'Failed to read file' });
  }
});

// Serve download page
app.get('/download/:id', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'dist', 'download.html'));
});

// Catch-all for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'dist', 'index.html'));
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
  let cleanedCount = 0;
  
  for (const [id, data] of fileStore.entries()) {
    if (now > data.expiresAt || data.downloadsLeft <= 0) {
      cleanupFile(id);
      cleanedCount++;
    }
  }
  
  if (cleanedCount > 0) {
    console.log(`Periodic cleanup: ${cleanedCount} file(s) removed`);
  }
}, 60000);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\nGhost Bin Server Running (Production)`);
  console.log(`Local:           http://localhost:${PORT}`);
  console.log(`Network:         http://YOUR_LOCAL_IP:${PORT}`);
  console.log(`Encrypted file sharing with self-destruct\n`);
});
