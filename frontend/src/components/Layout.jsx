import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { BookOpen, MessageCircle, User, LogOut, Home, Search } from 'lucide-react';
import { logout } from '../store/authSlice';
import GooeyNav from './GooeyNav';

export default function Layout() {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const navItems = [
    { label: "Home", href: "/" },
    { label: "Dashboard", href: "/dashboard" },
    { label: "Chat Rooms", href: "/chat" },
    { label: "Profile", href: "/profile" }
  ];

  console.log('Layout component rendering')
  return (
    <div className="flex flex-col min-h-screen dark">
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <Link to="/" className="flex items-center space-x-2">
                <BookOpen className="h-8 w-8 text-neon-cyan" />
                <span className="text-xl font-bold text-gray-900 dark:text-white">BookSocial</span>
              </Link>

              {isAuthenticated && <GooeyNav items={navItems} />}
            </div>

            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 text-gray-700 dark:text-gray-300 hover:text-red-400 px-3 py-2 rounded-md"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link
                    to="/login"
                    className="text-gray-700 dark:text-gray-300 hover:text-neon-cyan px-3 py-2 rounded-md"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="px-4 py-2 bg-neon-magenta text-white rounded-md font-medium hover:bg-neon-magenta/80 focus:outline-none focus:ring-2 focus:ring-neon-magenta focus:ring-offset-2 transition-colors"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 bg-gray-50 dark:bg-gray-900">
        <Outlet />
      </main>

      <footer className="bg-gray-800 dark:bg-gray-900 text-white dark:text-gray-300 border-t dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p>&copy; 2024 BookSocial. Connect with fellow book lovers.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}