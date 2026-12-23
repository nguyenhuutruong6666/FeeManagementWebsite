import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Access token is kept strictly in memory (NOT in localStorage) to mitigate XSS token theft.
// Session persistence across reloads relies on the HttpOnly refreshToken cookie.
const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      setAuth: (user, token) => set({ user, token, isAuthenticated: true }),

      setToken: (token) => set({ token }),

      updateUser: (user) => set((state) => ({ user: { ...state.user, ...user } })),

      logout: () => set({ user: null, token: null, isAuthenticated: false }),
    }),
    {
      name: 'auth-storage',
      // Only persist non-sensitive display metadata; never persist JWT tokens
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;
