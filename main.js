import CryptoJS from 'crypto-js';

const uploadArea = document.getElementById('upload-area');
const fileInput = document.getElementById('file-input');
const uploadBtn = document.getElementById('upload-btn');
const passwordInput = document.getElementById('password');
const maxDownloads = document.getElementById('max-downloads');
const expiryTime = document.getElementById('expiry-time');
const uploadSection = document.getElementById('upload-section');
const resultSection = document.getElementById('result-section');
const progressSection = document.getElementById('progress-section');
const shareLink = document.getElementById('share-link');
const copyBtn = document.getElementById('copy-btn');
const newUploadBtn = document.getElementById('new-upload-btn');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const progressSubtext = document.getElementById('progress-subtext');
const downloadsLeft = document.getElementById('downloads-left');
const expiresAt = document.getElementById('expires-at');

let selectedFiles = [];

// Drag and drop handlers
uploadArea.addEventListener('click', () => fileInput.click());

uploadArea.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadArea.classList.add('drag-over');
});

uploadArea.addEventListener('dragleave', () => {
  uploadArea.classList.remove('drag-over');
});

uploadArea.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadArea.classList.remove('drag-over');
  selectedFiles = Array.from(e.dataTransfer.files);
  updateUploadButton();
});

fileInput.addEventListener('change', (e) => {
  selectedFiles = Array.from(e.target.files);
  updateUploadButton();
});

passwordInput.addEventListener('input', updateUploadButton);

function updateUploadButton() {
  const hasFiles = selectedFiles.length > 0;
  const hasPassword = passwordInput.value.trim().length > 0;
  const uploadBtnText = document.getElementById('upload-btn-text');
  
  if (hasFiles) {
    uploadBtn.disabled = false;
    const uploadText = uploadArea.querySelector('.upload-text');
    if (hasPassword) {
      uploadText.textContent = `${selectedFiles.length} file(s) selected - Will be encrypted`;
      uploadText.style.color = '#10b981';
      uploadBtnText.textContent = '🔐 Encrypt & Upload';
    } else {
      uploadText.textContent = `${selectedFiles.length} file(s) selected - No encryption`;
      uploadText.style.color = '#f59e0b';
      uploadBtnText.textContent = '📤 Upload Files';
    }
  } else {
    uploadBtn.disabled = true;
    const uploadText = uploadArea.querySelector('.upload-text');
    uploadText.textContent = 'Drag & drop files here or click to browse';
    uploadText.style.color = '';
    uploadBtnText.textContent = '📤 Upload Files';
  }
}

// Encrypt file using AES
async function encryptFile(file, password) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const wordArray = CryptoJS.lib.WordArray.create(e.target.result);
        const encrypted = CryptoJS.AES.encrypt(wordArray, password).toString();
        
        // Convert encrypted string to blob
        const blob = new Blob([encrypted], { type: 'application/octet-stream' });
        resolve(blob);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}

uploadBtn.addEventListener('click', async () => {
  if (selectedFiles.length === 0) return;

  const password = passwordInput.value.trim();
  const hasPassword = password.length > 0;
  
  uploadSection.classList.add('hidden');
  progressSection.classList.remove('hidden');
  
  if (hasPassword) {
    progressText.textContent = 'Encrypting files...';
    progressSubtext.textContent = 'This may take a moment for large files';
  } else {
    progressText.textContent = 'Uploading files...';
    progressSubtext.textContent = 'No encryption - faster upload';
  }

  try {
    const formData = new FormData();
    
    if (hasPassword) {
      // Encrypt all files and filenames
      const encryptedFiles = [];
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        progressText.textContent = `Encrypting ${file.name}... (${i + 1}/${selectedFiles.length})`;
        progressFill.style.width = ((i / selectedFiles.length) * 50) + '%';
        
        const encryptedBlob = await encryptFile(file, password);
        const encryptedName = CryptoJS.AES.encrypt(file.name, password).toString();
        
        encryptedFiles.push({
          blob: encryptedBlob,
          encryptedName: encryptedName,
          size: file.size
        });
      }

      // Upload encrypted files
      progressText.textContent = 'Uploading encrypted files...';
      progressSubtext.textContent = 'Secure transfer in progress';
      progressFill.style.width = '50%';

      encryptedFiles.forEach((file, index) => {
        formData.append('files', file.blob, `encrypted_${index}.bin`);
        formData.append(`encryptedName_${index}`, file.encryptedName);
        formData.append(`originalSize_${index}`, file.size);
      });
      formData.append('encrypted', 'true');
    } else {
      // Upload files without encryption
      progressFill.style.width = '10%';
      selectedFiles.forEach((file, index) => {
        formData.append('files', file, file.name);
        formData.append(`originalName_${index}`, file.name);
        formData.append(`originalSize_${index}`, file.size);
      });
      formData.append('encrypted', 'false');
    }
    
    formData.append('maxDownloads', maxDownloads.value);
    formData.append('expiryTime', expiryTime.value);
    formData.append('fileCount', selectedFiles.length);

    const xhr = new XMLHttpRequest();
    
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) {
        const basePercent = hasPassword ? 50 : 10;
        const percent = basePercent + (e.loaded / e.total) * (100 - basePercent);
        progressFill.style.width = percent + '%';
        progressText.textContent = `Uploading... ${Math.round(percent)}%`;
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status === 200) {
        const response = JSON.parse(xhr.responseText);
        showResult(response, hasPassword);
      } else {
        alert('Upload failed. Please try again.');
        resetUpload();
      }
    });

    xhr.addEventListener('error', () => {
      alert('Upload failed. Please try again.');
      resetUpload();
    });

    xhr.open('POST', '/api/upload');
    xhr.send(formData);
  } catch (error) {
    console.error('Upload error:', error);
    alert('Upload failed. Please try again.');
    resetUpload();
  }
});

function showResult(data, hasPassword) {
  progressSection.classList.add('hidden');
  resultSection.classList.remove('hidden');
  
  const link = `${window.location.origin}/download/${data.id}`;
  shareLink.value = link;
  downloadsLeft.textContent = data.maxDownloads;
  
  const expiryDate = new Date(data.expiresAt);
  expiresAt.textContent = expiryDate.toLocaleString();
  
  // Show/hide password reminder based on encryption
  const passwordReminder = document.querySelector('.password-reminder');
  if (hasPassword) {
    passwordReminder.style.display = 'flex';
  } else {
    passwordReminder.style.display = 'none';
  }
  
  // Animate success
  setTimeout(() => {
    document.querySelector('.success-animation').classList.add('show');
  }, 100);
}

copyBtn.addEventListener('click', () => {
  shareLink.select();
  navigator.clipboard.writeText(shareLink.value);
  
  const originalHTML = copyBtn.innerHTML;
  copyBtn.innerHTML = '<span style="color: #10b981;">✓ Copied!</span>';
  copyBtn.style.background = '#d1fae5';
  
  setTimeout(() => {
    copyBtn.innerHTML = originalHTML;
    copyBtn.style.background = '';
  }, 2000);
});

newUploadBtn.addEventListener('click', () => {
  resetUpload();
});

function resetUpload() {
  selectedFiles = [];
  fileInput.value = '';
  passwordInput.value = '';
  uploadSection.classList.remove('hidden');
  resultSection.classList.add('hidden');
  progressSection.classList.add('hidden');
  progressFill.style.width = '0%';
  document.querySelector('.success-animation').classList.remove('show');
  updateUploadButton();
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
