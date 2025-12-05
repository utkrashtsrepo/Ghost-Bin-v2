import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import multer from 'multer';
import { nanoid } from 'nanoid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe('Server Integration Tests', () => {
  let app;
  let fileStore;
  let testUploadDir;

  beforeAll(() => {
    // Setup test server
    app = express();
    fileStore = new Map();
    testUploadDir = path.join(__dirname, 'test-uploads');

    if (!fs.existsSync(testUploadDir)) {
      fs.mkdirSync(testUploadDir, { recursive: true });
    }

    const storage = multer.diskStorage({
      destination: (req, file, cb) => {
        const uploadId = req.uploadId;
        const uploadPath = path.join(testUploadDir, uploadId);
        if (!fs.existsSync(uploadPath)) {
          fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
      },
      filename: (req, file, cb) => {
        cb(null, file.originalname);
      }
    });

    const upload = multer({ 
      storage,
      limits: { fileSize: 100 * 1024 * 1024 }
    });

    app.use(express.json());

    // Upload endpoint
    app.post('/api/upload', (req, res, next) => {
      req.uploadId = nanoid(10);
      next();
    }, upload.array('files'), (req, res) => {
      const { maxDownloads, expiryTime, fileCount, encrypted } = req.body;
      const id = req.uploadId;
      const isEncrypted = encrypted === 'true';
      
      const expiresAt = Date.now() + parseInt(expiryTime) * 1000;
      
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
      
      res.json({
        id,
        maxDownloads: fileData.maxDownloads,
        expiresAt
      });
    });

    // Get file info endpoint
    app.get('/api/file/:id', (req, res) => {
      const fileData = fileStore.get(req.params.id);
      
      if (!fileData) {
        return res.status(404).json({ error: 'File not found or expired' });
      }
      
      if (Date.now() > fileData.expiresAt) {
        return res.status(404).json({ error: 'File expired' });
      }
      
      if (fileData.downloadsLeft <= 0) {
        return res.status(404).json({ error: 'Download limit reached' });
      }
      
      if (fileData.encrypted) {
        res.json({
          files: fileData.files.map(f => ({
            encryptedName: f.encryptedName,
            size: f.size
          })),
          fileCount: fileData.files.length,
          downloadsLeft: fileData.downloadsLeft,
          expiresAt: fileData.expiresAt,
          encrypted: true
        });
      } else {
        res.json({
          files: fileData.files.map(f => ({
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
      
      fileData.downloadsLeft--;
      
      if (fileData.encrypted) {
        const file = fileData.files[0];
        const data = fs.readFileSync(file.path, 'utf8');
        res.setHeader('Content-Type', 'text/plain');
        res.send(data);
      } else {
        const file = fileData.files[0];
        res.download(file.path, file.originalName);
      }
    });
  });

  afterAll(() => {
    // Cleanup test uploads
    if (fs.existsSync(testUploadDir)) {
      fs.rmSync(testUploadDir, { recursive: true, force: true });
    }
  });

  describe('POST /api/upload', () => {
    it('should upload non-encrypted file', async () => {
      const response = await request(app)
        .post('/api/upload')
        .field('maxDownloads', '1')
        .field('expiryTime', '3600')
        .field('fileCount', '1')
        .field('encrypted', 'false')
        .field('originalName_0', 'test.txt')
        .field('originalSize_0', '100')
        .attach('files', Buffer.from('test content'), 'test.txt');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('maxDownloads', 1);
      expect(response.body).toHaveProperty('expiresAt');
    });

    it('should upload encrypted file', async () => {
      const response = await request(app)
        .post('/api/upload')
        .field('maxDownloads', '1')
        .field('expiryTime', '3600')
        .field('fileCount', '1')
        .field('encrypted', 'true')
        .field('encryptedName_0', 'U2FsdGVkX1...')
        .field('originalSize_0', '100')
        .attach('files', Buffer.from('encrypted content'), 'encrypted_0.bin');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id');
    });

    it('should handle multiple files', async () => {
      const response = await request(app)
        .post('/api/upload')
        .field('maxDownloads', '1')
        .field('expiryTime', '3600')
        .field('fileCount', '2')
        .field('encrypted', 'false')
        .field('originalName_0', 'test1.txt')
        .field('originalSize_0', '100')
        .field('originalName_1', 'test2.txt')
        .field('originalSize_1', '200')
        .attach('files', Buffer.from('test content 1'), 'test1.txt')
        .attach('files', Buffer.from('test content 2'), 'test2.txt');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id');
    });
  });

  describe('GET /api/file/:id', () => {
    it('should get file info for non-encrypted file', async () => {
      // First upload a file
      const uploadResponse = await request(app)
        .post('/api/upload')
        .field('maxDownloads', '3')
        .field('expiryTime', '3600')
        .field('fileCount', '1')
        .field('encrypted', 'false')
        .field('originalName_0', 'test.txt')
        .field('originalSize_0', '100')
        .attach('files', Buffer.from('test content'), 'test.txt');

      const fileId = uploadResponse.body.id;

      // Get file info
      const response = await request(app).get(`/api/file/${fileId}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('encrypted', false);
      expect(response.body).toHaveProperty('downloadsLeft', 3);
      expect(response.body.files[0]).toHaveProperty('originalName', 'test.txt');
    });

    it('should get file info for encrypted file', async () => {
      // First upload an encrypted file
      const uploadResponse = await request(app)
        .post('/api/upload')
        .field('maxDownloads', '2')
        .field('expiryTime', '3600')
        .field('fileCount', '1')
        .field('encrypted', 'true')
        .field('encryptedName_0', 'U2FsdGVkX1...')
        .field('originalSize_0', '100')
        .attach('files', Buffer.from('encrypted content'), 'encrypted_0.bin');

      const fileId = uploadResponse.body.id;

      // Get file info
      const response = await request(app).get(`/api/file/${fileId}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('encrypted', true);
      expect(response.body).toHaveProperty('fileCount', 1);
      expect(response.body.files[0]).toHaveProperty('encryptedName');
      expect(response.body.files[0]).not.toHaveProperty('originalName');
    });

    it('should return 404 for non-existent file', async () => {
      const response = await request(app).get('/api/file/nonexistent');

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/download/:id', () => {
    it('should download file and decrement counter', async () => {
      // Upload a file
      const uploadResponse = await request(app)
        .post('/api/upload')
        .field('maxDownloads', '2')
        .field('expiryTime', '3600')
        .field('fileCount', '1')
        .field('encrypted', 'false')
        .field('originalName_0', 'test.txt')
        .field('originalSize_0', '12')
        .attach('files', Buffer.from('test content'), 'test.txt');

      const fileId = uploadResponse.body.id;

      // Download the file
      const downloadResponse = await request(app).get(`/api/download/${fileId}`);
      expect(downloadResponse.status).toBe(200);

      // Check downloads left
      const infoResponse = await request(app).get(`/api/file/${fileId}`);
      expect(infoResponse.body.downloadsLeft).toBe(1);
    });

    it('should return 404 after download limit reached', async () => {
      // Upload a file with 1 download
      const uploadResponse = await request(app)
        .post('/api/upload')
        .field('maxDownloads', '1')
        .field('expiryTime', '3600')
        .field('fileCount', '1')
        .field('encrypted', 'false')
        .field('originalName_0', 'test.txt')
        .field('originalSize_0', '12')
        .attach('files', Buffer.from('test content'), 'test.txt');

      const fileId = uploadResponse.body.id;

      // First download
      await request(app).get(`/api/download/${fileId}`);

      // Second download should fail
      const secondDownload = await request(app).get(`/api/download/${fileId}`);
      expect(secondDownload.status).toBe(404);
    });
  });

  describe('File Expiration', () => {
    it('should return 404 for expired file', async () => {
      // Upload a file with 1 second expiry
      const uploadResponse = await request(app)
        .post('/api/upload')
        .field('maxDownloads', '5')
        .field('expiryTime', '1')
        .field('fileCount', '1')
        .field('encrypted', 'false')
        .field('originalName_0', 'test.txt')
        .field('originalSize_0', '12')
        .attach('files', Buffer.from('test content'), 'test.txt');

      const fileId = uploadResponse.body.id;

      // Wait for expiration
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Try to get file info
      const response = await request(app).get(`/api/file/${fileId}`);
      expect(response.status).toBe(404);
      expect(response.body.error).toContain('expired');
    });
  });
});
