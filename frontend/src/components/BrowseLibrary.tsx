import { Search, Filter, Star, Plus, Check } from 'lucide-react';
import { useState, useEffect } from 'react';
import api from '../services/api';
import BookCard from './BookCard';
import BookDetail from './BookDetail';

// Define the Book interface
interface Book {
  id: number;
  title: string;
  author: string;
  cover: string;
  rating: number;
  pages: number;
  genre: string;
  status: 'read' | 'reading' | 'want-to-read';
} 
  interface BrowseLibraryProps {
  books: Book[];
  loading?: boolean;
  onAddToLibrary: (book: Book) => void;
}

const BrowseLibrary = ({ books, loading = false, onAddToLibrary }: BrowseLibraryProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  // Get unique genres from books
  const genres = ['all', ...new Set(books.map(book => book.genre))];
  
  // Filter books based on search term and selected genre
  const filteredBooks = books.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         book.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGenre = selectedGenre === 'all' || book.genre === selectedGenre;
    return matchesSearch && matchesGenre;
  });

  // Handle adding a book to library
const handleAddBook = (book: Book) => {
    onAddToLibrary(book);  // ✅ Panggil fungsi dari parent
  };

  // Handle opening book detail
  const handleOpenDetail = (book: Book) => {
    setSelectedBook(book);
  };

  // Handle closing book detail
  const handleCloseDetail = () => {
    setSelectedBook(null);
  };

  // Handle status change from detail page
  const handleStatusChange = (bookId: number, newStatus: string) => {
    setBooks(prevBooks =>
      prevBooks.map(b =>
        b.id === bookId
          ? { ...b, status: newStatus as 'read' | 'reading' | 'want-to-read' }
          : b
      )
    );
    
    // Update selected book juga
    if (selectedBook && selectedBook.id === bookId) {
      setSelectedBook({
        ...selectedBook,
        status: newStatus as 'read' | 'reading' | 'want-to-read'
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }


  return (
    <>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">Browse Library</h2>
          <button className="p-2 text-gray-600 hover:text-gray-800 transition-colors">
            <Filter size={20} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-3 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search books or authors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-gray-100 rounded-xl border-none focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Genre Filter */}
        <div className="flex space-x-2 overflow-x-auto pb-2">
          {genres.map((genre) => (
            <button
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                selectedGenre === genre
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {genre === 'all' ? 'All Genres' : genre}
            </button>
          ))}
        </div>

        {/* Results Count */}
        <p className="text-sm text-gray-600">
          {filteredBooks.length} book{filteredBooks.length !== 1 ? 's' : ''} found
        </p>

        {/* Books Grid */}
        <div className="space-y-3">
          {filteredBooks.map((book) => (
            <div key={book.id} className="relative">
              {/* Wrapper dengan onClick untuk buka detail */}
              <div 
                onClick={() => handleOpenDetail(book)} 
                className="cursor-pointer"
              >
                <BookCard book={book} variant="discover" />
              </div>
              
             {book.status !== 'read' && book.status !== 'reading' && book.status !== 'want-to-read' ? (
                <button 
                  className="absolute top-4 right-4 bg-slate-900 text-white p-2 rounded-full hover:bg-slate-800 transition-colors shadow-lg"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddBook(book);
                  }}
                >
                  <Plus size={16} />
                </button>
              ) : (
              <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                <Check size={14} />
                In Library
              </div>
              )}
              
            </div>
          ))}
        </div>

        {filteredBooks.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No books found matching your criteria</p>
          </div>
        )}
      </div>

      {/* Book Detail Modal */}
      {selectedBook && (
        <BookDetail
          book={selectedBook}
          onClose={handleCloseDetail}
          onStatusChange={handleStatusChange}
        />
      )}
    </>
  );
};

export default BrowseLibrary;