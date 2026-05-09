import { create } from 'zustand';

export const useChatStore = create((set) => ({
  selectedChat: null,
  setSelectedChat: (chat) => set({ selectedChat: chat }),
  chats: [],
  setChats: (chats) => set({ chats }),
  notifications: [],
  setNotifications: (notifications) => set({ notifications }),
  addNotification: (notification) => set((state) => ({ notifications: [notification, ...state.notifications] })),
  removeNotification: (chatId) => set((state) => ({
      notifications: state.notifications.filter((n) => n.chat._id !== chatId),
  })),
}));
