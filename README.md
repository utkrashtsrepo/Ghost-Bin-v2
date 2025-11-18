# SecureShare - Self-Destructing File Sharing

A secure file sharing webapp with self-destruct functionality. Users can upload files and generate shareable links with full control over expiration and download limits.

## Features

- 📤 Drag & drop file upload
- 🔗 Shareable links with unique IDs
- ⏰ Time-based expiration (1 hour to 7 days)
- 🔢 Download limit control (1-100 downloads)
- 🗑️ Automatic file deletion after expiry or download limit
- 📦 Multiple file support with automatic zip creation
- 📊 Real-time upload progress
- 📱 Responsive design

## Installation

```bash
npm install
```

## Usage

### Option 1: Development (Local Testing)

1. Start the backend server:
```bash
npm run server
```

2. In a separate terminal, start the frontend dev server:
```bash
npm run dev
```

3. Open your browser to `http://localhost:5173`

### Option 2: Production (Share with Others)

**Using ngrok (Easiest - Recommended):**

1. Install ngrok: https://ngrok.com/download

2. Build the frontend:
```bash
npm run build
```

3. Start the production server:
```bash
npm start
```

4. In another terminal, create public tunnel:
```bash
ngrok http 3000
```

5. Copy the ngrok URL (e.g., `https://abc123.ngrok.io`) and share it!
   - Anyone can upload files at that URL
   - Share the download links with anyone, anywhere

**Using Local Network (Same WiFi only):**

1. Build and start:
```bash
npm run build
npm start
```

2. Find your local IP:
   - Windows: `ipconfig` (look for IPv4 Address)
   - Mac/Linux: `ifconfig` or `ip addr`

3. Share `http://YOUR_IP:3000` with devices on same network

## How It Works

1. Upload files with drag & drop or file picker
2. Set max downloads and expiration time
3. Get a unique shareable link
4. Recipients can download until limit is reached or file expires
5. Files are automatically deleted after expiry

## Production Build

```bash
npm run build
npm run preview
```

## Tech Stack

- Frontend: Vanilla JS, Vite
- Backend: Express.js, Multer
- File IDs: nanoid
