import type { Category, Expense, Budget, BudgetAlert, MonthlyAnalytics, CategoryAnalytics, TrendData, AIInsight } from '../types';

// API Service for AIMEX Backend

const API_BASE_URL = ""; // Proxied to backend via Vite config

// Enable demo mode when backend is not available
const DEMO_MODE = false; // Set to false when connecting to real backend

interface AuthResponse {
  token: string;
  userId: string;
  email: string;
}

// Get auth token from localStorage
const getAuthToken = (): string | null => {
  return localStorage.getItem("authToken");
};

// Get userId from localStorage
const getUserId = (): string | null => {
  return localStorage.getItem("userId");
};

// API request helper with authentication
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAuthToken();

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    // Handle empty response body for DELETE requests
    if (response.status === 204 || response.headers.get('Content-Length') === '0') {
      return Promise.resolve(null as T);
    }

    return response.json();
  } catch (error) {
    if (DEMO_MODE) {
      console.warn('Backend not available, using demo mode');
      throw new Error('DEMO_MODE');
    }
    throw error;
  }
}

// Auth API
export const authAPI = {
  login: async (
    email: string,
    password: string,
  ): Promise<AuthResponse> => {
    if (DEMO_MODE) {
      // Demo mode - simulate successful login
      const demoResponse: AuthResponse = {
        token: 'demo-token-' + Date.now(),
        userId: 'demo-user-123',
        email: email,
      };
      
      localStorage.setItem("authToken", demoResponse.token);
      localStorage.setItem("userId", demoResponse.userId);
      localStorage.setItem("userEmail", demoResponse.email);
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return demoResponse;
    }

    const response = await apiRequest<AuthResponse>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      },
    );

    // Store token and userId
    localStorage.setItem("authToken", response.token);
    localStorage.setItem("userId", response.userId);
    localStorage.setItem("userEmail", response.email);

    return response;
  },

  register: async (
    email: string,
    password: string,
  ): Promise<AuthResponse> => {
    if (DEMO_MODE) {
      // Demo mode - simulate successful registration
      const demoResponse: AuthResponse = {
        token: 'demo-token-' + Date.now(),
        userId: 'demo-user-' + Date.now(),
        email: email,
      };

      localStorage.setItem("authToken", demoResponse.token);
      localStorage.setItem("userId", demoResponse.userId);
      localStorage.setItem("userEmail", demoResponse.email);

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));

      return demoResponse;
    }

    const response = await apiRequest<AuthResponse>(
      "/auth/register",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      },
    );

    // Store token and userId
    localStorage.setItem("authToken", response.token);
    localStorage.setItem("userId", response.userId);
    localStorage.setItem("userEmail", response.email);

    return response;
  },

  logout: () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userId");
    localStorage.removeItem("userEmail");
  },

  isAuthenticated: (): boolean => {
    return !!getAuthToken() && !!getUserId();
  },
};

// Expense API
export const expenseAPI = {
  getAll: async (): Promise<Expense[]> => {
    if (DEMO_MODE) return [];
    const userId = getUserId();
    return apiRequest<Expense[]>(`/aimex/${userId}/expenses`);
  },

  create: async (expense: any) => {
    if (DEMO_MODE) {
      return { id: 'exp-' + Date.now(), userId: getUserId(), ...expense };
    }
    const userId = getUserId();
    return apiRequest(`/aimex/${userId}/expenses`, {
      method: "POST",
      body: JSON.stringify(expense),
    });
  },

  update: async (id: string, expense: any) => {
    if (DEMO_MODE) return { id, ...expense };
    const userId = getUserId();
    return apiRequest(`/aimex/${userId}/expenses/${id}`, {
      method: "PUT",
      body: JSON.stringify(expense),
    });
  },

  delete: async (id: string) => {
    if (DEMO_MODE) return { success: true };
    const userId = getUserId();
    return apiRequest(`/aimex/${userId}/expenses/${id}`, {
      method: "DELETE",
    });
  },

  bulkCreate: async (expenses: any[]) => {
    if (DEMO_MODE) return expenses.map((e, i) => ({ id: 'exp-' + Date.now() + '-' + i, ...e }));
    const userId = getUserId();
    return apiRequest(`/aimex/${userId}/expenses/bulk`, {
      method: "POST",
      body: JSON.stringify(expenses),
    });
  },
};

