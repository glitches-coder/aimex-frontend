// Type definitions aligned with backend models

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface Expense {
  id: string;
  userId: string;
  amount: number;
  merchant: string;
  description: string;
  categoryId: string | null;
  date: string;
  paymentMethod: string;
  isRecurring: boolean;
  confidenceScore?: number;
  aiReasoning?: string;
}

export interface Budget {
  id: string;
  categoryId: string;
  monthYear: string; // Format: YYYY-MM
  monthlyLimit: number;
}

export interface BudgetAlert {
  spent: number;
  limit: number;
  percentUsed: number;
  status: 'green' | 'yellow' | 'red';
  categoryId: string;
  monthYear: string;
}

export interface MonthlyAnalytics {
  totalSpent: number;
  lastMonthTotal: number;
  currentMonth: string;
}

export interface CategoryAnalytics {
  categoryId: string;
  categoryName: string;
  total: number;
  percentage: number;
}

export interface TrendData {
  month: string;
  total: number;
}

export interface AIInsight {
  type: 'success' | 'warning' | 'info' | 'alert';
  title: string;
  description: string;
  category?: string;
}
