import { ArrowLeft, Star, BookOpen, CheckCircle, Heart, Share2, Plus } from 'lucide-react';
import { useState } from 'react';
import api from '../services/api';

interface Book {
  id: number;
  title: string;
  author: string;
  cover: string;
  rating: number;
  pages: number;
  genre: string;
  status: 'read' | 'reading' | 'want-to-read';
  description?: string;
  publishYear?: number;
  language?: string;
  isbn?: string;
}

interface BookDetailProps {
  book: Book;
  onClose: () => void;
  onStatusChange?: (bookId: number, newStatus: string) => void;
}

const BookDetail = ({ book, onClose, onStatusChange }: BookDetailProps) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [review, setReview] = useState('');
  const [currentStatus, setCurrentStatus] = useState(book.status);

  const handleStatusChange = async (newStatus: 'read' | 'reading' | 'want-to-read') => {
    try {
      await api.put(`/api/books/${book.id}`, {
        ...book,
        status: newStatus,
      });

      setCurrentStatus(newStatus);
      
      if (onStatusChange) {
        onStatusChange(book.id, newStatus);
      }
    } catch (error) {
      console.error('Failed to update status:', error);
      alert('Failed to update status. Please try again.');
    }
  };

  const handleToggleFavorite = () => {
    setIsFavorite(!isFavorite);
    // TODO: Implement save to backend
  };

  const handleUpdateProgress = () => {
    const newPage = prompt(`Update your reading progress (0-${book.pages}):`, currentPage.toString());
    if (newPage !== null) {
      const page = parseInt(newPage);
      if (!isNaN(page) && page >= 0 && page <= book.pages) {
        setCurrentPage(page);
        // TODO: Save progress to backend
      } else {
        alert(`Please enter a number between 0 and ${book.pages}`);
      }
    }
  };

  const handleSaveReview = () => {
    if (!review.trim()) {
      alert('Please write a review first!');
      return;
    }
    
    // TODO: Implement save review to backend
    console.log('Saving review:', review);
    alert('Review saved successfully!');
  };

  const progressPercentage = book.pages > 0 ? (currentPage / book.pages) * 100 : 0;

  return (
    <div className="fixed inset-0 bg-gray-50 z-50 overflow-y-auto">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex space-x-2">
            <button
              onClick={handleToggleFavorite}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <Heart
                size={24}
                className={isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600'}
              />
            </button>
            <button 
              onClick={() => alert('Share feature coming soon!')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <Share2 size={24} className="text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Book Cover & Basic Info */}
      <div className="max-w-4xl mx-auto px-4 py-6 pb-20">
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Cover Image */}
            <div className="flex-shrink-0 mx-auto md:mx-0">
              <img
                src={book.cover}
                alt={book.title}
                className="w-48 h-72 object-cover rounded-xl shadow-md"
                onError={(e) => {
                  e.currentTarget.src = 'https://via.placeholder.com/192x288?text=No+Cover';
                }}
              />
            </div>

            {/* Book Info */}
            <div className="flex-1 space-y-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">
                  {book.title}
                </h1>
                <p className="text-lg text-gray-600 mb-3">{book.author}</p>

                {/* Rating */}
                <div className="flex items-center space-x-2 mb-4">
                  <div className="flex items-center bg-yellow-50 px-3 py-1 rounded-full">
                    <Star size={18} className="text-yellow-400 fill-yellow-400 mr-1" />
                    <span className="font-semibold text-gray-800">{book.rating}</span>
                  </div>
                  <span className="text-sm text-gray-500">
                    {book.pages} pages
                  </span>
                </div>

                {/* Genre */}
                <div className="mb-4">
                  <span className="inline-block bg-blue-100 text-blue-700 px-4 py-1 rounded-full text-sm font-medium">
                    {book.genre}
                  </span>
                </div>

                {/* Additional Info */}
                {(book.publishYear || book.language || book.isbn) && (
                  <div className="space-y-2 text-sm text-gray-600">
                    {book.publishYear && (
                      <p>
                        <span className="font-semibold">Published:</span> {book.publishYear}
                      </p>
                    )}
                    {book.language && (
                      <p>
                        <span className="font-semibold">Language:</span> {book.language}
                      </p>
                    )}
                    {book.isbn && (
                      <p>
                        <span className="font-semibold">ISBN:</span> {book.isbn}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Status Buttons */}
              <div className="space-y-3 pt-4">
                <p className="text-sm font-semibold text-gray-700 mb-2">
                  Reading Status:
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handleStatusChange('want-to-read')}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all ${
                      currentStatus === 'want-to-read'
                        ? 'bg-blue-500 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Plus size={20} className="mb-1" />
                    <span className="text-xs">Want to Read</span>
                  </button>

                  <button
                    onClick={() => handleStatusChange('reading')}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all ${
                      currentStatus === 'reading'
                        ? 'bg-orange-500 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <BookOpen size={20} className="mb-1" />
                    <span className="text-xs">Reading</span>
                  </button>

                  <button
                    onClick={() => handleStatusChange('read')}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all ${
                      currentStatus === 'read'
                        ? 'bg-green-500 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <CheckCircle size={20} className="mb-1" />
                    <span className="text-xs">Read</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Description Section */}
        {book.description && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mt-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">About this book</h2>
            <p className="text-gray-700 leading-relaxed">
              {book.description}
            </p>
          </div>
        )}

        {/* Reading Progress (if status is 'reading') */}
        {currentStatus === 'reading' && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mt-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Reading Progress</h2>
            <div className="space-y-4">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Progress</span>
                <span>{currentPage} of {book.pages} pages ({Math.round(progressPercentage)}%)</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-blue-500 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
              <button 
                onClick={handleUpdateProgress}
                className="w-full py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors"
              >
                Update Progress
              </button>
            </div>
          </div>
        )}

        {/* Reviews Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mt-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Your Review</h2>
          <textarea
            value={review}
            onChange={(e) => setReview(e.target.value)}
            placeholder="Write your thoughts about this book..."
            className="w-full p-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={4}
          />
          <button 
            onClick={handleSaveReview}
            className="mt-3 px-6 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
          >
            Save Review
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookDetail;