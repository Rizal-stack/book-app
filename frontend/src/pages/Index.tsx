import { useState, useEffect } from 'react';

import BookCard from '../components/BookCard';
import ProgressCard from '../components/ProgressCard';
import BottomNav from '../components/BottomNav';
import HeaderNav from '../components/HeaderNav';
import BrowseLibrary from '../components/BrowseLibrary';
import { books, currentlyReading, readingStats, readingGoals } from '../data/dummyData';
import { Book, Search, User, TrendingUp, Plus, Library, X, Filter, Bell, Clock, Star, Award, Target, BookOpen, Flame } from 'lucide-react';
import api from '../services/api';

// ==================== DUMMY DATA NOTIFIKASI ====================

const notificationsData = [
  {
    id: 1,
    type: 'reminder',
    title: 'Waktunya baca buku!',
    message: 'Anda belum membaca hari ini. Lanjutkan "Atomic Habits"?',
    time: '5 menit yang lalu',
    read: false,
    icon: 'clock'
  },
  {
    id: 2,
    type: 'achievement',
    title: 'Pencapaian baru!',
    message: 'Selamat! Anda telah menyelesaikan 3 buku bulan ini.',
    time: '2 jam yang lalu',
    read: false,
    icon: 'star'
  },
  {
    id: 3,
    type: 'recommendation',
    title: 'Rekomendasi untuk Anda',
    message: 'Berdasarkan riwayat bacaan, Anda mungkin suka "Project Hail Mary"',
    time: '1 hari yang lalu',
    read: true,
    icon: 'book'
  },
  {
    id: 4,
    type: 'trending',
    title: 'Buku sedang trending',
    message: '"Dune" sedang populer minggu ini. Tertarik untuk membaca?',
    time: '2 hari yang lalu',
    read: true,
    icon: 'trending'
  },
  {
    id: 5,
    type: 'reminder',
    title: 'Target membaca',
    message: 'Anda sudah 80% mencapai target membaca bulanan!',
    time: '3 hari yang lalu',
    read: true,
    icon: 'star'
  }
];

