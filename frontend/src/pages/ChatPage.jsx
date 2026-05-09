import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import ChatBox from '../components/ChatBox';

const ChatPage = () => {
  const { user } = useAuthStore();
  const [fetchAgain, setFetchAgain] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  return (
    <div className="flex h-screen bg-background overflow-hidden relative">
      {/* Sidebar for chat lists and search */}
      {user && <Sidebar fetchAgain={fetchAgain} />}
      
      {/* Main chat window */}
      {user && <ChatBox fetchAgain={fetchAgain} setFetchAgain={setFetchAgain} />}
    </div>
  );
};

export default ChatPage;