// Category API
export const categoryAPI = {
  getAll: async (): Promise<Category[]> => {
    if (DEMO_MODE) {
      return [
        { id: '1', name: 'Food & Dining', color: '#ef4444', icon: '🍔' },
        { id: '2', name: 'Transportation', color: '#3b82f6', icon: '🚗' },
        { id: '3', name: 'Shopping', color: '#8b5cf6', icon: '🛍️' },
        { id: '4', name: 'Entertainment', color: '#ec4899', icon: '🎬' },
        { id: '5', name: 'Healthcare', color: '#10b981', icon: '💊' },
      ];
    }
    const userId = getUserId();
    return apiRequest<Category[]>(`/aimex/${userId}/categories`);
  },

  create: async (category: any) => {
    if (DEMO_MODE) return { id: 'cat-' + Date.now(), ...category };
    const userId = getUserId();
    return apiRequest(`/aimex/${userId}/categories`, {
      method: "POST",
      body: JSON.stringify(category),
    });
  },

  update: async (id: string, category: any) => {
    if (DEMO_MODE) return { id, ...category };
    const userId = getUserId();
    return apiRequest(`/aimex/${userId}/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(category),
    });
  },

  delete: async (id: string) => {
    if (DEMO_MODE) return { success: true };
    const userId = getUserId();
    return apiRequest(`/aimex/${userId}/categories/${id}`, {
      method: "DELETE",
    });
  },
};

// Budget API
export const budgetAPI = {
  getAll: async (): Promise<Budget[]> => {
    if (DEMO_MODE) return [];
    const userId = getUserId();
    return apiRequest<Budget[]>(`/aimex/${userId}/budgets`);
  },

  create: async (budget: any) => {
    if (DEMO_MODE) return { id: 'bud-' + Date.now(), ...budget };
    const userId = getUserId();
    return apiRequest(`/aimex/${userId}/budgets`, {
      method: "POST",
      body: JSON.stringify(budget),
    });
  },

  update: async (id: string, budget: any) => {
    if (DEMO_MODE) return { id, ...budget };
    const userId = getUserId();
    return apiRequest(`/aimex/${userId}/budgets/${id}`, {
      method: "PUT",
      body: JSON.stringify(budget),
    });
  },

  delete: async (id: string) => {
    if (DEMO_MODE) return { success: true };
    const userId = getUserId();
    return apiRequest(`/aimex/${userId}/budgets/${id}`, {
      method: "DELETE",
    });
  },

  getAlerts: async (): Promise<BudgetAlert[]> => {
    if (DEMO_MODE) return [];
    const userId = getUserId();
    return apiRequest<BudgetAlert[]>(`/aimex/${userId}/budgets/alerts`);
  },
};

// Analytics API
export const analyticsAPI = {
  getMonthly: async (): Promise<MonthlyAnalytics> => {
    if (DEMO_MODE) return { totalSpent: 0, lastMonthTotal: 0, currentMonth: new Date().toISOString() };
    const userId = getUserId();
    return apiRequest<MonthlyAnalytics>(`/aimex/analytics/${userId}/monthly`);
  },

  getCategory: async (): Promise<CategoryAnalytics[]> => {
    if (DEMO_MODE) return [];
    const userId = getUserId();
    return apiRequest<CategoryAnalytics[]>(`/aimex/analytics/${userId}/category`);
  },

  getTrends: async (): Promise<TrendData[]> => {
    if (DEMO_MODE) return [];
    const userId = getUserId();
    return apiRequest<TrendData[]>(`/aimex/analytics/${userId}/trends`);
  },

  getInsights: async (): Promise<AIInsight[]> => {
    if (DEMO_MODE) return [];
    return apiRequest<AIInsight[]>("/aimex/analytics/insights");
  },
};
