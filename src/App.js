import React, { useState } from 'react';
import './App.css';
import FileUpload from './components/FileUpload';
import WorkingPDFViewer from './components/WorkingPDFViewer';

function App() {
  const [pdfFile, setPdfFile] = useState(null);

  const handleFileUpload = (file) => {
    setPdfFile(file);
  };

  const handleNewUpload = () => {
    setPdfFile(null);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>PDF.js React Viewer</h1>
        <p>
          {pdfFile 
            ? `Viewing: ${pdfFile.name}` 
            : 'Upload a PDF file and search through its content'
          }
        </p>
        {pdfFile && (
          <button 
            onClick={handleNewUpload}
            className="upload-new-btn"
          >
            Upload New File
          </button>
        )}
      </header>
      
      <main className="App-main">
        {!pdfFile ? (
          <FileUpload onFileUpload={handleFileUpload} />
        ) : (
          <WorkingPDFViewer pdfFile={pdfFile} />
        )}
      </main>
    </div>
  );
}

export default App;
