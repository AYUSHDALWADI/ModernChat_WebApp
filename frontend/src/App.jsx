import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';
import Register from './pages/Register';
import ChatPage from './pages/ChatPage';

function App() {
  const { user } = useAuthStore();

  return (
    <div className="dark min-h-screen bg-background text-foreground transition-colors duration-300">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={user ? <Navigate to="/chats" /> : <Navigate to="/login" />} />
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/chats" />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to="/chats" />} />
          <Route path="/chats" element={user ? <ChatPage /> : <Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