const Index = () => {
  
  // ==================== STATE MANAGEMENT ====================
  
  const [activeTab, setActiveTab] = useState('home');
  const [libraryView, setLibraryView] = useState('my-books');
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [discoverSearchQuery, setDiscoverSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState(notificationsData);
  const [myBooks, setMyBooks] = useState(books);
  const [selectedBook, setSelectedBook] = useState(null);
  const [showBookDetail, setShowBookDetail] = useState(false);
  const [allBooks, setAllBooks] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(false);

   useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoadingBooks(true);
        const response = await api.get('/api/books');
        const booksData = response.data;
        
        setAllBooks(booksData);
        
        const myBooksFiltered = booksData.filter(book => 
          book.status === 'read' || 
          book.status === 'reading' || 
          book.status === 'want-to-read'
        );
        setMyBooks(myBooksFiltered);
        
      } catch (error) {
        console.error('Error fetching books:', error);
        setAllBooks(books);
        setMyBooks(books);
      } finally {
        setLoadingBooks(false);
      }
    };
    
    fetchBooks();
  }, []);

  // ==================== DATA PROCESSING ====================

  const uniqueGenres = [...new Set(myBooks.map(book => book.genre))];

  const filteredBooks = myBooks.filter(book => {
    const query = searchQuery.toLowerCase().trim();
    if (query === '' && selectedGenre === '') return false;

    let matchesSearch = false;
    if (query !== '') {
      switch (filterType) {
        case 'title':
          matchesSearch = book.title.toLowerCase().includes(query);
          break;
        case 'author':
          matchesSearch = book.author.toLowerCase().includes(query);
          break;
        case 'genre':
          matchesSearch = book.genre.toLowerCase().includes(query);
          break;
        case 'all':
        default:
          matchesSearch = (
            book.title.toLowerCase().includes(query) ||
            book.author.toLowerCase().includes(query) ||
            book.genre.toLowerCase().includes(query)
          );
      }
    }

    const matchesGenre = selectedGenre === '' || book.genre === selectedGenre;
    return (query === '' || matchesSearch) && matchesGenre;
  });

  const discoverFilteredBooks = myBooks.slice(3, 8).filter(book => {
    const query = discoverSearchQuery.toLowerCase().trim();
    if (query === '') return true;
    
    return (
      book.title.toLowerCase().includes(query) ||
      book.author.toLowerCase().includes(query) ||
      book.genre.toLowerCase().includes(query)
    );
  });

  const unreadCount = notifications.filter(n => !n.read).length;

 
  // ==================== EVENT HANDLERS ====================

  const handleSearchToggle = () => {
    setShowSearch(!showSearch);
    if (showSearch) {
      setSearchQuery('');
      setFilterType('all');
      setSelectedGenre('');
    }
  };

  const handleNotificationToggle = () => {
    setShowNotifications(!showNotifications);
  };

  const markAsRead = (id) => {
    setNotifications(notifications.map(notif => 
      notif.id === id ? { ...notif, read: true } : notif
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(notif => ({ ...notif, read: true })));
  };

  const deleteNotification = (id) => {
    setNotifications(notifications.filter(notif => notif.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const handleDeleteBook = async (bookId) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus buku ini dari library?')) {
      try {
        await api.put(`/api/books/${bookId}`, {
          status: 'available'
        });
        
        setMyBooks(prevBooks => prevBooks.filter(book => book.id !== bookId));
        
        setAllBooks(prevBooks =>
          prevBooks.map(book =>
            book.id === bookId ? { ...book, status: 'available' } : book
          )
        );

        console.log('✅ Buku berhasil dihapus');
        
      } catch (error) {
        console.error('❌ Error deleting book:', error);
        alert('Gagal menghapus buku. Silakan coba lagi.');
      }
    }
  };

   const handleAddToLibrary = async (book) => {
    try {
      await api.put(`/api/books/${book.id}`, {
        status: 'want-to-read'
      });

      setAllBooks(prevBooks =>
        prevBooks.map(b =>
          b.id === book.id ? { ...b, status: 'want-to-read' } : b
        )
      );

      setMyBooks(prevBooks => {
        const bookExists = prevBooks.some(b => b.id === book.id);
        if (!bookExists) {
          return [...prevBooks, { ...book, status: 'want-to-read' }];
        }
        return prevBooks;
      });

      console.log('✅ Buku berhasil ditambahkan');
      
    } catch (error) {
      console.error('❌ Error adding book:', error);
      alert('Gagal menambahkan buku. Silakan coba lagi.');
    }
  };



  const handleBookClick = (book) => {
    setSelectedBook(book);
    setShowBookDetail(true);
  };

  const handleCloseBookDetail = () => {
    setShowBookDetail(false);
    setTimeout(() => setSelectedBook(null), 300);
  };

  const getNotificationIcon = (iconType) => {
    switch(iconType) {
      case 'clock':
        return <Clock size={20} className="text-slate-600" />;
      case 'star':
        return <Star size={20} className="text-slate-600" />;
      case 'book':
        return <Book size={20} className="text-slate-600" />;
      case 'trending':
        return <TrendingUp size={20} className="text-slate-600" />;
      default:
        return <Bell size={20} className="text-slate-600" />;
    }
  };


  // ==================== RENDER FUNCTION ====================
 
  const renderContent = () => {
    switch (activeTab) {
      case 'library':
        return (
          <div className="space-y-4">
            <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setLibraryView('my-books')}
                className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                  libraryView === 'my-books'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Book size={16} />
                <span>My Books</span>
              </button>
              <button
                onClick={() => setLibraryView('browse')}
                className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                  libraryView === 'browse'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Library size={16} />
                <span>Browse</span>
              </button>
            </div>

            {libraryView === 'my-books' ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">My Library</h2>
                    <p className="text-sm text-gray-600 mt-1">{myBooks.length} books</p>
                  </div>
                  <button 
                    onClick={() => setLibraryView('browse')}
                    className="bg-slate-900 text-white p-2 rounded-lg hover:bg-slate-800 transition-colors"
                  >
                    <Plus size={20} />
                  </button>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  {myBooks.map((book) => (
                    <div 
                      key={book.id}
                      onClick={() => handleBookClick(book)}
                      className="cursor-pointer"
                    >
                      <BookCard 
                        book={book} 
                        variant="library"
                        onDelete={handleDeleteBook}
                      />
                    </div>
                  ))}
                </div>
              </div>
           ) : (
              <BrowseLibrary 
                books={allBooks}
                loading={loadingBooks}
                onAddToLibrary={handleAddToLibrary}
              />
            )}
          </div>
        );
      
      case 'discover':
        return (
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search books..."
                value={discoverSearchQuery}
                onChange={(e) => setDiscoverSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-100 rounded-lg border-none focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <h2 className="text-xl font-bold text-gray-900">
              {discoverSearchQuery.trim() !== '' ? 'Search Results' : 'Trending Now'}
            </h2>

            {discoverSearchQuery.trim() !== '' && discoverFilteredBooks.length === 0 ? (
              <div className="text-center py-12">
                <Book size={48} className="text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No books found</p>
                <p className="text-gray-400 text-sm mt-2">Try different keywords</p>
              </div>
            ) : (
              <div className="space-y-3">
                {discoverSearchQuery.trim() !== '' && (
                  <p className="text-sm text-gray-600">
                    Found {discoverFilteredBooks.length} books
                  </p>
                )}
                {discoverFilteredBooks.map((book) => (
                  <BookCard key={book.id} book={book} variant="discover" />
                ))}
              </div>
            )}
          </div>
        );
      
      case 'reading':
        return (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Currently Reading</h2>
                <p className="text-sm text-gray-600 mt-1">{currentlyReading.length} books in progress</p>
              </div>
              <div className="bg-slate-100 p-3 rounded-lg">
                <BookOpen size={24} className="text-slate-700" />
              </div>
            </div>

            <div className="bg-slate-900 rounded-lg p-5 text-white">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-white/80 text-sm mb-1">Pages Read This Week</p>
                  <p className="text-3xl font-bold">{readingStats.pagesThisWeek}</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                  <BookOpen size={28} className="text-white" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-white/20 rounded-full h-2">
                  <div className="bg-white rounded-full h-2 w-3/4"></div>
                </div>
                <span className="text-xs font-medium">75%</span>
              </div>
            </div>

            <div className="space-y-4">
              {currentlyReading.map((book) => (
                <ProgressCard key={book.id} book={book} />
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
                <div className="text-2xl font-bold text-gray-900">{readingStats.currentStreak}</div>
                <div className="text-xs text-gray-600 mt-1">Day Streak</div>
              </div>
              <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
                <div className="text-2xl font-bold text-gray-900">{readingStats.avgRating}</div>
                <div className="text-xs text-gray-600 mt-1">Avg Rating</div>
              </div>
            </div>
          </div>
        );
      
      case 'profile':
        return (
          <div className="space-y-5 pb-4">
            <div className="bg-slate-900 rounded-lg p-6 text-white">
              <div className="text-center">
                <div className="w-20 h-20 bg-white rounded-full mx-auto mb-3 flex items-center justify-center">
                  <User className="text-slate-900" size={32} />
                </div>
                <h2 className="text-xl font-bold mb-1">Book Lover</h2>
                <p className="text-white/80 text-sm">Reading enthusiast since 2020</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white rounded-lg p-4 text-center border border-gray-200">
                <BookOpen size={20} className="text-slate-700 mx-auto mb-2" />
                <div className="text-xl font-bold text-gray-900">{readingStats.totalBooks}</div>
                <div className="text-xs text-gray-600">Books</div>
              </div>
              <div className="bg-white rounded-lg p-4 text-center border border-gray-200">
                <Flame size={20} className="text-slate-700 mx-auto mb-2" />
                <div className="text-xl font-bold text-gray-900">{readingStats.currentStreak}</div>
                <div className="text-xs text-gray-600">Streak</div>
              </div>
              <div className="bg-white rounded-lg p-4 text-center border border-gray-200">
                <Star size={20} className="text-slate-700 mx-auto mb-2" />
                <div className="text-xl font-bold text-gray-900">{readingStats.avgRating}</div>
                <div className="text-xs text-gray-600">Rating</div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <Award size={18} className="text-slate-700" />
                Achievements
              </h3>
              <div className="grid grid-cols-4 gap-3">
                <div className="text-center">
                  <div className="w-12 h-12 bg-slate-900 rounded-full flex items-center justify-center mb-1 mx-auto">
                    <Book size={20} className="text-white" />
                  </div>
                  <p className="text-xs text-gray-600">Bookworm</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-slate-900 rounded-full flex items-center justify-center mb-1 mx-auto">
                    <Flame size={20} className="text-white" />
                  </div>
                  <p className="text-xs text-gray-600">On Fire</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-slate-900 rounded-full flex items-center justify-center mb-1 mx-auto">
                    <Star size={20} className="text-white" />
                  </div>
                  <p className="text-xs text-gray-600">Rated</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mb-1 mx-auto">
                    <TrendingUp size={20} className="text-gray-400" />
                  </div>
                  <p className="text-xs text-gray-400">Locked</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Target size={18} className="text-slate-700" />
                Reading Goals
              </h3>
              
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">Yearly Goal</span>
                  <span className="text-sm font-bold text-gray-900">{readingGoals.currentProgress}/{readingGoals.yearlyGoal}</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-slate-900 rounded-full"
                    style={{ width: `${(readingGoals.currentProgress / readingGoals.yearlyGoal) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">Pages Read</span>
                  <span className="text-sm font-bold text-gray-900">{readingGoals.pagesRead.toLocaleString()}/{readingGoals.pagesGoal.toLocaleString()}</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-slate-900 rounded-full"
                    style={{ width: `${(readingGoals.pagesRead / readingGoals.pagesGoal) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <h3 className="font-bold text-gray-900 mb-3">Favorite Genre</h3>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center">
                    <Book size={18} className="text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{readingStats.favoriteGenre}</p>
                    <p className="text-xs text-gray-600">{readingStats.booksThisMonth} books this month</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      
      default:
        return (
          <div className="space-y-6">
            <div className="bg-slate-900 rounded-lg p-6 text-white">
              <h2 className="text-xl font-bold mb-2">Welcome back!</h2>
              <p className="text-white/80">You've read {readingStats.pagesThisWeek} pages this week</p>
              <div className="mt-4 bg-white/20 rounded-full h-2">
                <div className="bg-white rounded-full h-2 w-3/4"></div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Continue Reading</h3>
              <div className="space-y-3">
                {currentlyReading.slice(0, 2).map((book) => (
                  <ProgressCard key={book.id} book={book} />
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Recommended for You</h3>
              <div className="grid grid-cols-2 gap-3">
                {myBooks.slice(0, 4).map((book) => (
                  <BookCard key={book.id} book={book} variant="compact" />
                ))}
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto relative">
    
      {/* ==================== HEADER ==================== */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">BookTracker</h1>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleSearchToggle}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Search size={22} className="text-gray-700" />
            </button>
            
            <button
              onClick={handleNotificationToggle}
              className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Bell size={22} className="text-gray-700" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>
      
      {/* ==================== MAIN CONTENT ==================== */}
      <main className="px-4 py-6 pb-20">
        {renderContent()}
      </main>

      {/* ==================== BOTTOM NAV ==================== */}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* ==================== SEARCH OVERLAY ==================== */}
      {showSearch && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-start justify-center pt-4">
          <div className="bg-white rounded-lg w-full max-w-md mx-4 max-h-[90vh] flex flex-col shadow-xl">
            <div className="p-4 border-b">
              <div className="flex items-center space-x-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search title, author, or genre..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-100 rounded-lg border-none focus:outline-none focus:ring-2 focus:ring-slate-900"
                    autoFocus
                  />
                </div>
                <button
                  onClick={handleSearchToggle}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X size={22} className="text-gray-700" />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {['all', 'title', 'author', 'genre'].map((type) => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      filterType === type
                        ? 'bg-slate-900 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>

              {(filterType === 'genre' || selectedGenre !== '') && (
                <div className="mt-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Filter size={16} className="text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">Filter Genre:</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setSelectedGenre('')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        selectedGenre === ''
                          ? 'bg-slate-900 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      All
                    </button>
                    {uniqueGenres.map((genre) => (
                      <button
                        key={genre}
                        onClick={() => setSelectedGenre(genre)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          selectedGenre === genre
                            ? 'bg-slate-900 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {genre}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {searchQuery.trim() === '' && selectedGenre === '' ? (
                <div className="text-center py-12">
                  <Search size={48} className="text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Start typing to search...</p>
                </div>
              ) : filteredBooks.length === 0 ? (
                <div className="text-center py-12">
                  <Book size={48} className="text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No books found</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-gray-600 mb-4">
                    Found {filteredBooks.length} books
                    {selectedGenre && ` in "${selectedGenre}"`}
                  </p>
                  {filteredBooks.map((book) => (
                    <div
                      key={book.id}
                      className="flex space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer border border-gray-200"
                      onClick={() => {
                        handleSearchToggle();
                      }}
                    >
                      <div className="w-12 h-16 bg-slate-200 rounded flex items-center justify-center flex-shrink-0">
                        <Book size={20} className="text-slate-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 truncate">{book.title}</h3>
                        <p className="text-sm text-gray-600 truncate">{book.author}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded">
                            {book.genre}
                          </span>
                          {book.rating && (
                            <div className="flex items-center">
                              <span className="text-gray-600 text-xs">★ {book.rating}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== NOTIFICATION POPUP ==================== */}
      {showNotifications && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-start justify-center pt-4">
          <div className="bg-white rounded-lg w-full max-w-md mx-4 max-h-[85vh] flex flex-col shadow-xl">
            <div className="p-4 border-b flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Notifications</h3>
                {unreadCount > 0 && (
                  <p className="text-sm text-gray-600">{unreadCount} unread</p>
                )}
              </div>
              <button
                onClick={handleNotificationToggle}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={22} className="text-gray-700" />
              </button>
            </div>

            {notifications.length > 0 && (
              <div className="px-4 py-2 border-b flex gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-sm text-slate-900 hover:text-slate-700 font-medium"
                  >
                    Mark all read
                  </button>
                )}
                <button
                  onClick={clearAll}
                  className="text-sm text-red-600 hover:text-red-700 font-medium ml-auto"
                >
                  Clear all
                  </button>
              </div>
            )}

            <div className="flex-1 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Bell size={48} className="text-gray-300 mb-4" />
                  <p className="text-gray-500">No notifications</p>
                </div>
              ) : (
                <div className="divide-y">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer group ${
                        !notif.read ? 'bg-slate-50' : ''
                      }`}
                      onClick={() => markAsRead(notif.id)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-1">
                          {getNotificationIcon(notif.icon)}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className={`font-semibold text-gray-900 ${
                              !notif.read ? 'font-bold' : ''
                            }`}>
                              {notif.title}
                            </h4>
                            {!notif.read && (
                              <span className="w-2 h-2 bg-slate-900 rounded-full flex-shrink-0 mt-2"></span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mt-1">
                            {notif.message}
                          </p>
                          <p className="text-xs text-gray-400 mt-2">
                            {notif.time}
                          </p>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotification(notif.id);
                          }}
                          className="flex-shrink-0 p-1 hover:bg-gray-200 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <X size={16} className="text-gray-500" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== BOOK DETAIL POPUP ==================== */}
      {showBookDetail && selectedBook && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] flex flex-col shadow-xl">
            <div className="relative p-6 border-b">
              <button
                onClick={handleCloseBookDetail}
                className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} className="text-gray-700" />
              </button>
              
              <div className="flex gap-4">
                <div className="w-24 h-32 rounded-lg overflow-hidden flex-shrink-0 bg-gray-200">
                  {selectedBook.cover ? (
                    <img 
                      src={selectedBook.cover} 
                      alt={selectedBook.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <BookOpen size={32} className="text-gray-400" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-gray-900 mb-1">{selectedBook.title}</h2>
                  <p className="text-gray-600 mb-2">{selectedBook.author}</p>
                  {selectedBook.publisher && (
                    <p className="text-sm text-gray-500">{selectedBook.publisher} • {selectedBook.publishYear}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="bg-gray-50 rounded-lg p-3 text-center border border-gray-200">
                  <Star size={18} className="text-slate-700 mx-auto mb-1" />
                  <div className="text-lg font-bold text-gray-900">{selectedBook.rating}</div>
                  <div className="text-xs text-gray-600">Rating</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 text-center border border-gray-200">
                  <BookOpen size={18} className="text-slate-700 mx-auto mb-1" />
                  <div className="text-lg font-bold text-gray-900">{selectedBook.pages}</div>
                  <div className="text-xs text-gray-600">Pages</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 text-center border border-gray-200">
                  <Book size={18} className="text-slate-700 mx-auto mb-1" />
                  <div className="text-xs font-bold text-gray-900 capitalize">{selectedBook.status.replace('-', ' ')}</div>
                  <div className="text-xs text-gray-600">Status</div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-sm font-bold text-gray-900 mb-2">Genre</h3>
                <span className="inline-block px-3 py-1 bg-slate-900 text-white rounded text-sm">
                  {selectedBook.genre}
                </span>
              </div>

              {selectedBook.synopsis && (
                <div>
                  <h3 className="text-sm font-bold text-gray-900 mb-2">Synopsis</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {selectedBook.synopsis}
                  </p>
                </div>
              )}
            </div>

            <div className="p-6 border-t">
              <button 
                onClick={handleCloseBookDetail}
                className="w-full bg-slate-900 text-white py-3 rounded-lg font-medium hover:bg-slate-800 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Index;