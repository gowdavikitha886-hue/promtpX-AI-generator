import Navbar from './Navbar';
import Footer from './Footer';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Layout({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  const isChatPage = location.pathname === '/chat';

  return (
    <div className="min-h-screen flex flex-col dark:bg-dark-bg bg-gray-50 dark:text-gray-100 text-gray-900">
      {!isChatPage && <Navbar />}
      <main className={`flex-1 ${!isChatPage ? (user ? 'pt-16' : 'pt-24') : ''}`}>
        {children}
      </main>
      {!isChatPage && <Footer />}
    </div>
  );
}
