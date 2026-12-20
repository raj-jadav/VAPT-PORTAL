import { create } from 'zustand';
import { User } from '../types';
import { mockCurrentUser } from '../mock/data';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<boolean>;
  logout: () => void;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
}

const STORAGE_KEY_TOKEN = 'vapt_auth_token';
const STORAGE_KEY_USER = 'vapt_auth_user';

export const useAuthStore = create<AuthState>((set) => {
  // Initialize from localStorage if present
  let initialUser: User | null = null;
  const initialToken = localStorage.getItem(STORAGE_KEY_TOKEN);
  const storedUserJson = localStorage.getItem(STORAGE_KEY_USER);

  if (storedUserJson) {
    try {
      initialUser = JSON.parse(storedUserJson);
    } catch {
      initialUser = null;
    }
  }

  // If nothing stored, default to mock logged in user for immediate seamless experience
  if (!initialToken && !initialUser) {
    initialUser = mockCurrentUser;
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(mockCurrentUser));
    localStorage.setItem(STORAGE_KEY_TOKEN, 'demo-jwt-token-active-session');
  }

  return {
    user: initialUser,
    token: initialToken || 'demo-jwt-token-active-session',
    isAuthenticated: true,
    isLoading: false,

    login: async (email: string, _password?: string) => {
      set({ isLoading: true });
      // Simulate authenticating
      await new Promise((resolve) => setTimeout(resolve, 800));

      const loggedUser: User = {
        ...mockCurrentUser,
        email: email || mockCurrentUser.email,
        username: email ? email.split('@')[0] : mockCurrentUser.username,
      };

      const token = 'jwt-token-' + Math.random().toString(36).substring(2);
      localStorage.setItem(STORAGE_KEY_TOKEN, token);
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(loggedUser));

      set({
        user: loggedUser,
        token: token,
        isAuthenticated: true,
        isLoading: false,
      });

      return true;
    },

    logout: () => {
      localStorage.removeItem(STORAGE_KEY_TOKEN);
      localStorage.removeItem(STORAGE_KEY_USER);
      set({
        user: null,
        token: null,
        isAuthenticated: false,
      });
    },

    setUser: (user) => {
      if (user) {
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEY_USER);
      }
      set({ user, isAuthenticated: !!user });
    },

    setToken: (token) => {
      if (token) {
        localStorage.setItem(STORAGE_KEY_TOKEN, token);
      } else {
        localStorage.removeItem(STORAGE_KEY_TOKEN);
      }
      set({ token, isAuthenticated: !!token });
    },
  };
});
