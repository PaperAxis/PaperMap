import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { SettingsProvider } from './lib/settings.jsx';
import { AuthProvider } from './lib/auth.jsx';
import { NotificationProvider } from './lib/notifications.jsx';
import { MessagesProvider } from './lib/messages.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Nav from './components/Nav.jsx';
import OfflineBanner from './components/OfflineBanner.jsx';

// Sayfalar tembel yuklenir — baslangic paketi kucuk kalir (ozellikle harita
// kutuphanesi yalnizca harita acilinca indirilir).
const Login = lazy(() => import('./pages/Login.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const MapView = lazy(() => import('./pages/MapView.jsx'));
const Friends = lazy(() => import('./pages/Friends.jsx'));
const Family = lazy(() => import('./pages/Family.jsx'));
const Profile = lazy(() => import('./pages/Profile.jsx'));
const Notifications = lazy(() => import('./pages/Notifications.jsx'));
const UserProfile = lazy(() => import('./pages/UserProfile.jsx'));
const Messages = lazy(() => import('./pages/Messages.jsx'));
const ChatView = lazy(() => import('./pages/ChatView.jsx'));
const NewGroup = lazy(() => import('./pages/NewGroup.jsx'));
const Admin = lazy(() => import('./pages/Admin.jsx'));
const SharePage = lazy(() => import('./pages/SharePage.jsx'));
const Forgot = lazy(() => import('./pages/Forgot.jsx'));
const ResetPassword = lazy(() => import('./pages/ResetPassword.jsx'));
const VerifyEmail = lazy(() => import('./pages/VerifyEmail.jsx'));
const SsoReturn = lazy(() => import('./pages/SsoReturn.jsx'));
const Privacy = lazy(() => import('./pages/Privacy.jsx'));
const AccountDeletion = lazy(() => import('./pages/AccountDeletion.jsx'));

function Shell({ children }) {
  return (
    <div className="app">
      <main className="app-main">{children}</main>
      <Nav />
    </div>
  );
}

function Protected({ children }) {
  return (
    <ProtectedRoute>
      <Shell>{children}</Shell>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <NotificationProvider>
          <MessagesProvider>
            <OfflineBanner />
            <Suspense fallback={<div className="center">Yükleniyor…</div>}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/s/:token" element={<SharePage />} />
              <Route path="/forgot" element={<Forgot />} />
              <Route path="/reset/:token" element={<ResetPassword />} />
              <Route path="/verify/:token" element={<VerifyEmail />} />
              <Route path="/sso" element={<SsoReturn />} />
              <Route path="/gizlilik" element={<Privacy />} />
              <Route path="/hesap-silme" element={<AccountDeletion />} />
              <Route path="/" element={<Protected><MapView /></Protected>} />
              <Route path="/friends" element={<Protected><Friends /></Protected>} />
              <Route path="/family" element={<Protected><Family /></Protected>} />
              <Route
                path="/notifications"
                element={<Protected><Notifications /></Protected>}
              />
              <Route path="/profile" element={<Protected><Profile /></Protected>} />
              <Route
                path="/users/:id"
                element={<Protected><UserProfile /></Protected>}
              />
              <Route path="/messages" element={<Protected><Messages /></Protected>} />
              <Route
                path="/messages/new-group"
                element={<Protected><NewGroup /></Protected>}
              />
              <Route
                path="/messages/:id"
                element={<Protected><ChatView /></Protected>}
              />
              <Route path="/admin" element={<Protected><Admin /></Protected>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </Suspense>
          </MessagesProvider>
        </NotificationProvider>
      </AuthProvider>
    </SettingsProvider>
  );
}
