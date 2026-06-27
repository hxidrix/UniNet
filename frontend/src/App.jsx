import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import Home from './pages/Home.jsx';
import Search from './pages/Search.jsx';
import CreatePost from './pages/CreatePost.jsx';
import Messages from './pages/Messages.jsx';
import Chat from './pages/Chat.jsx';
import Groups from './pages/Groups.jsx';
import GroupChat from './pages/GroupChat.jsx';
import Profile from './pages/Profile.jsx';
import EditProfile from './pages/EditProfile.jsx';
import Settings from './pages/Settings.jsx';
import Notifications from './pages/Notifications.jsx';
import Bookmarks from './pages/Bookmarks.jsx';
import HashtagFeed from './pages/HashtagFeed.jsx';
import Verification from './pages/Verification.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

function Private({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ padding: 30 }}>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  useEffect(() => {
    const theme = localStorage.getItem('theme') || 'dark';
    document.documentElement.classList.toggle('light', theme === 'light');
  }, []);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/admin-login" element={<AdminLogin />} />

      <Route element={<Private><Layout /></Private>}>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<Search />} />
        <Route path="/create" element={<CreatePost />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/messages/:userId" element={<Chat />} />
        <Route path="/groups" element={<Groups />} />
        <Route path="/groups/:id" element={<GroupChat />} />
        <Route path="/u/:username" element={<Profile />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/edit-profile" element={<EditProfile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/bookmarks" element={<Bookmarks />} />
        <Route path="/tag/:tag" element={<HashtagFeed />} />
        <Route path="/verification" element={<Verification />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
