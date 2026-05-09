    import React, { useState } from 'react';
    import { useAuthStore } from '../store/authStore';
    import { useChatStore } from '../store/chatStore';
    import api from '../api/axios';
    import { X, Search, Loader2 } from 'lucide-react';

    const GroupChatModal = ({ isOpen, onClose, fetchAgain, setFetchAgain }) => {
      const [groupChatName, setGroupChatName] = useState('');
      const [selectedUsers, setSelectedUsers] = useState([]);
      const [search, setSearch] = useState('');
      const [searchResult, setSearchResult] = useState([]);
      const [loading, setLoading] = useState(false);
      const [submitting, setSubmitting] = useState(false);

      const { chats, setChats } = useChatStore();

      const handleSearch = async (query) => {
        setSearch(query);
        if (!query) {
          setSearchResult([]);
          return;
        }
        try {
          setLoading(true);
          const { data } = await api.get(`/api/user?search=${query}`);
          setSearchResult(data);
        } catch (error) {
          console.log('Failed to Load the Search Results');
        } finally {
          setLoading(false);
        }
      };

      const handleGroup = (userToAdd) => {
        if (selectedUsers.includes(userToAdd)) {
          // User already added warning
          return;
        }
        setSelectedUsers([...selectedUsers, userToAdd]);
      };

      const handleDelete = (delUser) => {
        setSelectedUsers(selectedUsers.filter((sel) => sel._id !== delUser._id));
      };

      const handleSubmit = async () => {
        if (!groupChatName || !selectedUsers) {
          // Please fill all the fields
          return;
        }
        try {
          setSubmitting(true);
          const { data } = await api.post(`/api/chat/group`, {
            chatName: groupChatName,
            users: selectedUsers.map((u) => u._id),
          });
          setChats([data, ...chats]);
          if (setFetchAgain) setFetchAgain(!fetchAgain);
          onClose();
          setGroupChatName('');
          setSelectedUsers([]);
          setSearch('');
          setSearchResult([]);
        } catch (error) {
          console.log('Failed to Create the Chat');
        } finally {
          setSubmitting(false);
        }
      };

      if (!isOpen) return null;

      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-secondary/90 w-full max-w-md rounded-2xl border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-4 border-b border-border flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Create Group Chat</h2>
              <button onClick={onClose} className="text-muted-foreground hover:text-white transition">
                <X size={20} />
              </button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto space-y-4">
              <div>
                <input
                  type="text"
                  placeholder="Chat Name"
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-sm text-white placeholder-muted-foreground focus:outline-none focus:border-blue-500"
                  value={groupChatName}
                  onChange={(e) => setGroupChatName(e.target.value)}
                />
              </div>
              <div>
                <input
                  type="text"
                  placeholder="Add Users eg: John, Piyush"
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-sm text-white placeholder-muted-foreground focus:outline-none focus:border-blue-500"
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedUsers.map((u) => (
                  <span key={u._id} className="flex items-center gap-1 bg-blue-600/20 text-blue-400 px-2 py-1 rounded-lg text-xs font-semibold border border-blue-500/30">
                    {u.name}
                    <X size={14} className="cursor-pointer ml-1 hover:text-red-400" onClick={() => handleDelete(u)} />
                  </span>
                ))}
              </div>

              <div className="space-y-1">
                {loading ? (
                  <div className="flex justify-center p-3">
                    <Loader2 className="animate-spin text-blue-500" size={24} />
                  </div>
                ) : (
                  searchResult?.slice(0, 4).map((user) => (
                    <div
                      key={user._id}
                      onClick={() => handleGroup(user)}
                      className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 cursor-pointer transition border border-transparent hover:border-white/5"
                    >
                      <img src={user.avatar || "https://ui-avatars.com/api/?name=User"} alt={user.name} className="w-8 h-8 rounded-full" />
                      <div>
                        <p className="text-sm font-medium text-white">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="p-4 border-t border-border flex justify-end gap-3 bg-black/20">
              <button onClick={onClose} className="px-4 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:text-white hover:bg-white/5 transition">
                Cancel
              </button>
              <button onClick={handleSubmit} disabled={submitting} className="flex items-center justify-center bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-lg shadow-blue-900/20 transition disabled:opacity-50">
                {submitting ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
                Create Chat
              </button>
            </div>
          </div>
        </div>
      );
    };

    export default GroupChatModal;
