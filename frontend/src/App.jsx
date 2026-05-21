import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './components/common/Toast';
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/common/ProtectedRoute';
import { PageLoader } from './components/common/LoadingSpinner';
import { Suspense, lazy } from 'react';

const Home = lazy(() => import('./pages/Home'));
const ChatPage = lazy(() => import('./pages/Chat'));
const Templates = lazy(() => import('./pages/Templates'));
const ImageGenerator = lazy(() => import('./pages/ImageGenerator'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Settings = lazy(() => import('./pages/Settings'));
const Profile = lazy(() => import('./pages/Profile'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <Layout>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/chat" element={
                    <ProtectedRoute requireAuth={false}><ChatPage /></ProtectedRoute>
                  } />
                  <Route path="/templates" element={<Templates />} />
                  <Route path="/image-generator" element={
                    <ProtectedRoute><ImageGenerator /></ProtectedRoute>
                  } />
                  <Route path="/dashboard" element={
                    <ProtectedRoute><Dashboard /></ProtectedRoute>
                  } />
                  <Route path="/settings" element={
                    <ProtectedRoute><Settings /></ProtectedRoute>
                  } />
                  <Route path="/profile" element={
                    <ProtectedRoute><Profile /></ProtectedRoute>
                  } />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </Layout>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}
