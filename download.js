const fileId = window.location.pathname.split('/').pop();
const downloadSection = document.getElementById('download-section');
const fileInfoDisplay = document.getElementById('file-info-display');

async function loadFileInfo() {
  try {
    const response = await fetch(`/api/file/${fileId}`);
    const data = await response.json();

    if (!response.ok) {
      showError(data.error || 'File not found or expired');
      return;
    }

    showDownloadUI(data);
  } catch (error) {
    showError('Failed to load file information');
  }
}

function showDownloadUI(data) {
  const expiryDate = new Date(data.expiresAt);
  
  fileInfoDisplay.innerHTML = `
    <div class="file-info">
      <h2>📁 ${data.files.length} File(s) Ready</h2>
      <div style="margin: 20px 0;">
        ${data.files.map(f => `<p>📄 ${f.originalName} (${formatBytes(f.size)})</p>`).join('')}
      </div>
      <p><strong>Downloads remaining:</strong> ${data.downloadsLeft}</p>
      <p><strong>Expires:</strong> ${expiryDate.toLocaleString()}</p>
    </div>
    <button id="download-btn" class="btn-primary">Download ${data.files.length > 1 ? 'All Files' : 'File'}</button>
  `;

  document.getElementById('download-btn').addEventListener('click', () => downloadFiles());
}

async function downloadFiles() {
  try {
    const response = await fetch(`/api/download/${fileId}`);
    
    if (!response.ok) {
      const data = await response.json();
      showError(data.error || 'Download failed');
      return;
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    
    const contentDisposition = response.headers.get('Content-Disposition');
    const filename = contentDisposition 
      ? contentDisposition.split('filename=')[1].replace(/"/g, '')
      : 'download.zip';
    
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);

    // Reload to show updated download count
    setTimeout(() => loadFileInfo(), 1000);
  } catch (error) {
    showError('Download failed. Please try again.');
  }
}

function showError(message) {
  fileInfoDisplay.innerHTML = `
    <div style="text-align: center; padding: 40px;">
      <h2 style="color: #e74c3c; margin-bottom: 16px;">❌ ${message}</h2>
      <a href="/" class="btn-primary" style="display: inline-block; text-decoration: none;">Upload New File</a>
    </div>
  `;
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

loadFileInfo();
