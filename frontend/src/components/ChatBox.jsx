import React, { useEffect, useState, useRef } from 'react';
import { useChatStore } from '../store/chatStore';
import { useAuthStore } from '../store/authStore';
import api from '../api/axios';
import { getSender } from '../config/ChatLogics';
import { ArrowLeft, Send, Search, MoreVertical, Paperclip, Smile, File, FileText, Download, X, Loader2 } from 'lucide-react';
import ProfileModal from './ProfileModal';
import axios from 'axios';
import io from 'socket.io-client';
import EmojiPicker from 'emoji-picker-react';

const ENDPOINT = 'http://localhost:5000';
var socket, selectedChatCompare;

const ChatBox = ({ fetchAgain, setFetchAgain }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [socketConnected, setSocketConnected] = useState(false);
  const [typing, setTyping] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);

  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [filePreview, setFilePreview] = useState(null);
  const [fileToUpload, setFileToUpload] = useState(null);

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileUserId, setProfileUserId] = useState(null);

  const fileInputRef = useRef(null);

  const { selectedChat, setSelectedChat, notifications, setNotifications, chats, setChats } = useChatStore();
  const { user } = useAuthStore();
  const messagesEndRef = useRef(null);

  const fetchMessages = async () => {
    if (!selectedChat) return;
    try {
      setLoading(true);
      const { data } = await api.get(`/api/message/${selectedChat._id}`);
setMessages(Array.isArray(data) ? data : []);      setLoading(false);
      if (selectedChat?._id) {
  socket.emit('join chat', selectedChat._id);
}
    } catch (error) {
      console.log('Failed to load messages');
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFileToUpload(file);
      if (file.type.startsWith('image/')) {
        setFilePreview(URL.createObjectURL(file));
      } else {
        setFilePreview('document');
      }
    }
  };

  const cancelFile = () => {
    setFileToUpload(null);
    setFilePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

const sendFileMessage = async () => {
  if (!fileToUpload) return;

  try {
    setUploading(true);

    const formData = new FormData();
    formData.append('media', fileToUpload); // ✅ CORRECT

    // ✅ STEP 1: upload file
    const { data } = await api.post('/api/message/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    // ✅ STEP 2: send message
    const res = await api.post('/api/message', {
      content: fileToUpload.name,
      chatId: selectedChat._id,
      mediaUrl: data.mediaUrl, // ✅ NOW CORRECT
    });

    socket.emit('new message', res.data);

    setMessages((prev) => [...(Array.isArray(prev) ? prev : []), res.data]);

    setFetchAgain(!fetchAgain);
    cancelFile();
  } catch (error) {
    console.log('Failed to send file', error);
  } finally {
    setUploading(false);
  }
};

  // const handleDeleteChat = async () => {
  //   try {
  //     await api.delete(`/api/chat/${selectedChat._id}`);

  //     setChats(chats.filter((chat) => chat._id !== selectedChat._id));

  //     setSelectedChat(null);
  //     setShowMenu(false);
  //   } catch (err) {
  //     console.error(err);
  //   }
  // };


 const handleDeleteChat = async () => {
  try {
    await api.delete(`/api/chat/${selectedChat._id}`);

    setChats((prev) =>
      prev.filter((chat) => chat._id !== selectedChat._id)
    );

    setSelectedChat(null);
    setMessages([]); // ✅ ADD
    setShowMenu(false);
  } catch (err) {
    console.error(err);
  }
};

  
  
  const handleLeaveGroup = async () => {
    try {
      await api.put(`/api/chat/group/remove-user`, {
        chatId: selectedChat._id,
        userId: user._id,
      });

      // 🔥 STEP 1: remove chat
      setChats((prev) =>
        prev.filter((chat) => chat._id !== selectedChat._id)
      );

      // 🔥 STEP 2: clear selected chat
      setSelectedChat(null);
       setMessages([]); // 🔥 ADD THIS
      // 🔥 STEP 3: force UI refresh (MOST IMPORTANT)
      setTimeout(() => {
        setFetchAgain((prev) => !prev);
      }, 0);

      setShowMenu(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleViewProfile = (e) => {
    if (e) e.stopPropagation();
    if (!selectedChat?.isGroupChat) {
      setProfileUserId(getSender(user, selectedChat.users)._id);
    }
    setProfileModalOpen(true);
    setShowMenu(false);
  };

  const sendMessage = async (e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      if (fileToUpload) {
        await sendFileMessage();
        return;
      }
      if (!newMessage) return;
      socket.emit('stop typing', selectedChat._id);
      try {
        const { data } = await api.post('/api/message', {
          content: newMessage,
          chatId: selectedChat._id,
        });

        setNewMessage('');
        socket.emit('new message', data);
setMessages((prev) => [...(Array.isArray(prev) ? prev : []), data]);
        setFetchAgain(!fetchAgain);
      } catch (error) {
        console.log('Failed to send the Message');
      }
    }
  };

  useEffect(() => {
    socket = io(ENDPOINT);
    socket.emit('setup', user);
    socket.on('connected', () => setSocketConnected(true));
    socket.on('typing', () => setIsTyping(true));
    socket.on('stop typing', () => setIsTyping(false));

    return () => socket.disconnect();
  }, [user]);

  useEffect(() => {
    if (!selectedChat) {
  setMessages([]);   // 🔥 MUST ADD
  return;
}
    fetchMessages();
    setSearchQuery('');
    setShowSearch(false);
    selectedChatCompare = selectedChat;
  }, [selectedChat]);

  useEffect(() => {
    if (!showSearch) {
      if (selectedChat && searchQuery) fetchMessages();
      setSearchQuery('');
      return;
    }
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery) {
        try {
          const { data } = await api.get(`/api/message/search?chatId=${selectedChat._id}&query=${searchQuery}`);
setMessages(Array.isArray(data) ? data : []);        } catch (error) {
          console.log('Failed to search');
        }
      } else {
        fetchMessages();
      }
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, showSearch]);

  

  useEffect(() => {
    socket.on('message recieved', (newMessageReceived) => {
      if (!selectedChatCompare || !selectedChatCompare._id) return;

      if (selectedChatCompare._id !== newMessageReceived.chat._id) {
        if (!notifications.includes(newMessageReceived)) {
          setNotifications((prev) => [newMessageReceived, ...prev]);
          setFetchAgain((prev) => !prev);
        }
      } else {
        setMessages((prev) => [...prev, newMessageReceived]);
      }
    });

    return () => {
      socket.off('message recieved');
    };
  }, [notifications, setFetchAgain]);

  const typingHandler = (e) => {
    setNewMessage(e.target.value);

    if (!socketConnected) return;

    if (!typing) {
      setTyping(true);
      socket.emit('typing', selectedChat._id);
    }
    let lastTypingTime = new Date().getTime();
    var timerLength = 3000;
    setTimeout(() => {
      var timeNow = new Date().getTime();
      var timeDiff = timeNow - lastTypingTime;
      if (timeDiff >= timerLength && typing) {
        socket.emit('stop typing', selectedChat._id);
        setTyping(false);
      }
    }, timerLength);
  };

  const onEmojiClick = (emojiObject) => {
    setNewMessage((prev) => prev + emojiObject.emoji);
  };

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  if (!selectedChat) {
    return (
      <div className="hidden md:flex flex-col items-center justify-center h-full w-full bg-background border-l border-border relative">
        {/* Background blobs for aesthetic */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
        <div className="z-10 flex flex-col items-center p-8 bg-secondary/30 backdrop-blur-md rounded-3xl border border-white/5">
          <div className="w-24 h-24 bg-blue-500/10 rounded-full flex items-center justify-center mb-6">
            <svg className="w-12 h-12 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" /></svg>
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">Welcome to ModernChat</h3>
          <p className="text-muted-foreground text-center max-w-sm">Select a conversation from the sidebar or start a new one to begin messaging.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${selectedChat ? 'flex' : 'hidden md:flex'} flex-col h-full w-full bg-background relative z-10`}>
      {/* Chat Background Pattern */}
      {/* <div className="absolute inset-0 opacity-[0.03] z-0" style={{ backgroundImage: 'radial-gradient(circle at center, white 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div> */}
      <div className="absolute inset-0 z-0 pointer-events-none"></div>
      {/* Header */}
<div className="flex items-center justify-between p-4 bg-secondary/80 backdrop-blur-md border-b border-border z-[100]">        <div className="flex items-center gap-4">
          <button onClick={() => setSelectedChat(null)} className="md:hidden text-foreground hover:bg-secondary p-2 rounded-full transition">
            <ArrowLeft size={20} />
          </button>

          <div className="flex items-center gap-3">
            <img
              onClick={() => {
                if (!selectedChat.isGroupChat) {
                  setProfileUserId(getSender(user, selectedChat?.users || [])?._id);
                  setProfileModalOpen(true);
                }
              }}
              src={!selectedChat.isGroupChat ? (getSender(user, selectedChat?.users || [])?.avatar || "https://ui-avatars.com/api/?name=User") : "https://icon-library.com/images/user-group-icon/user-group-icon-13.jpg"} alt="" className={`w-10 h-10 rounded-full object-cover ring-2 ring-primary/20 ${!selectedChat.isGroupChat ? 'cursor-pointer hover:opacity-80 transition' : ''}`}
            />
            <div className="flex flex-col">
              <span className="font-semibold text-sm sm:text-base">
                {!selectedChat.isGroupChat ? getSender(user, selectedChat.users).name : selectedChat.chatName.toUpperCase()}
              </span>
              {/* Could add last seen logic here */}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-muted-foreground relative z-[1000]">
          {showSearch ? (
            <div className="flex items-center bg-black/20 rounded-full px-3 py-1">
              <input autoFocus type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="bg-transparent text-sm text-white outline-none w-24 sm:w-32 placeholder-muted-foreground" placeholder="Search..." />
              <X size={16} onClick={() => setShowSearch(false)} className="cursor-pointer hover:text-white" />
            </div>
          ) : (
            <button onClick={() => setShowSearch(true)} className="p-2 hover:bg-white/10 rounded-full transition"><Search size={20} /></button>
          )}
          <div className="relative z-50">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
            >
              ⋮
            </button>

            {showMenu && (
              <div
  className="absolute right-0 mt-2 w-40 bg-white text-black rounded-lg shadow-lg z-[9999]"
  onMouseDown={(e) => e.stopPropagation()}
>
                {!selectedChat.isGroupChat && (
                  <button onClick={handleViewProfile} className="block w-full px-4 py-2 hover:bg-gray-100 text-left">View Profile</button>
                )}
                {selectedChat.isGroupChat ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLeaveGroup();
                    }}
                    className="block w-full px-4 py-2 hover:bg-red-100 text-left"
                  >
                    Leave Group
                  </button>
                ) : (
                  <button
                    onClick={async (e) => {
  e.preventDefault();
  e.stopPropagation();
  console.log("DELETE CLICKED");

  await handleDeleteChat();
}}
                    className="block w-full px-4 py-2 hover:bg-red-100 text-left cursor-pointer"
                  >
                    Delete Chat
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Messages Window */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 z-0 flex flex-col">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin"></div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {Array.isArray(messages) && messages.map((m, i) => {
const isMe = m?.sender?._id === user?._id;
              return (
                <div key={m._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} mb-1`}>
                  {!isMe && (
                    <img src={m.sender?.avatar || "https://ui-avatars.com/api/?name=User"} alt="avatar" className="w-6 h-6 rounded-full mt-auto mb-1 mr-2 opacity-80" />
                  )}
                  <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm shadow-sm ${isMe
                      ? 'bg-blue-600 text-white rounded-br-sm'
                      : 'bg-secondary text-foreground rounded-bl-sm border border-white/5'
                    }`}>
                    {/* Add Group Chat sender name functionality here if needed */}
                    {selectedChat?.isGroupChat && !isMe && (
  <span className="text-[10px] text-blue-400 font-bold mb-1 block">
    {m?.sender?.name}
  </span>
)}
                    {m.mediaUrl ? (
                      <div className="">
                        {m.mediaUrl.match(/\.(jpeg|jpg|gif|png)$/i) ? (
                          <img src={m.mediaUrl} alt="attachment" className="rounded-xl max-w-full sm:max-w-xs object-cover" />
                        ) : (
                          <a href={m.mediaUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 bg-black/20 p-2 rounded-xl hover:bg-black/30 transition text-blue-200">
                            <FileText size={20} />
                            <span className="truncate text-sm">{m.content || "Document"}</span>
                            <Download size={16} className="ml-auto" />
                          </a>
                        )}
                      </div>
                    ) : (
                      <p className="break-words leading-relaxed">{m.content}</p>
                    )}
                    <span className={`text-[10px] mt-1 block text-right ${isMe ? 'text-blue-200' : 'text-muted-foreground'}`}>
                      {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              )
            })}

            {isTyping ? (
              <div className="flex justify-start mb-1">
                <img src={getSender(user, selectedChat?.users || [])?.avatar || "https://ui-avatars.com/api/?name=User"} className="w-6 h-6 rounded-full mt-auto mb-1 mr-2 opacity-80" />
                <div className="bg-secondary text-foreground px-4 py-3 rounded-2xl rounded-bl-sm border border-white/5 flex gap-1 items-center h-10 w-16">
                  <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce"></span>
                </div>
              </div>
            ) : null}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* File Preview */}
      {filePreview && (
        <div className="mx-4 mb-2 p-3 bg-secondary/80 backdrop-blur-md rounded-xl border border-white/10 flex items-center justify-between z-20 shadow-lg relative">
          <div className="flex items-center gap-3">
            {filePreview === 'document' ? (
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-400"><File size={24} /></div>
            ) : (
              <img src={filePreview} alt="preview" className="w-12 h-12 rounded-lg object-cover" />
            )}
            <div className="max-w-[150px] sm:max-w-xs">
              <p className="text-sm text-white font-medium truncate">{fileToUpload?.name}</p>
              <p className="text-xs text-muted-foreground">{(fileToUpload?.size / 1024).toFixed(1)} KB</p>
            </div>
          </div>
          <button onClick={cancelFile} className="p-2 bg-black/20 rounded-full hover:bg-black/40 text-muted-foreground hover:text-white transition"><X size={18} /></button>
        </div>
      )}

      {/* Input Area */}
      <div className="p-3 sm:p-4 bg-secondary/50 backdrop-blur-xl border-t border-border z-20">
        {showEmoji && (
          <div className="absolute bottom-20 sm:bottom-24 left-4 z-50 animate-in slide-in-from-bottom-2 fade-in duration-200">
            <EmojiPicker onEmojiClick={onEmojiClick} theme="dark" />
          </div>
        )}
        <div className="flex items-center gap-2 bg-black/20 p-2 sm:p-2.5 rounded-2xl border border-white/10 ring-1 ring-transparent focus-within:ring-white/20 transition-all">
          <button onClick={() => setShowEmoji(!showEmoji)} className="p-2 text-muted-foreground hover:text-white transition rounded-full hover:bg-white/10">
            <Smile size={22} className={showEmoji ? 'text-blue-500' : ''} />
          </button>
          <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="image/*,.pdf,.doc,.docx" />
          <button onClick={() => fileInputRef.current?.click()} className="p-2 text-muted-foreground hover:text-white transition rounded-full hover:bg-white/10 hidden sm:block">
            <Paperclip size={20} />
          </button>
          <input
            type="text"
            placeholder="Type a message..."
            className="flex-1 bg-transparent border-none outline-none text-white placeholder-muted-foreground px-2 text-sm sm:text-base"
            value={newMessage}
            onChange={typingHandler}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                sendMessage(e);
                setShowEmoji(false);
              }
            }}
          />
          <button
            onClick={(e) => { sendMessage(e); setShowEmoji(false); }}
            disabled={(!newMessage.trim() && !fileToUpload) || uploading}
            className={`p-2.5 rounded-xl transition flex items-center justify-center ${(newMessage.trim() || fileToUpload) ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500' : 'bg-white/5 text-muted-foreground cursor-not-allowed'}`}
          >
            {uploading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} className={(newMessage.trim() || fileToUpload) ? 'translate-x-0.5 -translate-y-0.5' : ''} />}
          </button>
        </div>
      </div>
      <ProfileModal isOpen={profileModalOpen} onClose={() => setProfileModalOpen(false)} userId={profileUserId} />
    </div>
  );
};

export default ChatBox;
