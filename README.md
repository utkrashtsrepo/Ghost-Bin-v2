# 👻 Ghost Bin

**Encrypted Self-Destructing File Sharing**

Ghost Bin is a secure, privacy-focused file sharing application that encrypts files before upload and automatically destroys them after download. Perfect for sharing sensitive documents that should vanish without a trace.

## ✨ Features

- 🔐 **End-to-End Encryption**: Files are encrypted with AES-256 in the browser before upload
- 🔑 **Password Protection**: Sender sets a password that receiver must enter to decrypt
- 👻 **Self-Destructing**: Files automatically vanish after download or expiration
- ⏱️ **Time-Limited**: Set custom expiration times (1 hour to 7 days)
- 📊 **Download Limits**: Control how many times a file can be downloaded
- 🎨 **Interactive UI**: Beautiful, modern interface with animations
- 🚀 **No Registration**: No accounts, no tracking, just secure sharing
- 📦 **Multiple Files**: Upload and share multiple files at once

## 🚀 Quick Start

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# In another terminal, start the backend
npm run server
```

Visit `http://localhost:5173` for the frontend and the backend runs on `http://localhost:3000`.

### Production Build

```bash
# Build the frontend
npm run build

# Start production server
npm start
```

## 🔒 How It Works

1. **Upload**: Select files and set a strong password
2. **Encrypt**: Files are encrypted in your browser using AES-256
3. **Share**: Copy the link and share the password separately (via different channel)
4. **Download**: Receiver enters password to decrypt and download
5. **Vanish**: Files self-destruct after download or expiration

## 🛠️ Technology Stack

- **Frontend**: Vanilla JavaScript, Vite
- **Backend**: Node.js, Express
- **Encryption**: CryptoJS (AES-256)
- **Storage**: Temporary file system storage
- **Styling**: Custom CSS with animations

## 📝 Configuration

### File Size Limit

Default: 100MB per file. Modify in `server/index.js`:

```javascript
const upload = multer({ 
  storage,
  limits: { fileSize: 100 * 1024 * 1024 } // Change this value
});
```

### Port Configuration

Default ports:
- Frontend (dev): 5173
- Backend: 3000

Change backend port in `server/index.js`:

```javascript
const PORT = 3000; // Change this value
```

## 🔐 Security Features

- **Client-Side Encryption**: Files never leave your browser unencrypted
- **No Password Storage**: Passwords are never sent to or stored on the server
- **Automatic Cleanup**: Files are permanently deleted after download/expiration
- **Memory-Only Metadata**: File metadata stored in memory, not database
- **No Logging**: No tracking or logging of user activity

## 📦 API Endpoints

### Upload File
```
POST /api/upload
Content-Type: multipart/form-data

Body:
- files: encrypted file(s)
- maxDownloads: number
- expiryTime: seconds
- fileCount: number
- originalName_*: original filenames
- originalSize_*: original file sizes
```

### Get File Info
```
GET /api/file/:id

Response:
{
  files: [...],
  downloadsLeft: number,
  expiresAt: timestamp,
  encrypted: boolean
}
```

### Download File
```
GET /api/download/:id

Response: Encrypted file data
Headers: X-File-Metadata
```

## 🎨 Customization

### Branding

Update the logo and colors in `style.css`:

```css
:root {
  --primary: #8b5cf6;
  --secondary: #ec4899;
  --ghost-gradient: linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%);
}
```

### Expiration Options

Modify expiration times in `index.html`:

```html
<select id="expiry-time">
  <option value="3600">1 hour</option>
  <option value="21600">6 hours</option>
  <option value="86400" selected>24 hours</option>
  <option value="604800">7 days</option>
</select>
```

## � Testing

Ghost Bin includes comprehensive testing at three levels:

### Quick Start

```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install

# Run all tests
npm run test:all
```

### Test Suites

```bash
# Unit tests (25 tests)
npm run test:unit

# Integration tests (12 tests)
npm run test:integration

# End-to-end tests (15+ tests)
npm run test:e2e

# Watch mode
npm test

# Coverage report
npm run test:unit -- --coverage
```

### Test Coverage

- **Unit Tests:** Utility functions, encryption, validation
- **Integration Tests:** API endpoints, server logic
- **E2E Tests:** Complete user workflows, UI interactions

**Total:** 52+ tests covering all major functionality

For detailed testing documentation, see [TESTING.md](TESTING.md)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

### Before Contributing

1. Run tests: `npm run test:all`
2. Ensure all tests pass
3. Add tests for new features
4. Update documentation

## 📄 License

MIT License - feel free to use this project for any purpose.

## ⚠️ Disclaimer

This is a demonstration project. For production use with highly sensitive data, consider additional security measures such as:
- HTTPS/TLS encryption
- Rate limiting
- CAPTCHA protection
- Persistent database with encryption at rest
- Regular security audits

## 🙏 Acknowledgments

Built with security and privacy in mind. Files truly vanish like ghosts! 👻

---

**Remember**: Always share the password through a different channel than the link for maximum security!
