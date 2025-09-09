import React, { useState, useEffect, useRef, useCallback } from "react";
import * as pdfjsLib from 'pdfjs-dist';
import SearchBar from './SearchBar';
import './PDFViewer.css';

// Set up PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `${window.location.origin}/pdf.worker.js`;

const SimplePDFViewer = ({ pdfFile }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [scale, setScale] = useState(1.5);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [currentMatch, setCurrentMatch] = useState(0);
  const [isSearching, setIsSearching] = useState(false);

  // Load PDF
  useEffect(() => {
    if (pdfFile) {
      const fileReader = new FileReader();
      fileReader.onload = async (e) => {
        try {
          const typedArray = new Uint8Array(e.target.result);
          const pdf = await pdfjsLib.getDocument(typedArray).promise;
          setPdfDoc(pdf);
          setTotalPages(pdf.numPages);
          setCurrentPage(1);
          console.log('PDF loaded successfully. Pages:', pdf.numPages);
        } catch (error) {
          console.error('Error loading PDF:', error);
          alert('Error loading PDF file. Please try again.');
        }
      };
      fileReader.readAsArrayBuffer(pdfFile);
    }
  }, [pdfFile]);

  // Render page
  const renderPage = useCallback(async (pageNum) => {
    if (!pdfDoc || !canvasRef.current) return;

    try {
      const page = await pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale });
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      // Render PDF page
      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      };
      await page.render(renderContext).promise;
      console.log(`Page ${pageNum} rendered successfully`);
    } catch (error) {
      console.error('Error rendering page:', error);
    }
  }, [pdfDoc, scale]);

  // Re-render when page changes
  useEffect(() => {
    if (pdfDoc) {
      renderPage(currentPage);
    }
  }, [currentPage, pdfDoc, scale]);

  // Navigation functions
  const goToPreviousPage = () => {
    if (currentPage > 1) {
      console.log('Going to previous page:', currentPage - 1);
      setCurrentPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      console.log('Going to next page:', currentPage + 1);
      setCurrentPage(currentPage + 1);
    }
  };

  const zoomIn = () => {
    const newScale = Math.min(3, scale + 0.25);
    console.log('Zooming in to:', newScale);
    setScale(newScale);
  };

  const zoomOut = () => {
    const newScale = Math.max(0.5, scale - 0.25);
    console.log('Zooming out to:', newScale);
    setScale(newScale);
  };

  // Simple search implementation
  const performSearch = async (term) => {
    if (!pdfDoc || !term.trim()) {
      setSearchResults([]);
      setCurrentMatch(0);
      return;
    }

    setIsSearching(true);
    console.log('Searching for:', term);
    
    try {
      const results = [];
      for (let i = 1; i <= totalPages; i++) {
        const page = await pdfDoc.getPage(i);
        const textContent = await page.getTextContent();
        const text = textContent.items.map(item => item.str).join(' ');
        
        const regex = new RegExp(term, 'gi');
        let match;
        while ((match = regex.exec(text)) !== null) {
          results.push({
            page: i,
            text: term,
            index: match.index
          });
        }
      }
      
      setSearchResults(results);
      setCurrentMatch(results.length > 0 ? 0 : -1);
      console.log(`Found ${results.length} matches`);
      
      if (results.length > 0) {
        setCurrentPage(results[0].page);
      }
    } catch (error) {
      console.error('Search error:', error);
    }
    
    setIsSearching(false);
  };

  const goToPreviousMatch = () => {
    if (searchResults.length === 0) return;
    const newMatch = currentMatch > 0 ? currentMatch - 1 : searchResults.length - 1;
    setCurrentMatch(newMatch);
    setCurrentPage(searchResults[newMatch].page);
    console.log('Going to previous match:', newMatch + 1, 'of', searchResults.length);
  };

  const goToNextMatch = () => {
    if (searchResults.length === 0) return;
    const newMatch = currentMatch < searchResults.length - 1 ? currentMatch + 1 : 0;
    setCurrentMatch(newMatch);
    setCurrentPage(searchResults[newMatch].page);
    console.log('Going to next match:', newMatch + 1, 'of', searchResults.length);
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
    performSearch(term);
  };

  return (
    <div className="pdf-viewer-container">
      <SearchBar
        searchTerm={searchTerm}
        onSearch={handleSearch}
        searchResults={searchResults}
        currentMatch={currentMatch}
        onPreviousMatch={goToPreviousMatch}
        onNextMatch={goToNextMatch}
        isSearching={isSearching}
      />
      
      <div className="pdf-controls">
        <div className="page-controls">
          <button 
            onClick={goToPreviousPage} 
            disabled={currentPage <= 1}
            className="control-button"
          >
            Previous Page
          </button>
          <span className="page-info">
            Page {currentPage} of {totalPages}
          </span>
          <button 
            onClick={goToNextPage} 
            disabled={currentPage >= totalPages}
            className="control-button"
          >
            Next Page
          </button>
        </div>
        
        <div className="zoom-controls">
          <button 
            onClick={zoomOut}
            className="control-button"
          >
            Zoom Out
          </button>
          <span className="zoom-info">{Math.round(scale * 100)}%</span>
          <button 
            onClick={zoomIn}
            className="control-button"
          >
            Zoom In
          </button>
        </div>
      </div>

      <div className="pdf-canvas-container">
        <div className="pdf-page-container" ref={containerRef}>
          <canvas ref={canvasRef} className="pdf-canvas" />
        </div>
      </div>
    </div>
  );
};

export default SimplePDFViewer;
