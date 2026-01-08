import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Volunteer {
  id: string;
  name: string;
  mobile: string;
  email: string;
  age: number;
  gender: string;
  district: string;
  block: string;
  address: string;
  photoUrl?: string;
  department: string;
  experience: string;
  status: string;
  assignedRole?: string;
  approvedAt?: string;
  approvedBy?: string;
  createdAt: string;
}

interface AuthState {
  accessToken: string | null;
  volunteer: Volunteer | null;
  isAuthenticated: boolean;
  
  // Actions
  setAuth: (token: string, volunteer: Volunteer) => void;
  logout: () => void;
  updateVolunteer: (volunteer: Volunteer) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      volunteer: null,
      isAuthenticated: false,

      // ✅ Set authentication data
      setAuth: (token: string, volunteer: Volunteer) => {
        set({
          accessToken: token,
          volunteer: volunteer,
          isAuthenticated: true,
        });
      },

      // ✅ Logout
      logout: () => {
        set({
          accessToken: null,
          volunteer: null,
          isAuthenticated: false,
        });
      },

      // ✅ Update volunteer data
      updateVolunteer: (volunteer: Volunteer) => {
        set({ volunteer });
      },
    }),
    {
      name: 'auth-storage', // Storage key
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);