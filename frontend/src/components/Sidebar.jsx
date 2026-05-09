import React, { useEffect, useState } from 'react';
import { useChatStore } from '../store/chatStore';
import { useAuthStore } from '../store/authStore';
import api from '../api/axios';
import { Search, Plus, User, LogOut, Loader2 } from 'lucide-react';
import { getSender } from '../config/ChatLogics';
import GroupChatModal from './GroupChatModal';
import ProfileModal from './ProfileModal';


const Sidebar = ({ fetchAgain }) => {
  
  
  const [search, setSearch] = useState('');
  const [searchResult, setSearchResult] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  
  const { user, logout } = useAuthStore();
  const { selectedChat, setSelectedChat, chats, setChats } = useChatStore();
  console.log("CHATS TYPE:", typeof chats, chats); 
  const handleSearch = async () => {
    if (!search) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/api/user?search=${search}`);
      setSearchResult(data);
    } catch (error) {
      console.log('Error fetching search results');
    } finally {
      setLoading(false);
    }
  };

  const accessChat = async (userId) => {
    try {
      const { data } = await api.post('/api/chat', { userId });
if (Array.isArray(chats) && !chats.find((c) => c._id === data._id)) {
  setChats([data, ...chats]);
}
      setSelectedChat(data);
      setSearch('');
      setSearchResult([]);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchChats = async () => {
    try {
     const { data } = await api.get('/api/chat');

if (Array.isArray(data)) {
  setChats(data);
} else if (Array.isArray(data.chats)) {
  setChats(data.chats);
} else {
  setChats([]);
}
    } catch (error) {
      console.log('Error fetching chats');
    }
  };

  useEffect(() => {
    fetchChats();
    // eslint-disable-next-line
  }, [fetchAgain]);

  return (
    <div className={`${selectedChat ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-80 lg:w-96 border-r border-border bg-secondary/20 transition-all h-full`}>
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div onClick={() => setShowProfile(true)} className="flex items-center gap-3 cursor-pointer hover:bg-secondary/30 p-1 -ml-1 rounded-xl transition">
          <img src={user.avatar || "https://ui-avatars.com/api/?name=User"} alt={user.name} className="w-10 h-10 rounded-full object-cover ring-2 ring-primary/20" />
          <div className="flex flex-col">
            <span className="font-semibold text-sm">{user.name}</span>
            <span className="text-xs text-green-500 font-medium">Online</span>
          </div>
        </div>
        <button onClick={logout} className="p-2 bg-secondary/50 rounded-lg hover:bg-secondary transition text-muted-foreground hover:text-red-500">
          <LogOut size={18} />
        </button>
      </div>

      {/* Search Bar */}
      <div className="p-4 border-b border-border space-y-3">
        <div className="relative">
          <input
            type="text"
            placeholder="Search users..."
            className="w-full bg-secondary/50 border border-border text-sm rounded-xl pl-10 pr-4 py-2.5 outline-none focus:ring-1 focus:ring-blue-500 transition placeholder-muted-foreground"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Search className="absolute left-3 top-2.5 text-muted-foreground w-5 h-5 cursor-pointer" onClick={handleSearch} />
        </div>
        
        <button onClick={() => setIsModalOpen(true)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600/10 text-blue-500 py-2.5 text-sm font-semibold hover:bg-blue-600/20 transition">
          <Plus size={18} />
          Create Group Chat
        </button>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-2 space-y-1">
        {loading ? (
          <div className="flex justify-center p-4">
             <Loader2 className="animate-spin text-blue-500" />
          </div>
        ) : searchResult.length > 0 ? (
          // Render search results
          searchResult.map((u) => (
             <div key={u._id} onClick={() => accessChat(u._id)} className="flex items-center gap-3 p-3 rounded-xl hover:bg-secondary/50 cursor-pointer transition">
                <img src={u.avatar || "https://ui-avatars.com/api/?name=User"} alt={u.name} className="w-24 h-24 rounded-full object-cover border-4 border-white" />
                <div className="flex flex-col flex-1 truncate">
                  <span className="text-sm font-medium truncate">{u.name}</span>
                  <span className="text-xs text-muted-foreground truncate">{u.email}</span>
                </div>
             </div>
          ))
        ) : Array.isArray(chats) && chats.length > 0 ? (
          // Render existing chats
          chats.map((chat) => (
            <div
              onClick={() => setSelectedChat(chat)}
              key={chat._id}
              className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition ${selectedChat?._id === chat._id ? 'bg-blue-600 border border-blue-500/50 shadow-md shadow-blue-900/20' : 'hover:bg-secondary/50 border border-transparent'}`}
            >
              <div className="relative">
                 <img src={!chat.isGroupChat ? getSender(user, chat.users).avatar : "https://icon-library.com/images/user-group-icon/user-group-icon-13.jpg"} alt="avatar" className="w-12 h-12 rounded-full object-cover bg-black/20" />
                 {/* Online indicator dot for 1on1 chats could be placed here */}
              </div>
              <div className="flex flex-col flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-0.5">
                    <span className={`text-sm font-semibold truncate ${selectedChat?._id === chat._id ? 'text-white' : 'text-foreground'}`}>
                        {!chat.isGroupChat ? getSender(user, chat.users).name : chat.chatName}
                    </span>
                    {chat.latestMessage && (
                        <span className={`text-[10px] whitespace-nowrap ${selectedChat?._id === chat._id ? 'text-blue-100' : 'text-muted-foreground'}`}>
                           {new Date(chat.latestMessage.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                    )}
                </div>
                <div className="flex justify-between items-center">
                    <span className={`text-xs truncate max-w-[180px] ${selectedChat?._id === chat._id ? 'text-blue-100' : 'text-muted-foreground'}`}>
                        {chat.latestMessage ? (
                             <span className="mr-1 font-medium">{chat.latestMessage.sender._id === user._id ? "You: " : chat.latestMessage.sender.name.split(" ")[0] + ": "}</span>
                        ) : null}
                        {chat.latestMessage ? (chat.latestMessage.content || "Media Attachment") : "Say Hi 👋"}
                    </span>
                </div>
              </div>
            </div>
          ))
        ) : (
             <div className="text-center p-4 text-sm text-muted-foreground mt-10">
                 No conversations yet.
             </div>
        )}
      </div>

      <GroupChatModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} fetchAgain={fetchAgain} />
      <ProfileModal isOpen={showProfile} onClose={() => setShowProfile(false)} userId={user._id} />
    </div>
  );
};

export default Sidebar;
