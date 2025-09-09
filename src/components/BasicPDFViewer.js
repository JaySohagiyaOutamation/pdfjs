import React, { useState, useEffect, useRef } from "react";
import './PDFViewer.css';

const BasicPDFViewer = ({ pdfFile }) => {
  const [pdfUrl, setPdfUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const iframeRef = useRef(null);

  // Convert file to URL when pdfFile changes
  useEffect(() => {
    if (pdfFile) {
      console.log('Creating PDF URL for file:', pdfFile.name);
      const url = URL.createObjectURL(pdfFile);
      setPdfUrl(url);
      setIsLoading(true);
      
      return () => {
        URL.revokeObjectURL(url);
      };
    }
  }, [pdfFile]);

  const handleIframeLoad = () => {
    console.log('PDF iframe loaded successfully');
    setIsLoading(false);
  };

  const handleIframeError = () => {
    console.log('PDF iframe failed to load');
    setIsLoading(false);
  };

  if (!pdfUrl) {
    return <div className="loading-message">No PDF file selected</div>;
  }

  return (
    <div className="pdf-viewer-container">
      <div className="pdf-header">
        <h3>PDF Viewer - {pdfFile.name}</h3>
        {isLoading && <p>Loading PDF...</p>}
      </div>
      
      <div className="pdf-iframe-container">
        <iframe
          ref={iframeRef}
          src={pdfUrl}
          width="100%"
          height="100%"
          title="PDF Viewer"
          onLoad={handleIframeLoad}
          onError={handleIframeError}
          style={{
            border: 'none',
            borderRadius: '8px',
            boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
          }}
        />
      </div>
    </div>
  );
};

export default BasicPDFViewer;
