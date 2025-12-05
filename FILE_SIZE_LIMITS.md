# 📦 Ghost Bin - File Size Limits

## Current Limits

### Default Configuration

**Maximum File Size:** `100 MB per file`

**Location in code:**
- `server/index.js` (line 36)
- `server/production.js` (line 37)

```javascript
const upload = multer({ 
  storage,
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB
});
```

### Multiple Files

- **Per file limit:** 100 MB
- **Total upload limit:** No hard limit (depends on server resources)
- **Number of files:** No hard limit

**Examples:**
- ✅ 1 file × 100 MB = 100 MB total
- ✅ 5 files × 20 MB = 100 MB total
- ✅ 10 files × 10 MB = 100 MB total
- ❌ 1 file × 150 MB = Exceeds limit

---

## How to Change the Limit

### Option 1: Increase Limit

**To allow 500 MB files:**

1. Edit `server/index.js`:
```javascript
const upload = multer({ 
  storage,
  limits: { fileSize: 500 * 1024 * 1024 } // 500MB
});
```

2. Edit `server/production.js`:
```javascript
const upload = multer({ 
  storage,
  limits: { fileSize: 500 * 1024 * 1024 } // 500MB
});
```

3. Restart the server

### Option 2: Decrease Limit

**To allow only 10 MB files:**

```javascript
const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});
```

### Option 3: Remove Limit (Not Recommended)

```javascript
const upload = multer({ 
  storage
  // No limits specified
});
```

⚠️ **Warning:** Removing limits can cause:
- Server memory issues
- Disk space problems
- Slow uploads/downloads
- Potential abuse

---

## Size Calculations

### Common File Sizes

| Size | Bytes | Configuration |
|------|-------|---------------|
| 1 MB | 1,048,576 | `1 * 1024 * 1024` |
| 10 MB | 10,485,760 | `10 * 1024 * 1024` |
| 50 MB | 52,428,800 | `50 * 1024 * 1024` |
| 100 MB | 104,857,600 | `100 * 1024 * 1024` |
| 500 MB | 524,288,000 | `500 * 1024 * 1024` |
| 1 GB | 1,073,741,824 | `1024 * 1024 * 1024` |

### Quick Reference

```javascript
// Megabytes to bytes
const MB = 1024 * 1024;

// Examples:
limits: { fileSize: 10 * MB }    // 10 MB
limits: { fileSize: 100 * MB }   // 100 MB
limits: { fileSize: 1024 * MB }  // 1 GB
```

---

## What Happens When Limit is Exceeded?

### User Experience

1. **Upload starts** normally
2. **Progress bar** shows upload
3. **Server rejects** when limit exceeded
4. **Error message** shown: "Upload failed. Please try again."
5. **Files not saved** on server

### Server Behavior

- Multer stops the upload
- Returns error to client
- No files are saved
- Temporary files cleaned up

### Error Handling

Current implementation shows generic error. You can improve it:

```javascript
// In server/index.js
app.use((error, req, res, next) => {
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      error: 'File too large',
      message: 'Maximum file size is 100 MB',
      maxSize: 100 * 1024 * 1024
    });
  }
  next(error);
});
```

---

## Performance Considerations

### Small Files (< 10 MB)
- ✅ Fast encryption
- ✅ Fast upload
- ✅ Fast download
- ✅ Low memory usage
- ✅ Quick processing

### Medium Files (10-50 MB)
- ⚠️ Moderate encryption time
- ⚠️ Moderate upload time
- ⚠️ Moderate download time
- ⚠️ Medium memory usage
- ⚠️ Noticeable processing

### Large Files (50-100 MB)
- ⚠️ Slow encryption (with password)
- ⚠️ Slow upload
- ⚠️ Slow download
- ⚠️ High memory usage
- ⚠️ Significant processing time

### Very Large Files (> 100 MB)
- ❌ Currently blocked
- ❌ Would require more memory
- ❌ Would take very long
- ❌ Could cause server issues

