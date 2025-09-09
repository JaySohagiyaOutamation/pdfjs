# PDF.js React Viewer

A modern React-based PDF viewer with advanced search functionality powered by PDF.js. This application provides an intuitive interface for uploading, viewing, and searching through PDF documents.

## Features

### 🔧 Core Functionality
- **File Upload**: Drag & drop or click to upload PDF files
- **PDF Rendering**: High-quality PDF rendering using PDF.js
- **Responsive Design**: Works seamlessly across desktop and mobile devices

### 🔍 Advanced Search
- **Real-time Search**: Search for text within the PDF document
- **Highlight Matches**: All search results are visually highlighted
- **Match Navigation**: Navigate between search results with Previous/Next buttons
- **Match Counter**: Shows current match position and total matches (e.g., "3/10 matches")
- **Auto-scroll**: Automatically scrolls to the currently selected match

### 📄 PDF Navigation
- **Page Controls**: Navigate through PDF pages with Previous/Next buttons
- **Page Counter**: Displays current page and total pages
- **Zoom Controls**: Zoom in/out functionality with percentage display
- **Keyboard Support**: Enter key to search, intuitive navigation

### 🎨 Modern UI/UX
- **Beautiful Design**: Clean, modern interface with gradient backgrounds
- **Smooth Animations**: Hover effects and smooth transitions
- **Mobile Responsive**: Optimized for mobile devices
- **Loading States**: Visual feedback during search operations

## Technology Stack

- **React 18**: Modern React with hooks and functional components
- **PDF.js**: Mozilla's PDF rendering library
- **CSS3**: Modern styling with flexbox, gradients, and animations
- **HTML5**: Semantic markup and accessibility features

## Installation

1. **Clone or download the project**
   ```bash
   cd pdfjs-viewer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

### Basic Usage
1. **Upload a PDF**: Click on the upload area or drag & drop a PDF file
2. **View the PDF**: The document will render automatically below the upload area
3. **Navigate Pages**: Use the Previous/Next page buttons or zoom controls

### Search Functionality
1. **Enter Search Term**: Type your search query in the search bar
2. **Execute Search**: Press Enter or click the search button
3. **View Results**: All matches will be highlighted in the PDF
4. **Navigate Matches**: Use Previous/Next match buttons to jump between results
5. **Track Progress**: Monitor your position with the match counter

### Keyboard Shortcuts
- **Enter**: Execute search
- **Navigation**: Use the provided buttons for optimal experience

## Project Structure

```
src/
├── components/
│   ├── FileUpload.js       # File upload component with drag & drop
│   ├── FileUpload.css      # Styling for file upload
│   ├── PDFViewer.js        # Main PDF viewer with search functionality
│   ├── PDFViewer.css       # Styling for PDF viewer
│   ├── SearchBar.js        # Search interface component
│   └── SearchBar.css       # Styling for search bar
├── App.js                  # Main application component
├── App.css                 # Global application styling
├── index.js               # React DOM entry point
└── index.css              # Global CSS reset and base styles
```

## Features in Detail

### File Upload Component
- Supports drag & drop functionality
- File type validation (PDF only)
- Visual feedback on hover and interaction
- Error handling for invalid files

### PDF Viewer Component
- Canvas-based rendering using PDF.js
- Text extraction for search functionality
- Dynamic highlighting of search results
- Page navigation and zoom controls
- Responsive canvas sizing

### Search Bar Component
- Real-time search input
- Match counter with current position
- Navigation controls for search results
- Clear search functionality
- Loading states during search

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Performance Considerations

- Efficient text extraction and caching
- Optimized canvas rendering
- Responsive image scaling
- Memory management for large PDFs

## Future Enhancements

Potential features for future versions:
- Bookmark support
- Annotation tools
- Multiple file support
- Print functionality
- Download capabilities
- Search history
- Advanced search options (case sensitivity, whole words)

## Contributing

Feel free to contribute to this project by:
1. Reporting bugs
2. Suggesting new features
3. Submitting pull requests
4. Improving documentation

## License

This project is open source and available under the MIT License.

## Support

For questions, issues, or feature requests, please create an issue in the project repository.
