const uploadArea = document.getElementById('upload-area');
const fileInput = document.getElementById('file-input');
const uploadBtn = document.getElementById('upload-btn');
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

function updateUploadButton() {
  if (selectedFiles.length > 0) {
    uploadBtn.disabled = false;
    uploadArea.querySelector('p').textContent = `${selectedFiles.length} file(s) selected`;
  } else {
    uploadBtn.disabled = true;
    uploadArea.querySelector('p').textContent = 'Drag & drop files here or click to browse';
  }
}

uploadBtn.addEventListener('click', async () => {
  if (selectedFiles.length === 0) return;

  const formData = new FormData();
  selectedFiles.forEach(file => formData.append('files', file));
  formData.append('maxDownloads', maxDownloads.value);
  formData.append('expiryTime', expiryTime.value);

  uploadSection.classList.add('hidden');
  progressSection.classList.remove('hidden');

  try {
    const xhr = new XMLHttpRequest();
    
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) {
        const percent = (e.loaded / e.total) * 100;
        progressFill.style.width = percent + '%';
        progressText.textContent = `Uploading... ${Math.round(percent)}%`;
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status === 200) {
        const response = JSON.parse(xhr.responseText);
        showResult(response);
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
    alert('Upload failed. Please try again.');
    resetUpload();
  }
});

function showResult(data) {
  progressSection.classList.add('hidden');
  resultSection.classList.remove('hidden');
  
  const link = `${window.location.origin}/download/${data.id}`;
  shareLink.value = link;
  downloadsLeft.textContent = data.maxDownloads;
  
  const expiryDate = new Date(data.expiresAt);
  expiresAt.textContent = expiryDate.toLocaleString();
}

copyBtn.addEventListener('click', () => {
  shareLink.select();
  navigator.clipboard.writeText(shareLink.value);
  copyBtn.textContent = 'Copied!';
  setTimeout(() => {
    copyBtn.textContent = 'Copy';
  }, 2000);
});

newUploadBtn.addEventListener('click', () => {
  resetUpload();
});

function resetUpload() {
  selectedFiles = [];
  fileInput.value = '';
  uploadSection.classList.remove('hidden');
  resultSection.classList.add('hidden');
  progressSection.classList.add('hidden');
  progressFill.style.width = '0%';
  updateUploadButton();
}
