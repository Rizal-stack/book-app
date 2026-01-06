import { BookOpen, Play } from 'lucide-react';

interface Book {
  id: number;
  title: string;
  author: string;
  cover?: string;
  currentPage: number;
  totalPages: number;
  lastRead: string;
}

interface ProgressCardProps {
  book: Book;
}

const ProgressCard = ({ book }: ProgressCardProps) => {
  const progress = Math.round((book.currentPage / book.totalPages) * 100);

  const handleContinueReading = () => {
    // URL default - nanti bisa diganti sesuai kebutuhan
    const readingUrl = `https://shopee.co.id/`;
    window.open(readingUrl, '_blank');
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-all duration-200">
      <div className="flex gap-4">
        {/* Book Cover */}
        <div className="flex-shrink-0">
          <div className="w-20 h-28 bg-gradient-to-br from-orange-100 to-red-100 rounded-xl overflow-hidden shadow-sm">
            {book.cover ? (
              <img 
                src={book.cover} 
                alt={book.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <BookOpen className="text-orange-500" size={32} />
              </div>
            )}
          </div>
        </div>

        {/* Book Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-800 mb-1 line-clamp-2">{book.title}</h3>
          <p className="text-sm text-gray-600 mb-3">{book.author}</p>

          {/* Progress Info */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-500">
              Page {book.currentPage} of {book.totalPages}
            </span>
            <span className="text-xs font-bold text-orange-600">{progress}%</span>
          </div>

          {/* Progress Bar */}
          <div className="relative mb-3">
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          {/* Last Read + Continue Button */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">
              Last read: {book.lastRead}
            </span>
            <button
              onClick={handleContinueReading}
              className="flex items-center gap-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1.5 rounded-full text-xs font-medium transition-colors shadow-sm"
            >
              <Play size={14} className="fill-white" />
              Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressCard;