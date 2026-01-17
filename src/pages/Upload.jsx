import { useState, useRef } from 'react';

function Upload() {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState(null);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFile = async (file) => {
    // Validate file type
    const validTypes = ['.csv', '.xlsx', '.xls'];
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    
    if (!validTypes.includes(ext)) {
      setResult({
        success: false,
        error: 'Invalid file type. Please upload CSV or Excel files only.'
      });
      return;
    }

    setIsUploading(true);
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/leads/upload', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      
      if (response.ok) {
        setResult({
          success: true,
          message: data.message,
          imported: data.imported,
          skipped: data.skipped
        });
      } else {
        setResult({
          success: false,
          error: data.error || 'Upload failed'
        });
      }
    } catch (error) {
      setResult({
        success: false,
        error: 'Failed to connect to server. Make sure the backend is running.'
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">Upload Leads</h1>
        <p className="page-subtitle">
          Import leads from Excel or CSV files to start your automation
        </p>
      </header>

      <div className="card">
        <div className="card-body">
          <div
            className={`upload-zone ${isDragging ? 'dragover' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept=".csv,.xlsx,.xls"
              style={{ display: 'none' }}
            />
            
            {isUploading ? (
              <>
                <div className="spinner" style={{ width: 48, height: 48, marginBottom: 20, marginLeft: 'auto', marginRight: 'auto' }}></div>
                <p className="upload-title">Uploading & Processing...</p>
                <p className="upload-subtitle">Please wait while we import your leads</p>
              </>
            ) : (
              <>
                <div className="upload-icon">📁</div>
                <p className="upload-title">Drop your file here</p>
                <p className="upload-subtitle">or click to browse files</p>
                <div className="upload-formats">
                  <span className="format-tag">CSV</span>
                  <span className="format-tag">XLSX</span>
                  <span className="format-tag">XLS</span>
                </div>
              </>
            )}
          </div>

          {result && (
            <div 
              className={`toast ${result.success ? 'toast-success' : 'toast-error'}`}
              style={{ position: 'relative', marginTop: 24, right: 'auto', bottom: 'auto', animation: 'none' }}
            >
              <span style={{ fontSize: 24 }}>
                {result.success ? '✅' : '❌'}
              </span>
              <div>
                <p style={{ fontWeight: 600, marginBottom: 4 }}>
                  {result.success ? 'Upload Successful!' : 'Upload Failed'}
                </p>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  {result.success 
                    ? `Imported ${result.imported} leads${result.skipped > 0 ? `, skipped ${result.skipped} duplicates` : ''}`
                    : result.error
                  }
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-header">
          <h3 className="card-title">📋 Expected File Format</h3>
        </div>
        <div className="card-body">
          <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
            Your file should contain columns for name, email, and phone. 
            The system automatically detects common column names:
          </p>
          <table className="data-table">
            <thead>
              <tr>
                <th>Column</th>
                <th>Accepted Names</th>
                <th>Required</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Name</strong></td>
                <td><code>name, Name, fullName, full_name, firstName + lastName</code></td>
                <td><span className="badge badge-replied">Yes</span></td>
              </tr>
              <tr>
                <td><strong>Email</strong></td>
                <td><code>email, Email, emailAddress, email_address</code></td>
                <td><span className="badge badge-pending">One of these</span></td>
              </tr>
              <tr>
                <td><strong>Phone</strong></td>
                <td><code>phone, Phone, phoneNumber, phone_number, mobile</code></td>
                <td><span className="badge badge-pending">One of these</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Upload;
