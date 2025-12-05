# 👻 Ghost Bin - Test Checklist

## ✅ Verify Optional Password Feature

### Upload Tests

#### Test 1: Upload WITH Password
- [ ] Select a file
- [ ] Enter password: "TestPassword123"
- [ ] Button should show: "🔐 Encrypt & Upload"
- [ ] Status should show: "Will be encrypted" (green)
- [ ] Click upload
- [ ] Should show encryption progress
- [ ] Should show password reminder after upload
- [ ] Copy the link

#### Test 2: Upload WITHOUT Password
- [ ] Select a file
- [ ] Leave password field EMPTY
- [ ] Button should show: "📤 Upload Files"
- [ ] Status should show: "No encryption" (orange)
- [ ] Click upload
- [ ] Should upload directly (no encryption progress)
- [ ] Should NOT show password reminder
- [ ] Copy the link

### Download Tests

#### Test 3: Download Encrypted File
- [ ] Open link from Test 1
- [ ] Should see: "Encrypted Files Ready"
- [ ] Should see: Password prompt
- [ ] Should NOT see: Filenames
- [ ] Enter WRONG password
- [ ] Should show: Error message
- [ ] Filenames should still be hidden
- [ ] Enter CORRECT password: "TestPassword123"
- [ ] Should see: Filenames revealed
- [ ] Should see: "📥 Download" button
- [ ] Click download
- [ ] Files should decrypt and download
- [ ] Should show success message

#### Test 4: Download Non-Encrypted File
- [ ] Open link from Test 2
- [ ] Should see: "X File(s) Ready"
- [ ] Should NOT see: Password prompt
- [ ] Should see: Filenames immediately
- [ ] Should see: "📥 Download" button
- [ ] Click download
- [ ] Files should download directly
- [ ] Should show success message

### UI Tests

#### Test 5: Dynamic Button Text
- [ ] Open upload page
- [ ] No files selected: Button disabled
- [ ] Select files, no password: "📤 Upload Files"
- [ ] Enter password: Button changes to "🔐 Encrypt & Upload"
- [ ] Clear password: Button changes back to "📤 Upload Files"

#### Test 6: Visual Feedback
- [ ] Select files without password
- [ ] Status shows orange "No encryption"
- [ ] Enter password
- [ ] Status changes to green "Will be encrypted"
- [ ] Clear password
- [ ] Status changes back to orange

#### Test 7: Password Reminder
- [ ] Upload with password
- [ ] Result page should show password reminder
- [ ] Upload without password
- [ ] Result page should NOT show password reminder

### Security Tests

#### Test 8: Filename Encryption
- [ ] Upload file with password: "secret_document.pdf"
- [ ] Open download link
- [ ] Filename should NOT be visible
- [ ] Enter wrong password
- [ ] Filename should still be hidden
- [ ] Enter correct password
- [ ] Filename should now be visible: "secret_document.pdf"

#### Test 9: Multiple Files
- [ ] Upload 3 files with password
- [ ] Download page should show: "3 file(s)"
- [ ] Should NOT show individual filenames
- [ ] Enter password
- [ ] Should show all 3 filenames
- [ ] Download should work for all files

#### Test 10: Self-Destruct
- [ ] Upload file with 1 max download
- [ ] Download the file
- [ ] Try to access link again
- [ ] Should show: "Download limit reached"
- [ ] File should be deleted from server

### Edge Cases

#### Test 11: Empty Password Field
- [ ] Select files
- [ ] Enter password, then delete it completely
- [ ] Field should be empty
- [ ] Should be treated as "no password"
- [ ] Upload should work without encryption

#### Test 12: Spaces in Password
- [ ] Upload with password: "   " (only spaces)
- [ ] Should be treated as empty (no password)
- [ ] Should upload without encryption

#### Test 13: Special Characters in Password
- [ ] Upload with password: "P@ssw0rd!#$%"
- [ ] Should encrypt successfully
- [ ] Download with same password
- [ ] Should decrypt successfully

#### Test 14: Very Long Password
- [ ] Upload with 50+ character password
- [ ] Should encrypt successfully
- [ ] Download with same password
- [ ] Should decrypt successfully

### Browser Tests

#### Test 15: Different Browsers
- [ ] Test in Chrome
- [ ] Test in Firefox
- [ ] Test in Edge
- [ ] Test in Safari (if available)
- [ ] All should work consistently

#### Test 16: Mobile Browsers
- [ ] Test on mobile Chrome
- [ ] Test on mobile Safari
- [ ] Touch interactions should work
- [ ] UI should be responsive

### Performance Tests

#### Test 17: Large File Without Password
- [ ] Upload 50MB file without password
- [ ] Should be fast (no encryption)
- [ ] Download should be fast

#### Test 18: Large File With Password
- [ ] Upload 50MB file with password
- [ ] Should show encryption progress
- [ ] Download should show decryption progress
- [ ] Should work correctly

#### Test 19: Multiple Large Files
- [ ] Upload 5 files (10MB each) with password
- [ ] Should encrypt all files
- [ ] Should show progress for each
- [ ] Download should decrypt all

### Server Tests

#### Test 20: Server Handles Both Types
- [ ] Upload encrypted file
- [ ] Upload non-encrypted file
- [ ] Server should handle both
- [ ] Check server logs for correct messages

#### Test 21: Metadata Storage
- [ ] Upload encrypted file
- [ ] Check server stores encrypted filenames
- [ ] Upload non-encrypted file
- [ ] Check server stores plain filenames

---

## 🎯 Expected Results

### All Tests Should Pass ✅

If any test fails:
1. Check browser console for errors
2. Check server logs
3. Verify file paths are correct
4. Ensure crypto-js is loaded
5. Check network requests

---

## 🐛 Common Issues

**Issue: Button doesn't change text**
- Solution: Check if `upload-btn-text` element exists

**Issue: Encryption fails**
- Solution: Verify crypto-js is loaded

**Issue: Filenames visible when they shouldn't be**
- Solution: Check server response format

**Issue: Password verification fails**
- Solution: Check password trimming logic

---

## 📊 Test Results Template

```
Date: ___________
Tester: ___________

Upload Tests:
- Test 1: [ ] Pass [ ] Fail
- Test 2: [ ] Pass [ ] Fail

Download Tests:
- Test 3: [ ] Pass [ ] Fail
- Test 4: [ ] Pass [ ] Fail

UI Tests:
- Test 5: [ ] Pass [ ] Fail
- Test 6: [ ] Pass [ ] Fail
- Test 7: [ ] Pass [ ] Fail

Security Tests:
- Test 8: [ ] Pass [ ] Fail
- Test 9: [ ] Pass [ ] Fail
- Test 10: [ ] Pass [ ] Fail

Edge Cases:
- Test 11: [ ] Pass [ ] Fail
- Test 12: [ ] Pass [ ] Fail
- Test 13: [ ] Pass [ ] Fail
- Test 14: [ ] Pass [ ] Fail

Browser Tests:
- Test 15: [ ] Pass [ ] Fail
- Test 16: [ ] Pass [ ] Fail

Performance Tests:
- Test 17: [ ] Pass [ ] Fail
- Test 18: [ ] Pass [ ] Fail
- Test 19: [ ] Pass [ ] Fail

Server Tests:
- Test 20: [ ] Pass [ ] Fail
- Test 21: [ ] Pass [ ] Fail

Overall: [ ] All Pass [ ] Some Fail

Notes:
_________________________________
_________________________________
_________________________________
```

---

**Ready to test!** 👻
