import React, { useState, useRef, useEffect } from 'react';
import './SearchBar.css';

const SearchBar = ({
  searchTerm,
  onSearch,
  searchResults,
  currentMatch,
  onPreviousMatch,
  onNextMatch,
  isSearching
}) => {
  const [inputValue, setInputValue] = useState(searchTerm);
  const inputRef = useRef(null);

  useEffect(() => {
    setInputValue(searchTerm);
  }, [searchTerm]);

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
  };

  const handleSearch = () => {
    console.log('SearchBar: Performing search for:', inputValue);
    onSearch(inputValue);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      console.log('SearchBar: Enter key pressed, searching for:', inputValue);
      handleSearch();
    }
  };

  const handleClear = () => {
    console.log('SearchBar: Clearing search');
    setInputValue('');
    onSearch('');
    inputRef.current?.focus();
  };

  const handlePreviousMatch = () => {
    console.log('SearchBar: Previous match clicked');
    onPreviousMatch();
  };

  const handleNextMatch = () => {
    console.log('SearchBar: Next match clicked');
    onNextMatch();
  };

  const getMatchText = () => {
    if (isSearching) return 'Searching...';
    if (searchResults.length === 0 && inputValue.trim()) {
      return `No matches for "${inputValue.trim()}"`;
    }
    if (searchResults.length === 0) return '';
    
    const multiLineCount = searchResults.filter(result => result.isMultiLine).length;
    const baseText = `${currentMatch + 1}/${searchResults.length} matches`;
    
    if (multiLineCount > 0) {
      return `${baseText} (${multiLineCount} multi-line)`;
    }
    
    return baseText;
  };

  return (
    <div className="search-bar-container">
      <div className="search-input-group">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
          placeholder="Search in PDF..."
          className="search-input"
        />
        <button
          onClick={handleSearch}
          className="search-button"
          disabled={isSearching}
        >
          {isSearching ? '🔄' : '🔍'}
        </button>
        {inputValue && (
          <button
            onClick={handleClear}
            className="clear-button"
            title="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      <div className="search-controls">
        <div className="match-counter">
          {getMatchText()}
        </div>
        
        {searchResults.length > 0 && (
          <div className="navigation-buttons">
            <button
              onClick={handlePreviousMatch}
              className="nav-button"
              title="Previous match"
              disabled={searchResults.length === 0}
            >
              ↑ Previous
            </button>
            <button
              onClick={handleNextMatch}
              className="nav-button"
              title="Next match"
              disabled={searchResults.length === 0}
            >
              ↓ Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
