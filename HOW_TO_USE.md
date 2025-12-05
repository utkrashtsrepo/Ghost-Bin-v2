# 👻 Ghost Bin - How to Use

## Password is Optional!

Ghost Bin now supports **both encrypted and non-encrypted** file sharing. You choose based on your needs.

---

## 📤 Uploading Files

### Option 1: With Password (Encrypted) 🔐

**When to use:**
- Confidential documents
- Sensitive information
- Private files

**Steps:**
1. Select your files (drag & drop or click)
2. **Enter a password** in the password field
3. Set download limit and expiration
4. Click "🔐 Encrypt & Upload"

**What happens:**
- Files are encrypted with AES-256
- Filenames are also encrypted
- Button shows: "🔐 Encrypt & Upload"
- Status shows: "Will be encrypted" (green)

**Security:**
- ✅ Files encrypted before upload
- ✅ Filenames hidden until password entered
- ✅ Zero-knowledge (server can't decrypt)
- ✅ Password never sent to server

---

### Option 2: Without Password (No Encryption) 📤

**When to use:**
- Public files
- Non-sensitive documents
- Quick sharing

**Steps:**
1. Select your files (drag & drop or click)
2. **Leave password field empty**
3. Set download limit and expiration
4. Click "📤 Upload Files"

**What happens:**
- Files uploaded as-is (no encryption)
- Faster upload and download
- Button shows: "📤 Upload Files"
- Status shows: "No encryption" (orange)

**Security:**
- ✅ Self-destruct after download
- ✅ Time-based expiration
- ✅ Download limits
- ❌ No encryption

---

## 📥 Downloading Files

### Encrypted Files (Password Protected) 🔐

**Receiver sees:**
1. **First screen**: Password prompt
   - File count visible
   - Filenames **hidden**
   - "🔓 Verify & View Files" button

2. **After entering password**:
   - If correct: Filenames revealed
   - File details shown
   - "📥 Download" button appears

3. **Click download**:
   - Files decrypt in browser
   - Automatic download
   - Files vanish from server

**If wrong password:**
- Error message shown
- Can try again
- Filenames remain hidden

---

### Non-Encrypted Files (No Password) 📁

**Receiver sees:**
1. **Immediate access**:
   - Filenames visible right away
   - File sizes shown
   - "📥 Download" button ready

2. **Click download**:
   - Direct download
   - No decryption needed
   - Files vanish from server

---

## 🎯 Quick Decision Guide

### Use Password When:
- ✅ Sharing confidential contracts
- ✅ Sending personal information
- ✅ Transferring financial data
- ✅ Sharing medical records
- ✅ Sending passwords/credentials
- ✅ Private photos or videos

### Skip Password When:
- ✅ Public presentations
- ✅ Marketing materials
- ✅ Open-source code
- ✅ Public photos
- ✅ Non-sensitive documents
- ✅ Quick file transfers

---

## 💡 Tips

### For Senders:

**With Password:**
```
1. Choose a strong password
2. Share link via email/chat
3. Share password via SMS/phone (different channel!)
4. Confirm recipient received both
```

**Without Password:**
```
1. Just share the link
2. No password needed
3. Faster and simpler
4. Still self-destructs
```

### For Receivers:

**Encrypted Files:**
```
1. Get link from sender
2. Get password separately
3. Open link
4. Enter password
5. View files and download
```

**Non-Encrypted Files:**
```
1. Get link from sender
2. Open link
3. Download immediately
4. Done!
```

---

## 🔍 Visual Indicators

### Upload Page

**With Password:**
- Label: "Password (Optional)"
- Status: "Will be encrypted" (green text)
- Button: "🔐 Encrypt & Upload"
- Reminder: "Don't forget to share password separately!"

**Without Password:**
- Label: "Password (Optional)"
- Status: "No encryption" (orange text)
- Button: "📤 Upload Files"
- No password reminder shown

### Download Page

**Encrypted:**
- Icon: 🔐 (locked)
- Title: "Encrypted Files Ready"
- Password field visible
- Filenames hidden initially

**Non-Encrypted:**
- Icon: 📁 (folder)
- Title: "X File(s) Ready"
- No password field
- Filenames visible immediately

---

## ⚡ Performance Comparison

| Feature | With Password | Without Password |
|---------|--------------|------------------|
| Upload Speed | Slower (encryption) | Faster |
| Download Speed | Slower (decryption) | Faster |
| Security | High 🔒 | Basic 🔓 |
| Steps | 2-step download | 1-step download |
| File Size Impact | Slightly larger | Original size |

---

## 🔐 Security Levels

### Maximum Security (Use Password)
```
Encryption: AES-256 ✅
Filename Hidden: Yes ✅
Zero-Knowledge: Yes ✅
Self-Destruct: Yes ✅
Time Limit: Yes ✅
Download Limit: Yes ✅
```

### Basic Security (No Password)
```
Encryption: None ❌
Filename Hidden: No ❌
Zero-Knowledge: N/A
Self-Destruct: Yes ✅
Time Limit: Yes ✅
Download Limit: Yes ✅
```

---

## 📝 Examples

### Example 1: Confidential Contract
```
File: merger_agreement.pdf
Password: SecureContract2024!
Max Downloads: 1
Expires: 24 hours

✅ Use password - highly confidential
```

### Example 2: Team Presentation
```
File: quarterly_presentation.pptx
Password: (leave empty)
Max Downloads: 10
Expires: 7 days

✅ No password - will be shared publicly anyway
```

### Example 3: Personal Photos
```
Files: vacation_photos.zip
Password: FamilyVacation2024
Max Downloads: 3
Expires: 7 days

✅ Use password - private family photos
```

### Example 4: Open Source Code
```
File: project_source.zip
Password: (leave empty)
Max Downloads: 100
Expires: 7 days

✅ No password - public code
```

---

## ❓ FAQ

**Q: Is it really optional?**
A: Yes! You can leave the password field completely empty.

**Q: What happens if I don't use a password?**
A: Files are uploaded without encryption. They still self-destruct after download/expiration.

**Q: Can I see if a file is encrypted before downloading?**
A: Yes! Encrypted files show a password prompt. Non-encrypted files show filenames immediately.

**Q: Is it less secure without a password?**
A: Yes, but files still self-destruct. Use passwords for sensitive data.

**Q: Can I change my mind after uploading?**
A: No, encryption is decided at upload time. Upload again if needed.

**Q: How do I know if I should use a password?**
A: Ask yourself: "Would I be okay if someone else saw this?" If no, use a password.

---

## 🚀 Getting Started

1. **Open Ghost Bin** in your browser
2. **Drag & drop** your files
3. **Decide**: Password or no password?
4. **Configure** download limits and expiration
5. **Upload** and share!

---

**Remember**: Password is optional, but recommended for sensitive files! 👻

Need help? Check the [README.md](README.md) for more details.
