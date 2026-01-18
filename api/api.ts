import axios from 'axios';

// ✅ Use EXPO_PUBLIC_API_URL for mobile
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000';

console.log('📡 API Base URL:', API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log('====================================');
    console.log('📤 API REQUEST');
    console.log('====================================');
    console.log('Method:', config.method?.toUpperCase());
    console.log('URL:', config.url);
    console.log('Full URL:', `${config.baseURL}${config.url}`);
    console.log('Data:', JSON.stringify(config.data, null, 2));
    console.log('====================================');
    return config;
  },
  (error) => {
    console.error('❌ Request Setup Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for logging
api.interceptors.response.use(
  (response) => {
    console.log('====================================');
    console.log('📥 API RESPONSE');
    console.log('====================================');
    console.log('Status:', response.status);
    console.log('Data:', JSON.stringify(response.data, null, 2));
    console.log('====================================');
    return response;
  },
  (error) => {
    console.error('====================================');
    console.error('❌ API ERROR');
    console.error('====================================');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
      console.error('Headers:', error.response.headers);
    } else if (error.request) {
      console.error('No Response Received');
      console.error('Request:', error.request);
    } else {
      console.error('Error:', error.message);
    }
    console.error('====================================');
    return Promise.reject(error);
  }
);

// ============================================
// TYPES
// ============================================

export interface UniversalCheckInResponse {
  success: boolean;
  message: string;
  type?: 'farmer' | 'guest';
  attendeeType?: 'FARMER' | 'GUEST';
  alreadyCheckedIn?: boolean;
  data?: {
    id: string;
    name: string;
    mobile?: string;
    category?: string;
    village?: string;
    gp?: string;
    block?: string;
    district?: string;
    photoUrl?: string;
    qrCode?: string;
    isAssigned?: boolean;
    sequenceNumber?: number;
    behalfName?: string | null;
    behalfMobile?: string | null;
    behalfGender?: string | null;
    isBehalfAttending?: boolean;
    hasCheckedIn?: {
      entry: boolean;
      lunch: boolean;
      dinner: boolean;
      session: boolean;
    };
    todaysCheckIns?: Array<{
      id: string;
      type: 'entry' | 'lunch' | 'dinner' | 'session';
      scannedAt: string;
      scannedBy: string;
      wasBehalf: boolean;
      wasEdited: boolean;
      originalType?: string;
    }>;
  };
}

export interface CheckInRequest {
  type: 'entry' | 'lunch' | 'dinner' | 'session';
  scannedBy: string;
  wasBehalf?: boolean;
  behalfName?: string;
  behalfMobile?: string;
  behalfGender?: 'male' | 'female' | 'others';
}

export interface BehalfPersonData {
  behalfName: string;
  behalfMobile: string;
  behalfGender: 'male' | 'female' | 'others';
}

// ============================================
// SCAN API (UNIVERSAL CHECK-IN)
// ============================================

export const scanApi = {
  /**
   * Lookup attendee details by QR code
   * This retrieves information without creating a check-in record
   */
  universalLookup: async (qrCode: string): Promise<UniversalCheckInResponse> => {
    try {
      console.log('🔍 Universal Lookup:', qrCode);
      
      const cleanQrCode = qrCode.trim().toUpperCase();
      
      if (!cleanQrCode) {
        throw new Error('QR code is empty');
      }
      
      console.log('✅ Clean QR Code:', cleanQrCode);
      
      const response = await api.post(`/universal-checkin/${cleanQrCode}/lookup`);
      
      console.log('✅ Lookup successful:', response.data);
      
      return response.data;
    } catch (error: any) {
      console.error('❌ Universal Lookup Error:', error);
      
      if (error.response) {
        const errorMessage = error.response.data?.message || 'Lookup failed';
        console.error('Server Error:', errorMessage);
        throw new Error(errorMessage);
      } else if (error.request) {
        console.error('Network Error - No response from server');
        throw new Error('Cannot connect to server. Please check:\n1. Backend is running\n2. Device is on same network\n3. API URL is correct');
      } else {
        console.error('Request Error:', error.message);
        throw new Error(error.message || 'Failed to lookup QR code');
      }
    }
  },

  /**
   * Check-in attendee for a specific activity
   * Creates a check-in record in the database
   * @param qrCode - QR code to check in
   * @param data - Check-in data including behalf person info if applicable
   */
  universalCheckIn: async (
    qrCode: string, 
    data: CheckInRequest
  ): Promise<UniversalCheckInResponse> => {
    try {
      console.log('====================================');
      console.log('📝 UNIVERSAL CHECK-IN');
      console.log('====================================');
      console.log('QR Code:', qrCode);
      console.log('Activity:', data.type);
      console.log('Scanned By:', data.scannedBy);
      console.log('Was Behalf:', data.wasBehalf);
      if (data.wasBehalf) {
        console.log('Behalf Name:', data.behalfName);
        console.log('Behalf Mobile:', data.behalfMobile);
        console.log('Behalf Gender:', data.behalfGender);
      }
      console.log('====================================');
      
      const cleanQrCode = qrCode.trim().toUpperCase();
      
      if (!cleanQrCode) {
        throw new Error('QR code is empty');
      }
      
      console.log('✅ Clean QR Code:', cleanQrCode);
      
      // Validate activity type
      const validTypes = ['entry', 'lunch', 'dinner', 'session'];
      if (!validTypes.includes(data.type)) {
        throw new Error(`Invalid activity type: ${data.type}`);
      }
      
      // ✅ Validate behalf data if wasBehalf is true
      if (data.wasBehalf) {
        if (!data.behalfName || !data.behalfMobile || !data.behalfGender) {
          throw new Error('behalfName, behalfMobile, and behalfGender are required when wasBehalf is true');
        }
        
        if (!['male', 'female', 'others'].includes(data.behalfGender)) {
          throw new Error('behalfGender must be: male, female, or others');
        }
      }
      
      // ✅ Prepare request body
      const requestBody: CheckInRequest = {
        type: data.type,
        scannedBy: data.scannedBy || 'Volunteer',
        wasBehalf: data.wasBehalf || false,
      };
      
      // ✅ Add behalf data if checking in on behalf
      if (data.wasBehalf && data.behalfName && data.behalfMobile && data.behalfGender) {
        requestBody.behalfName = data.behalfName;
        requestBody.behalfMobile = data.behalfMobile;
        requestBody.behalfGender = data.behalfGender;
      }
      
      console.log('📤 Request Body:', JSON.stringify(requestBody, null, 2));
      console.log('🌐 Full URL:', `${API_BASE_URL}/universal-checkin/${cleanQrCode}`);
      
      const response = await api.post(`/universal-checkin/${cleanQrCode}`, requestBody);
      
      console.log('====================================');
      console.log('✅ CHECK-IN SUCCESSFUL');
      console.log('====================================');
      console.log('Response:', JSON.stringify(response.data, null, 2));
      console.log('====================================');
      
      return response.data;
    } catch (error: any) {
      console.error('====================================');
      console.error('❌ UNIVERSAL CHECK-IN ERROR');
      console.error('====================================');
      console.error('Error:', error);
      
      if (error.response) {
        console.error('Status Code:', error.response.status);
        console.error('Response Data:', JSON.stringify(error.response.data, null, 2));
        console.error('Response Headers:', error.response.headers);
        
        const errorMessage = error.response.data?.message || 'Check-in failed';
        console.error('Error Message:', errorMessage);
        console.error('====================================');
        
        return {
          success: false,
          message: errorMessage,
          alreadyCheckedIn: error.response.data?.alreadyCheckedIn || false,
        };
      } else if (error.request) {
        console.error('Network Error - No response received');
        console.error('Request Details:', error.request);
        console.error('====================================');
        throw new Error('Cannot connect to server. Please check:\n1. Backend is running\n2. Device is on same network\n3. API URL is correct');
      } else {
        console.error('Request Setup Error:', error.message);
        console.error('====================================');
        throw new Error(error.message || 'Failed to check-in');
      }
    }
  },

  editCheckIn: async (
    checkInId: string,
    newType: 'lunch' | 'dinner' | 'session',
    editedBy: string
  ): Promise<any> => {
    try {
      console.log('====================================');
      console.log('✏️ EDIT CHECK-IN');
      console.log('====================================');
      console.log('Check-in ID:', checkInId);
      console.log('New Type:', newType);
      console.log('Edited By:', editedBy);
      console.log('====================================');

      const response = await api.patch(
        `/universal-checkin/check-in/${checkInId}/edit`,
        {
          newType,
          editedBy,
        }
      );

      console.log('====================================');
      console.log('✅ EDIT SUCCESSFUL');
      console.log('====================================');
      console.log('Response:', JSON.stringify(response.data, null, 2));
      console.log('====================================');

      return response.data;
    } catch (error: any) {
      console.error('====================================');
      console.error('❌ EDIT CHECK-IN ERROR');
      console.error('====================================');
      console.error('Error:', error);

      if (error.response) {
        console.error('Status Code:', error.response.status);
        console.error('Response Data:', JSON.stringify(error.response.data, null, 2));
        
        const errorMessage = error.response.data?.message || 'Edit failed';
        console.error('Error Message:', errorMessage);
        console.error('====================================');
        throw new Error(errorMessage);
      } else if (error.request) {
        console.error('Network Error - No response received');
        console.error('====================================');
        throw new Error('Cannot connect to server');
      } else {
        console.error('Request Setup Error:', error.message);
        console.error('====================================');
        throw new Error(error.message || 'Failed to edit check-in');
      }
    }
  },
};

// ============================================
// REGISTRATION API
// ============================================

export const registrationApi = {
  /**
   * Add behalf person to a farmer's registration
   */
  addBehalf: async (
    registrationId: string,
    data: BehalfPersonData
  ): Promise<any> => {
    try {
      console.log('📝 Adding Behalf Person');
      console.log('Registration ID:', registrationId);
      console.log('Behalf Data:', data);
      
      const response = await api.post(
        `/registrations/${registrationId}/delegate`,
        data
      );
      
      console.log('✅ Behalf person added successfully');
      return response.data;
    } catch (error: any) {
      console.error('❌ Add Behalf Error:', error);
      
      if (error.response) {
        const errorMessage = error.response.data?.message || 'Failed to add behalf person';
        throw new Error(errorMessage);
      } else if (error.request) {
        throw new Error('Cannot connect to server');
      } else {
        throw new Error(error.message || 'Failed to add behalf person');
      }
    }
  },

  /**
   * Get registration by QR code
   */
  getByQrCode: async (qrCode: string): Promise<any> => {
    try {
      const cleanQrCode = qrCode.trim().toUpperCase();
      const response = await api.get(`/registrations/qr/${cleanQrCode}`);
      return response.data;
    } catch (error: any) {
      console.error('❌ Get Registration Error:', error);
      throw new Error(error.response?.data?.message || 'Failed to get registration');
    }
  },

  /**
   * Check if Aadhaar exists
   */
  checkAadhaar: async (aadhaarOrId: string): Promise<any> => {
    try {
      const response = await api.post('/registrations/check-aadhaar', {
        aadhaarOrId,
      });
      return response.data;
    } catch (error: any) {
      console.error('❌ Check Aadhaar Error:', error);
      throw new Error(error.response?.data?.message || 'Failed to check Aadhaar');
    }
  },
};

// ============================================
// VOLUNTEER API
// ============================================

export interface Volunteer {
  id: string;
  name: string;
  mobile: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected';
  assignedRole: string | null;
}

export interface LoginCredentials {
  mobile: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  volunteer: Volunteer;
}

export const volunteerApi = {
  /**
   * Volunteer login
   */
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    try {
      console.log('🔐 Volunteer Login');
      console.log('Mobile:', credentials.mobile);
      
      const response = await api.post('/volunteers/login', credentials);
      
      console.log('✅ Login successful');
      return response.data;
    } catch (error: any) {
      console.error('❌ Login Error:', error);
      
      if (error.response) {
        const errorMessage = error.response.data?.message || 'Login failed';
        throw new Error(errorMessage);
      } else if (error.request) {
        throw new Error('Cannot connect to server');
      } else {
        throw new Error(error.message || 'Login failed');
      }
    }
  },

  /**
   * Get current volunteer profile
   */
  getProfile: async (token: string): Promise<Volunteer> => {
    try {
      const response = await api.get('/volunteers/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error: any) {
      console.error('❌ Get Profile Error:', error);
      throw new Error(error.response?.data?.message || 'Failed to get profile');
    }
  },
};

// ============================================
// EXPORT DEFAULT API
// ============================================

export default api;

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Test API connection
 */
export const testConnection = async (): Promise<boolean> => {
  try {
    console.log('🧪 Testing API Connection...');
    console.log('API URL:', API_BASE_URL);
    
    const response = await api.get('/registrations/admin/health');
    
    console.log('✅ Connection Test Success:', response.data);
    return true;
  } catch (error: any) {
    console.error('❌ Connection Test Failed:', error);
    return false;
  }
};

/**
 * Get API configuration
 */
export const getApiConfig = () => {
  return {
    baseURL: API_BASE_URL,
    timeout: 30000,
  };
};