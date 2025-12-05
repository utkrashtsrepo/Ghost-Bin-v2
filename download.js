import CryptoJS from 'crypto-js';

const fileId = window.location.pathname.split('/').pop();
const downloadSection = document.getElementById('download-section');
const fileInfoDisplay = document.getElementById('file-info-display');

let fileData = null;

async function loadFileInfo() {
  try {
    const response = await fetch(`/api/file/${fileId}`);
    const data = await response.json();

    if (!response.ok) {
      showError(data.error || 'File not found or expired');
      return;
    }

    fileData = data;
    
    if (data.encrypted) {
      showPasswordPrompt(data);
    } else {
      showDownloadUI(data);
    }
  } catch (error) {
    showError('Failed to load file information');
  }
}

function showPasswordPrompt(data) {
  const expiryDate = new Date(data.expiresAt);
  
  fileInfoDisplay.innerHTML = `
    <div class="download-card">
      <div class="file-icon">🔐</div>
      <h2>Encrypted Files Ready</h2>
      <p style="color: #666; margin: 16px 0;">This file is password protected. Enter the password to view details and download.</p>
      
      <div class="file-info">
        <div class="info-item">
          <span class="label">File count:</span>
          <span class="value">${data.fileCount} file(s)</span>
        </div>
        <div class="info-item">
          <span class="label">Downloads remaining:</span>
          <span class="value">${data.downloadsLeft}</span>
        </div>
        <div class="info-item">
          <span class="label">Expires:</span>
          <span class="value">${expiryDate.toLocaleString()}</span>
        </div>
      </div>

      <div class="password-section">
        <label for="download-password">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          Enter Password to Decrypt
        </label>
        <input type="password" id="download-password" placeholder="Enter the password" autofocus>
        <small class="hint">The sender should have shared this password with you</small>
      </div>

      <button id="verify-btn" class="btn-primary">
        <span>🔓 Verify & View Files</span>
      </button>
    </div>
  `;

  const passwordInput = document.getElementById('download-password');
  const verifyBtn = document.getElementById('verify-btn');

  passwordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && passwordInput.value.trim()) {
      verifyPassword();
    }
  });

  verifyBtn.addEventListener('click', () => verifyPassword());
}

async function verifyPassword() {
  const passwordInput = document.getElementById('download-password');
  const password = passwordInput.value.trim();

  if (!password) {
    showNotification('Please enter a password', 'error');
    return;
  }

  const verifyBtn = document.getElementById('verify-btn');
  verifyBtn.disabled = true;
  verifyBtn.innerHTML = '<span>⏳ Verifying...</span>';

  try {
    // Decrypt filenames to verify password
    const decryptedFiles = [];
    for (const file of fileData.files) {
      try {
        const decryptedName = CryptoJS.AES.decrypt(file.encryptedName, password).toString(CryptoJS.enc.Utf8);
        if (!decryptedName) {
          throw new Error('Invalid password');
        }
        decryptedFiles.push({
          originalName: decryptedName,
          size: file.size
        });
      } catch (error) {
        showNotification('Incorrect password. Please try again.', 'error');
        verifyBtn.disabled = false;
        verifyBtn.innerHTML = '<span>🔓 Verify & View Files</span>';
        return;
      }
    }

    // Password is correct, show file details
    fileData.decryptedFiles = decryptedFiles;
    fileData.password = password;
    showDownloadUI(fileData);
  } catch (error) {
    showNotification('Verification failed. Please try again.', 'error');
    verifyBtn.disabled = false;
    verifyBtn.innerHTML = '<span>🔓 Verify & View Files</span>';
  }
}

function showDownloadUI(data) {
  const expiryDate = new Date(data.expiresAt);
  const files = data.encrypted ? data.decryptedFiles : data.files;
  
  fileInfoDisplay.innerHTML = `
    <div class="download-card">
      <div class="file-icon">${data.encrypted ? '🔓' : '📁'}</div>
      <h2>${files.length} File(s) Ready</h2>
      
      <div class="file-list">
        ${files.map(f => `
          <div class="file-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
              <polyline points="13 2 13 9 20 9"/>
            </svg>
            <div class="file-details">
              <span class="file-name">${f.originalName}</span>
              <span class="file-size">${formatBytes(f.size)}</span>
            </div>
          </div>
        `).join('')}
      </div>
      
      <div class="file-info">
        <div class="info-item">
          <span class="label">Downloads remaining:</span>
          <span class="value">${data.downloadsLeft}</span>
        </div>
        <div class="info-item">
          <span class="label">Expires:</span>
          <span class="value">${expiryDate.toLocaleString()}</span>
        </div>
      </div>

      <button id="download-btn" class="btn-primary">
        <span>📥 Download ${files.length > 1 ? 'All Files' : 'File'}</span>
      </button>
    </div>
  `;

  document.getElementById('download-btn').addEventListener('click', () => downloadFiles());
}

