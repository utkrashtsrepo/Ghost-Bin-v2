# 👻 Ghost Bin - Quick Start Guide

## Getting Started in 3 Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Application

**Option A: Development Mode** (Recommended for testing)
```bash
# Terminal 1 - Start frontend dev server
npm run dev

# Terminal 2 - Start backend server
npm run server
```

Then open: `http://localhost:5173`

**Option B: Production Mode**
```bash
# Build and start
npm run build
npm start
```

Then open: `http://localhost:3000`

### 3. Share Files Securely

1. **Upload**:
   - Drag & drop files or click to browse
   - Enter a strong password
   - Set download limit and expiration
   - Click "Encrypt & Upload"

2. **Share**:
   - Copy the generated link
   - Share the password separately (via SMS, phone call, etc.)
   - **Never send password and link together!**

3. **Download**:
   - Receiver opens the link
   - Enters the password
   - Files are decrypted and downloaded
   - Files automatically vanish after download

## 🔐 Security Tips

- ✅ Use strong, unique passwords
- ✅ Share password through different channel than link
- ✅ Set appropriate download limits (usually 1)
- ✅ Use short expiration times for sensitive data
- ❌ Don't share password in same message as link
- ❌ Don't reuse passwords

## 🎯 Use Cases

- Share confidential documents
- Send passwords securely
- Transfer sensitive files
- One-time file sharing
- Temporary file hosting

## 🛠️ Troubleshooting

**Port already in use?**
```bash
# Change port in server/index.js
const PORT = 3001; // or any available port
```

**Files not uploading?**
- Check file size (default limit: 100MB)
- Ensure both frontend and backend are running
- Check browser console for errors

**Decryption fails?**
- Verify correct password
- Check if file hasn't expired
- Ensure download limit not reached

## 📱 Network Access

To access from other devices on your network:

1. Find your local IP:
   ```bash
   # Windows
   ipconfig
   
   # Mac/Linux
   ifconfig
   ```

2. Access from other devices:
   ```
   http://YOUR_LOCAL_IP:3000
   ```

## 🚀 Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Customize the UI in `style.css`
- Adjust security settings in `server/index.js`
- Deploy to production server

---

**Need Help?** Check the main README or open an issue on GitHub.
