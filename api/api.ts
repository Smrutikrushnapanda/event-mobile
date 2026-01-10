import axios from 'axios';

const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');

console.log('🌐 API Base URL:', API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// ============================================
// REGISTRATION TYPES & APIs
// ============================================
export interface CreateRegistrationData {
  name: string;
  village: string;
  gp: string;
  district: string;
  block: string;
  mobile: string;
  aadhaarOrId: string;
  category: string;
  photo?: any;
}

export interface RegistrationResponse {
  id: string;
  qrCode: string;
  name: string;
  village: string;
  gp: string;
  district: string;
  block: string;
  mobile: string;
  aadhaarOrId: string;
  category: string;
  photoUrl?: string;
  createdAt: string;
  // ✅ Add check-in history
  hasCheckedIn?: {
    entry?: boolean;
    lunch?: boolean;
    dinner?: boolean;
    session?: boolean;
  };
}

export const registrationApi = {
  create: async (data: CreateRegistrationData): Promise<RegistrationResponse> => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('village', data.village);
    formData.append('gp', data.gp);
    formData.append('district', data.district);
    formData.append('block', data.block);
    formData.append('mobile', data.mobile);
    formData.append('aadhaarOrId', data.aadhaarOrId);
    formData.append('category', data.category);
    
    if (data.photo) {
      formData.append('photo', {
        uri: data.photo.uri,
        type: data.photo.type || 'image/jpeg',
        name: data.photo.fileName || 'photo.jpg',
      } as any);
    }

    const response = await axios.post(
      `${API_BASE_URL}/registrations`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  getAll: async (): Promise<RegistrationResponse[]> => {
    const response = await api.get('/registrations');
    return response.data;
  },

  getByQrCode: async (qrCode: string): Promise<RegistrationResponse> => {
    const response = await api.get(`/registrations/qr/${qrCode}`);
    return response.data;
  },

  getById: async (id: string): Promise<RegistrationResponse> => {
    const response = await api.get(`/registrations/${id}`);
    return response.data;
  },

  checkAadhaar: async (aadhaarOrId: string) => {
    const response = await api.post('/registrations/check-aadhaar', { aadhaarOrId });
    return response.data;
  },
};

// ============================================
// VOLUNTEER TYPES & APIs
// ============================================
export interface CreateVolunteerData {
  name: string;
  mobile: string;
  email: string;
  age: number;
  gender: string;
  district: string;
  block: string;
  address: string;
  department: string;
  experience: string;
  password: string;
  photo?: any;
}

export interface LoginVolunteerData {
  mobile: string;
  password: string;
}

export interface VolunteerResponse {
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

export interface LoginResponse {
  accessToken: string;
  volunteer: VolunteerResponse;
}

export const volunteerApi = {
  register: async (data: CreateVolunteerData): Promise<VolunteerResponse> => {
    console.log('📤 Sending volunteer registration to:', API_BASE_URL);
    
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('mobile', data.mobile);
    formData.append('email', data.email);
    formData.append('age', data.age.toString());
    formData.append('gender', data.gender);
    formData.append('district', data.district);
    formData.append('block', data.block);
    formData.append('address', data.address);
    formData.append('department', data.department);
    formData.append('experience', data.experience);
    formData.append('password', data.password);
    
    if (data.photo) {
      formData.append('photo', {
        uri: data.photo.uri,
        type: data.photo.type || 'image/jpeg',
        name: data.photo.fileName || 'photo.jpg',
      } as any);
    }

    console.log('📝 FormData prepared, making POST request...');

    try {
      const response = await axios.post(
        `${API_BASE_URL}/volunteers`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          timeout: 30000,
        }
      );
      console.log('✅ Registration successful:', response.status);
      return response.data;
    } catch (error: any) {
      console.error('❌ Registration failed:');
      console.error('Error message:', error.message);
      console.error('Error response:', error.response?.data);
      throw error;
    }
  },

  login: async (data: LoginVolunteerData): Promise<LoginResponse> => {
    console.log('🔐 Logging in volunteer:', data.mobile);
    try {
      const response = await api.post('/volunteers/login', data);
      console.log('✅ Login successful, token received');
      return response.data;
    } catch (error: any) {
      console.error('❌ Login failed:', error.message);
      console.error('Error response:', error.response?.data);
      throw error;
    }
  },

  logout: async (): Promise<void> => {
    console.log('🚪 Logging out...');
    return Promise.resolve();
  },

  getMe: async (token: string): Promise<VolunteerResponse> => {
    const response = await api.get('/volunteers/me', {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return response.data;
  },

  getAll: async (status?: string): Promise<VolunteerResponse[]> => {
    const url = status ? `/volunteers?status=${status}` : '/volunteers';
    const response = await api.get(url);
    return response.data;
  },

  getById: async (id: string): Promise<VolunteerResponse> => {
    const response = await api.get(`/volunteers/${id}`);
    return response.data;
  },

  approve: async (id: string, approvedBy: string, assignedRole?: string): Promise<VolunteerResponse> => {
    const response = await api.post(`/volunteers/${id}/approve`, {
      approvedBy,
      assignedRole,
    });
    return response.data;
  },

  reject: async (id: string, rejectedBy: string, reason?: string): Promise<VolunteerResponse> => {
    const response = await api.post(`/volunteers/${id}/reject`, {
      rejectedBy,
      reason,
    });
    return response.data;
  },
};

// ============================================
// SCAN APIs
// ============================================
export const scanApi = {
  getByQr: async (qrCode: string): Promise<RegistrationResponse> => {
    const response = await api.get(`/registrations/qr/${qrCode}`);
    return response.data;
  },

  // ✅ NEW: Ultra-fast check-in endpoint (1-2ms response)
  fastCheckIn: async (qrCode: string, data: { type: string; scannedBy?: string; wasDelegate?: boolean }) => {
    const response = await api.post(`/registrations/fast-checkin/${qrCode}`, data);
    return response.data;
  },

  // ⚠️ OLD: Keeping for backward compatibility (but use fastCheckIn instead!)
  checkIn: async (qrCode: string, data: { type: string; scannedBy?: string }) => {
    const response = await api.post(`/registrations/checkin/${qrCode}`, data);
    return response.data;
  },

  distributeKit: async (qrCode: string) => {
    const response = await api.post(`/registrations/distribute-kit/${qrCode}`);
    return response.data;
  },

  // ✅ NEW: Health check
  healthCheck: async () => {
    const response = await api.get('/registrations/admin/health');
    return response.data;
  },

  // ✅ NEW: Pre-load cache
  preloadCache: async () => {
    const response = await api.post('/registrations/admin/preload-cache');
    return response.data;
  },

  // ✅ NEW: Get statistics
  getStatistics: async (includeBlockWise = false) => {
    const url = includeBlockWise ? '/registrations/statistics?includeBlockWise=true' : '/registrations/statistics';
    const response = await api.get(url);
    return response.data;
  },
};

export default api;