async function downloadFiles() {
  const downloadBtn = document.getElementById('download-btn');
  downloadBtn.disabled = true;
  
  if (fileData.encrypted) {
    downloadBtn.innerHTML = '<span>⏳ Downloading & Decrypting...</span>';
  } else {
    downloadBtn.innerHTML = '<span>⏳ Downloading...</span>';
  }

  try {
    const response = await fetch(`/api/download/${fileId}`);
    
    if (!response.ok) {
      const data = await response.json();
      showError(data.error || 'Download failed');
      return;
    }

    if (fileData.encrypted) {
      // Get encrypted data
      const encryptedData = await response.text();
      const metadata = JSON.parse(response.headers.get('X-File-Metadata'));

      // Show decryption progress
      showDecryptionProgress();

      // Decrypt files
      try {
        if (metadata.files.length === 1) {
          // Single file
          const decrypted = await decryptData(encryptedData, fileData.password);
          downloadDecryptedFile(decrypted, fileData.decryptedFiles[0].originalName);
        } else {
          // Multiple files - decrypt each
          const decryptedFiles = [];
          for (let i = 0; i < metadata.files.length; i++) {
            const fileDataStr = encryptedData.split('|||FILE_SEPARATOR|||')[i];
            const decrypted = await decryptData(fileDataStr, fileData.password);
            decryptedFiles.push({
              data: decrypted,
              name: fileData.decryptedFiles[i].originalName
            });
          }
          
          // Download all files
          await createAndDownloadZip(decryptedFiles);
        }

        showSuccess();
        
        // Reload to show updated download count
        setTimeout(() => loadFileInfo(), 2000);
      } catch (decryptError) {
        console.error('Decryption error:', decryptError);
        showError('Decryption failed. Please try again.');
        downloadBtn.disabled = false;
        downloadBtn.innerHTML = '<span>📥 Download</span>';
      }
    } else {
      // Non-encrypted file - direct download
      const blob = await response.blob();
      const contentDisposition = response.headers.get('Content-Disposition');
      const filename = contentDisposition 
        ? contentDisposition.split('filename=')[1].replace(/"/g, '')
        : 'download';
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      showSuccess();
      
      // Reload to show updated download count
      setTimeout(() => loadFileInfo(), 2000);
    }
  } catch (error) {
    console.error('Download error:', error);
    showError('Download failed. Please try again.');
    downloadBtn.disabled = false;
    downloadBtn.innerHTML = '<span>📥 Download</span>';
  }
}

async function decryptData(encryptedString, password) {
  return new Promise((resolve, reject) => {
    try {
      const decrypted = CryptoJS.AES.decrypt(encryptedString, password);
      const typedArray = convertWordArrayToUint8Array(decrypted);
      
      if (typedArray.length === 0) {
        reject(new Error('Decryption failed - wrong password'));
        return;
      }
      
      resolve(typedArray);
    } catch (error) {
      reject(error);
    }
  });
}

function convertWordArrayToUint8Array(wordArray) {
  const words = wordArray.words;
  const sigBytes = wordArray.sigBytes;
  const u8 = new Uint8Array(sigBytes);
  
  for (let i = 0; i < sigBytes; i++) {
    u8[i] = (words[i >>> 2] >>> (24 - (i % 4) * 8)) & 0xff;
  }
  
  return u8;
}

function downloadDecryptedFile(data, filename) {
  const blob = new Blob([data]);
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

async function createAndDownloadZip(files) {
  // For simplicity, download files individually
  // In production, you'd want to use a zip library like JSZip
  for (const file of files) {
    downloadDecryptedFile(file.data, file.name);
    await new Promise(resolve => setTimeout(resolve, 500));
  }
}

function showDecryptionProgress() {
  fileInfoDisplay.innerHTML = `
    <div class="download-card">
      <div class="encryption-animation">
        <div class="lock-icon">🔓</div>
        <div class="encryption-waves"></div>
      </div>
      <h2>Decrypting Files...</h2>
      <p style="color: #666; margin-top: 16px;">Please wait while we decrypt your files</p>
    </div>
  `;
}

function showSuccess() {
  showNotification('Files decrypted and downloaded successfully!', 'success');
}

function showError(message) {
  fileInfoDisplay.innerHTML = `
    <div class="download-card error">
      <div class="error-icon">❌</div>
      <h2>${message}</h2>
      <p style="color: #666; margin: 16px 0;">This file may have expired or reached its download limit</p>
      <a href="/" class="btn-primary" style="display: inline-block; text-decoration: none;">
        <span>👻 Upload New File</span>
      </a>
    </div>
  `;
}

function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => notification.classList.add('show'), 100);
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Add particle effect
function createParticles() {
  const container = document.querySelector('.ghost-particles');
  for (let i = 0; i < 20; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.animationDelay = Math.random() * 5 + 's';
    particle.style.animationDuration = (5 + Math.random() * 5) + 's';
    container.appendChild(particle);
  }
}

createParticles();
loadFileInfo();
