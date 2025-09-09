import React, { useState, useEffect, useRef, useCallback } from "react";
import * as pdfjsLib from 'pdfjs-dist';
import './PDFViewer.css';

// Set up PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `${window.location.origin}/pdf.worker.js`;

const WorkingPDFViewer = ({ pdfFile }) => {
  const canvasRef = useRef(null);
  const textLayerRef = useRef(null);
  const containerRef = useRef(null);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [scale, setScale] = useState(1.5);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [currentMatch, setCurrentMatch] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [textContentCache, setTextContentCache] = useState({});

  // Load PDF
  useEffect(() => {
    if (pdfFile) {
      console.log('Loading PDF file:', pdfFile.name);
      const fileReader = new FileReader();
      fileReader.onload = async (e) => {
        try {
          const typedArray = new Uint8Array(e.target.result);
          const pdf = await pdfjsLib.getDocument(typedArray).promise;
          setPdfDoc(pdf);
          setTotalPages(pdf.numPages);
          setCurrentPage(1);
          setTextContentCache({});
          console.log('PDF loaded successfully. Pages:', pdf.numPages);
        } catch (error) {
          console.error('Error loading PDF:', error);
          alert('Error loading PDF file. Please try again.');
        }
      };
      fileReader.readAsArrayBuffer(pdfFile);
    }
  }, [pdfFile]);

  // Highlight search results using native text positions
  const highlightSearchResults = useCallback((pageNum) => {
    const textLayerDiv = textLayerRef.current;
    if (!textLayerDiv) return;
    
    // Get all text items created manually
    const textItems = textLayerDiv.querySelectorAll('.textLayer-item');
    
    // Clear existing highlights
    textItems.forEach(item => {
      item.style.backgroundColor = 'transparent';
      item.style.border = 'none';
    });

    // Apply highlights for current page
    const pageResults = searchResults.filter(result => result.page === pageNum);
    pageResults.forEach((result) => {
      const globalIndex = searchResults.findIndex(r => r === result);
      const isCurrentMatch = globalIndex === currentMatch;
      
      result.itemIndices.forEach(itemIndex => {
        if (itemIndex < textItems.length) {
          const textItem = textItems[itemIndex];
          textItem.style.backgroundColor = isCurrentMatch ? 'rgba(0, 255, 0, 0.3)' : 'rgba(228, 208, 77, 0.4)';
          textItem.style.borderRadius = '2px';
          textItem.style.padding = '1px 2px';
          if (isCurrentMatch) {
            // textItem.style.border = '1px solid #00aa00';
            textItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      });
    });
  }, [searchResults, currentMatch]);

  // Render page with text layer for search highlighting
  const renderPage = useCallback(async (pageNum) => {
    if (!pdfDoc || !canvasRef.current || !textLayerRef.current) return;

    try {
      console.log('Rendering page:', pageNum);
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

      // Clear and setup text layer
      const textLayerDiv = textLayerRef.current;
      textLayerDiv.innerHTML = '';
      textLayerDiv.style.position = 'absolute';
      textLayerDiv.style.left = '0px';
      textLayerDiv.style.top = '0px';
      textLayerDiv.style.height = viewport.height + 'px';
      textLayerDiv.style.width = viewport.width + 'px';
      textLayerDiv.style.transformOrigin = '0 0';
      textLayerDiv.style.overflow = 'hidden';

      // Get or cache text content for this page with proper viewport
      let textContent = textContentCache[`${pageNum}_${scale}`];
      if (!textContent) {
        textContent = await page.getTextContent();
        setTextContentCache(prev => ({ ...prev, [`${pageNum}_${scale}`]: textContent }));
      }

      // Use manual text layer creation with proper scaling
      textContent.items.forEach((textItem, index) => {
        const textDiv = document.createElement('div');
        textDiv.textContent = textItem.str;
        
        // Use viewport transform to get properly scaled coordinates
        const transform = pdfjsLib.Util.transform(viewport.transform, textItem.transform);
        
        const x = transform[4];
        const y = transform[5];
        const scaleY = Math.sqrt(transform[2] * transform[2] + transform[3] * transform[3]);
        
        textDiv.style.position = 'absolute';
        textDiv.style.left = x + 'px';
        textDiv.style.top = (y - scaleY * 0.7) + 'px';
        textDiv.style.fontSize = scaleY + 'px';
        textDiv.style.color = 'transparent';
        textDiv.style.pointerEvents = 'none';
        textDiv.style.fontFamily = textItem.fontName || 'sans-serif';
        textDiv.style.lineHeight = '1';
        textDiv.style.whiteSpace = 'nowrap';
        textDiv.style.transformOrigin = '0 0';
        textDiv.style.height = scaleY + 'px';
        textDiv.dataset.textIndex = index;
        textDiv.classList.add('textLayer-item');
        textLayerDiv.appendChild(textDiv);
      });

      // Apply search highlights if there's an active search
      if (searchTerm && searchResults.length > 0) {
        highlightSearchResults(pageNum);
      }

      console.log(`Page ${pageNum} rendered successfully`);
    } catch (error) {
      console.error('Error rendering page:', error);
    }
  }, [pdfDoc, scale, searchTerm, searchResults, textContentCache, highlightSearchResults]);

  // Native PDF.js search functionality
  const performSearch = useCallback(async (term) => {
    if (!term || !pdfDoc) {
      setSearchResults([]);
      setCurrentMatch(0);
      setIsSearching(false);
      return;
    }

    const trimmedTerm = term.trim();
    if (!trimmedTerm) {
      setSearchResults([]);
      setCurrentMatch(0);
      setIsSearching(false);
      return;
    }

    console.log('Performing native PDF.js search for:', trimmedTerm);
    setIsSearching(true);
    const results = [];

    try {
      // Search through all pages using PDF.js native text content
      for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        const page = await pdfDoc.getPage(pageNum);
        
        // Get or use cached text content
        let textContent = textContentCache[pageNum];
        if (!textContent) {
          textContent = await page.getTextContent();
          setTextContentCache(prev => ({ ...prev, [pageNum]: textContent }));
        }

        // Combine text items into a searchable string with position mapping
        let fullText = '';
        const charToItemMap = [];
        
        textContent.items.forEach((item, itemIndex) => {
          const text = item.str || '';
          
          for (let i = 0; i < text.length; i++) {
            charToItemMap.push({
              itemIndex,
              charInItem: i,
              item: item
            });
          }
          
          fullText += text;
          
          // Add space between items if they're not adjacent
          if (itemIndex < textContent.items.length - 1) {
            const currentItem = item;
            const nextItem = textContent.items[itemIndex + 1];
            
            // Check if items are on the same line and close to each other
            const yDiff = Math.abs(currentItem.transform[5] - nextItem.transform[5]);
            const xDiff = nextItem.transform[4] - (currentItem.transform[4] + (currentItem.width || 0));
            
            if (yDiff < 5 && xDiff > 1) { // Same line, add space
              fullText += ' ';
              charToItemMap.push({ isSpace: true, itemIndex });
            } else if (yDiff >= 5) { // Different line, add space
              fullText += ' ';
              charToItemMap.push({ isSpace: true, itemIndex });
            }
          }
        });

        // Perform case-insensitive search
        const lowerFullText = fullText.toLowerCase();
        const lowerTerm = trimmedTerm.toLowerCase();
        
        let searchIndex = 0;
        while ((searchIndex = lowerFullText.indexOf(lowerTerm, searchIndex)) !== -1) {
          const matchStart = searchIndex;
          const matchEnd = searchIndex + lowerTerm.length - 1;
          
          // Find which text items this match spans
          const involvedItems = new Set();
          for (let i = matchStart; i <= matchEnd && i < charToItemMap.length; i++) {
            const mapping = charToItemMap[i];
            if (mapping && !mapping.isSpace) {
              involvedItems.add(mapping.itemIndex);
            }
          }
          
          if (involvedItems.size > 0) {
            results.push({
              page: pageNum,
              text: fullText.substring(matchStart, matchStart + lowerTerm.length),
              itemIndices: Array.from(involvedItems),
              matchStart,
              matchEnd,
              isMultiItem: involvedItems.size > 1
            });
          }
          
          searchIndex += 1;
        }
      }

      console.log(`Found ${results.length} matches for "${trimmedTerm}"`);
      setSearchResults(results);
      setCurrentMatch(results.length > 0 ? 0 : -1);

      // Navigate to first match
      if (results.length > 0) {
        setCurrentPage(results[0].page);
      }
    } catch (error) {
      console.error('Error during search:', error);
    }

    setIsSearching(false);
  }, [pdfDoc, totalPages, textContentCache]);

  // Re-render when page changes
  useEffect(() => {
    if (pdfDoc) {
      renderPage(currentPage);
    }
  }, [currentPage, renderPage, pdfDoc]);

  // Re-render when scale changes
  useEffect(() => {
    if (pdfDoc) {
      renderPage(currentPage);
    }
  }, [scale, pdfDoc, currentPage, renderPage]);

  // Re-highlight when current match changes
  useEffect(() => {
    if (searchResults.length > 0) {
      highlightSearchResults(currentPage);
    }
  }, [currentMatch, searchResults, currentPage, highlightSearchResults]);

  // Navigation functions
  const goToPreviousMatch = () => {
    if (searchResults.length === 0) return;
    const newMatch = currentMatch > 0 ? currentMatch - 1 : searchResults.length - 1;
    setCurrentMatch(newMatch);
    setCurrentPage(searchResults[newMatch].page);
  };

  const goToNextMatch = () => {
    if (searchResults.length === 0) return;
    const newMatch = currentMatch < searchResults.length - 1 ? currentMatch + 1 : 0;
    setCurrentMatch(newMatch);
    setCurrentPage(searchResults[newMatch].page);
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const zoomIn = () => {
    const newScale = Math.min(3.0, scale + 0.25);
    console.log('Zooming in to:', newScale);
    setScale(newScale);
  };

  const zoomOut = () => {
    const newScale = Math.max(0.5, scale - 0.25);
    console.log('Zooming out to:', newScale);
    setScale(newScale);
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
    performSearch(term);
  };

  if (!pdfFile) {
    return (
      <div className="pdf-viewer-container">
        <div className="loading-message">
          <h3>No PDF Selected</h3>
          <p>Please upload a PDF file to view it here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pdf-viewer-container">
      {/* Search Bar */}
      <div className="search-bar">
        <div className="search-input-container">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch(searchTerm)}
            placeholder="Search in PDF..."
            className="search-input"
          />
          <button
            onClick={() => handleSearch(searchTerm)}
            className="search-button"
            disabled={isSearching}
          >
            {isSearching ? '🔄' : '🔍'}
          </button>
          {searchTerm && (
            <button
              onClick={() => handleSearch('')}
              className="clear-button"
              title="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        <div className="search-controls">
          <div className="match-counter">
            {isSearching ? 'Searching...' : 
             searchResults.length === 0 && searchTerm.trim() ? `No matches for "${searchTerm.trim()}"` :
             searchResults.length === 0 ? '' : 
             `${currentMatch + 1}/${searchResults.length} matches`}
          </div>
          
          {searchResults.length > 0 && (
            <div className="navigation-buttons">
              <button
                onClick={goToPreviousMatch}
                className="nav-button"
                title="Previous match"
              >
                ↑
              </button>
              <button
                onClick={goToNextMatch}
                className="nav-button"
                title="Next match"
              >
                ↓
              </button>
            </div>
          )}
        </div>
      </div>

      {/* PDF Controls */}
      <div className="pdf-controls">
        <div className="page-controls">
          <button 
            onClick={goToPreviousPage} 
            disabled={currentPage <= 1}
            className="control-button"
          >
            ← Previous
          </button>
          <span className="page-info">
            Page {currentPage} of {totalPages}
          </span>
          <button 
            onClick={goToNextPage} 
            disabled={currentPage >= totalPages}
            className="control-button"
          >
            Next →
          </button>
        </div>
        
        <div className="zoom-controls">
          <button onClick={zoomOut} className="control-button">Zoom Out</button>
          <span className="zoom-level">{Math.round(scale * 100)}%</span>
          <button onClick={zoomIn} className="control-button">Zoom In</button>
        </div>
      </div>

      {/* PDF Viewer */}
      <div className="pdf-canvas-container" ref={containerRef}>
        <div className="pdf-page-container">
          <canvas ref={canvasRef} className="pdf-canvas" />
          <div ref={textLayerRef} className="text-layer" />
        </div>
      </div>
    </div>
  );
};

export default WorkingPDFViewer;