---

## Recommendations

### For Different Use Cases

**Personal Use (Home Network):**
```javascript
limits: { fileSize: 100 * 1024 * 1024 } // 100 MB
```
- Good balance
- Handles most files
- Won't overwhelm server

**Small Team (Office):**
```javascript
limits: { fileSize: 250 * 1024 * 1024 } // 250 MB
```
- Larger presentations
- Video files
- Design files

**Public Server:**
```javascript
limits: { fileSize: 50 * 1024 * 1024 } // 50 MB
```
- Prevent abuse
- Manage resources
- Faster processing

**High-Security Environment:**
```javascript
limits: { fileSize: 10 * 1024 * 1024 } // 10 MB
```
- Quick encryption
- Fast transfers
- Lower risk

---

## Additional Limits You Can Set

### Number of Files

```javascript
const upload = multer({ 
  storage,
  limits: { 
    fileSize: 100 * 1024 * 1024,
    files: 10 // Maximum 10 files per upload
  }
});
```

### Field Name Length

```javascript
const upload = multer({ 
  storage,
  limits: { 
    fileSize: 100 * 1024 * 1024,
    fieldNameSize: 100 // Max field name length
  }
});
```

### Total Upload Size

```javascript
const upload = multer({ 
  storage,
  limits: { 
    fileSize: 100 * 1024 * 1024,
    files: 10,
    // Total size for all files combined
    // Note: This is per-field, not total request
  }
});
```

---

## Disk Space Considerations

### Storage Requirements

**With 100 MB limit:**
- Each upload: Up to 100 MB
- 10 concurrent uploads: Up to 1 GB
- 100 uploads/day: Up to 10 GB/day

**Recommendations:**
- Monitor disk space regularly
- Set up automatic cleanup
- Consider disk space when setting limits
- Use separate partition for uploads

### Cleanup Strategy

Files are automatically deleted:
- ✅ After download (if limit reached)
- ✅ After expiration
- ✅ Every 60 seconds (periodic cleanup)

---

## Network Considerations

### Upload Time Estimates

**With 10 Mbps upload speed:**
- 10 MB file: ~8 seconds
- 50 MB file: ~40 seconds
- 100 MB file: ~80 seconds

**With 100 Mbps upload speed:**
- 10 MB file: <1 second
- 50 MB file: ~4 seconds
- 100 MB file: ~8 seconds

**Add encryption time (with password):**
- Small files: +1-2 seconds
- Medium files: +5-10 seconds
- Large files: +15-30 seconds

---

## Browser Limitations

### Memory Limits

**Browser encryption (with password):**
- Uses browser memory
- Large files may cause issues
- Mobile browsers more limited

**Recommendations:**
- Desktop: Up to 100 MB okay
- Mobile: Keep under 50 MB
- Tablets: Up to 75 MB okay

---

## Monitoring File Sizes

### Add Size Display

You can show file sizes in the UI:

```javascript
// In main.js
function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Show file size
selectedFiles.forEach(file => {
  console.log(`${file.name}: ${formatBytes(file.size)}`);
});
```

### Warn Users

```javascript
// Check file size before upload
const MAX_SIZE = 100 * 1024 * 1024;
const tooLarge = selectedFiles.filter(f => f.size > MAX_SIZE);

if (tooLarge.length > 0) {
  alert(`These files are too large (max 100 MB):\n${tooLarge.map(f => f.name).join('\n')}`);
  return;
}
```

---

## Summary

**Current Limit:** 100 MB per file

**To Change:**
1. Edit `server/index.js` and `server/production.js`
2. Modify the `limits: { fileSize: ... }` value
3. Restart the server

**Considerations:**
- Server resources
- Network speed
- User experience
- Security concerns
- Disk space

**Recommended Limits:**
- Personal: 100 MB
- Team: 250 MB
- Public: 50 MB
- High-security: 10 MB

---

Need to change the limit? Edit the server files and restart! 👻
