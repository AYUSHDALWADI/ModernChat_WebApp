import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('userInfo')) || null,
  setUser: (newUser) => {
    set((state) => {
      const updatedUser = state.user 
        ? { ...state.user, ...newUser, token: newUser?.token || state.user.token }
        : newUser;
      localStorage.setItem('userInfo', JSON.stringify(updatedUser));
      return { user: updatedUser };
    });
  },
  logout: () => {
    localStorage.removeItem('userInfo');
    set({ user: null });
  },
}));
