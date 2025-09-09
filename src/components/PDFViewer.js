import React, { useState, useEffect, useRef } from "react";
import SearchBar from './SearchBar';
import './PDFViewer.css';

function PDFViewer({ pdfFile }) {
  const containerRef = useRef(null);
  const [pdfUrl, setPdfUrl] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [currentMatch, setCurrentMatch] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1.5);
  const [eventBus, setEventBus] = useState(null);
  const [pdfViewer, setPdfViewer] = useState(null);

  // Convert file to URL when pdfFile changes
  useEffect(() => {
    if (pdfFile) {
      const url = URL.createObjectURL(pdfFile);
      setPdfUrl(url);
      
      return () => {
        URL.revokeObjectURL(url);
      };
    }
  }, [pdfFile]);

  // Initialize PDF.js viewer when URL is available
  useEffect(() => {
    if (!pdfUrl || !containerRef.current) return;

    const initViewer = async () => {
      try {
        const pdfjsLib = await import("pdfjs-dist/build/pdf");
        const pdfjsViewer = await import("pdfjs-dist/web/pdf_viewer");

        // Use the local worker file from public folder
        pdfjsLib.GlobalWorkerOptions.workerSrc = `${window.location.origin}/pdf.worker.js`;

        // Clear and prepare container
        const container = containerRef.current;
        container.innerHTML = '';
        
        // Ensure container has proper styling for PDF.js
        container.style.position = 'absolute';
        container.style.top = '0';
        container.style.left = '0';
        container.style.right = '0';
        container.style.bottom = '0';
        container.style.overflow = 'auto';

        const eventBus = new pdfjsViewer.EventBus();
        const pdfLinkService = new pdfjsViewer.PDFLinkService({ eventBus });
        const pdfFindController = new pdfjsViewer.PDFFindController({
          eventBus,
          linkService: pdfLinkService,
        });

        const pdfViewer = new pdfjsViewer.PDFViewer({
          container: container,
          eventBus,
          linkService: pdfLinkService,
          findController: pdfFindController,
        });

        pdfLinkService.setViewer(pdfViewer);

        // Load PDF document
        const loadingTask = pdfjsLib.getDocument(pdfUrl);
        const pdf = await loadingTask.promise;
        
        console.log('PDF loaded successfully. Pages:', pdf.numPages);
        
        pdfViewer.setDocument(pdf);
        pdfLinkService.setDocument(pdf);

        setTotalPages(pdf.numPages);
        setPdfViewer(pdfViewer);
        setEventBus(eventBus);

        // Set initial scale
        pdfViewer.currentScale = scale;

        // Listen for find results
        eventBus.on('updatefindmatchescount', (event) => {
          console.log('Find matches count updated:', event);
          const { matchesCount } = event;
          if (matchesCount && typeof matchesCount.total !== 'undefined') {
            setSearchResults(Array.from({ length: matchesCount.total }, (_, i) => ({ index: i })));
            setCurrentMatch(Math.max(0, (matchesCount.current || 1) - 1));
            console.log(`Found ${matchesCount.total} matches, current: ${matchesCount.current}`);
          } else {
            setSearchResults([]);
            setCurrentMatch(0);
          }
        });

        // Listen for page changes
        eventBus.on('pagechanging', (event) => {
          console.log('Page changing to:', event.pageNumber);
          setCurrentPage(event.pageNumber);
        });

        // Listen for pages loaded
        eventBus.on('pagesloaded', (event) => {
          console.log('Pages loaded event:', event);
          setCurrentPage(1);
        });

        console.log('PDF viewer initialized successfully');

      } catch (error) {
        console.error('Error loading PDF viewer:', error);
        alert('Error loading PDF viewer. Please try again.');
      }
    };

    // Add a small delay to ensure the container is properly rendered
    const timer = setTimeout(initViewer, 100);
    return () => clearTimeout(timer);
  }, [pdfUrl, scale]);

  // Perform search using PDF.js native search
  const performSearch = (term) => {
    if (!eventBus) {
      console.log('EventBus not ready');
      return;
    }

    setSearchTerm(term);
    setIsSearching(true);

    if (!term.trim()) {
      // Clear search
      eventBus.dispatch('find', {
        type: 'find',
        query: '',
        caseSensitive: false,
        highlightAll: false,
        findPrevious: false,
      });
      setSearchResults([]);
      setCurrentMatch(0);
      setIsSearching(false);
      return;
    }

    // Perform search with PDF.js native functionality
    eventBus.dispatch('find', {
      type: 'find',
      query: term,
      caseSensitive: false,
      highlightAll: true,
      findPrevious: false,
    });

    setIsSearching(false);
  };

  // Navigation functions
  const goToPreviousMatch = () => {
    if (!eventBus || !searchTerm || searchResults.length === 0) {
      console.log('Cannot navigate: missing requirements', { eventBus: !!eventBus, searchTerm, resultsLength: searchResults.length });
      return;
    }
    
    eventBus.dispatch('find', {
      type: 'findagain',
      query: searchTerm,
      caseSensitive: false,
      highlightAll: true,
      findPrevious: true,
    });
  };

  const goToNextMatch = () => {
    if (!eventBus || !searchTerm || searchResults.length === 0) {
      console.log('Cannot navigate: missing requirements', { eventBus: !!eventBus, searchTerm, resultsLength: searchResults.length });
      return;
    }
    
    eventBus.dispatch('find', {
      type: 'findagain',
      query: searchTerm,
      caseSensitive: false,
      highlightAll: true,
      findPrevious: false,
    });
  };

  const goToPreviousPage = () => {
    if (!pdfViewer || currentPage <= 1) {
      console.log('Cannot go to previous page', { pdfViewer: !!pdfViewer, currentPage });
      return;
    }
    console.log('Going to previous page:', currentPage - 1);
    pdfViewer.currentPageNumber = currentPage - 1;
  };

  const goToNextPage = () => {
    if (!pdfViewer || currentPage >= totalPages) {
      console.log('Cannot go to next page', { pdfViewer: !!pdfViewer, currentPage, totalPages });
      return;
    }
    console.log('Going to next page:', currentPage + 1);
    pdfViewer.currentPageNumber = currentPage + 1;
  };

  const zoomIn = () => {
    if (!pdfViewer) {
      console.log('Cannot zoom in: pdfViewer not ready');
      return;
    }
    const newScale = Math.min(3, scale + 0.25);
    console.log('Zooming in to:', newScale);
    pdfViewer.currentScale = newScale;
    setScale(newScale);
  };

  const zoomOut = () => {
    if (!pdfViewer) {
      console.log('Cannot zoom out: pdfViewer not ready');
      return;
    }
    const newScale = Math.max(0.5, scale - 0.25);
    console.log('Zooming out to:', newScale);
    pdfViewer.currentScale = newScale;
    setScale(newScale);
  };

  return (
    <div className="pdf-viewer-container">
      <SearchBar
        searchTerm={searchTerm}
        onSearch={performSearch}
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
        <div 
          ref={containerRef}
          className="pdf-viewer-native"
        />
      </div>
    </div>
  );
}

export default PDFViewer;
