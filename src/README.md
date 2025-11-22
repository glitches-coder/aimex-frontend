# AIMEX Expense Tracker

A modern expense tracking application with AI-powered categorization, built with React, TypeScript, and Tailwind CSS.

## Features

- 🔐 **JWT Authentication** - Secure login with token-based authentication
- 💰 **Expense Management** - Track expenses with merchant, category, payment method, and more
- 📊 **Budget Tracking** - Set monthly budgets per category with real-time alerts
- 🏷️ **Category Management** - Create custom categories with colors and icons
- 🤖 **AI Categorization** - Automatic expense categorization with confidence scores
- 📈 **Analytics & Insights** - Visual charts and AI-powered spending insights
- 🔄 **Recurring Expenses** - Mark and track recurring expenses
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile

## Backend Integration

This UI connects to a Spring Boot 3.5 backend with MongoDB. Update the API configuration:

1. Open `/services/api.ts`
2. Replace `YOUR_API_BASE_URL_HERE` with your backend URL:
   ```typescript
   const API_BASE_URL = 'https://your-api-domain.com';
   ```

## Backend API Endpoints

### Authentication
- `POST /auth/login` - Login with email/password
  - Returns: `{token, userId, email}`

### Expenses
- `GET /aimex/{userId}/expenses` - Get all expenses
- `POST /aimex/{userId}/expenses` - Create expense
- `PUT /aimex/{userId}/expenses/{id}` - Update expense
- `DELETE /aimex/{userId}/expenses/{id}` - Delete expense
- `POST /aimex/{userId}/expenses/bulk` - Bulk create expenses

### Categories
- `GET /aimex/{userId}/categories` - Get all categories
- `POST /aimex/{userId}/categories` - Create category
- `PUT /aimex/{userId}/categories/{id}` - Update category
- `DELETE /aimex/{userId}/categories/{id}` - Delete category

### Budgets
- `GET /aimex/{userId}/budgets` - Get all budgets
- `POST /aimex/{userId}/budgets` - Create budget
- `PUT /aimex/{userId}/budgets/{id}` - Update budget
- `DELETE /aimex/{userId}/budgets/{id}` - Delete budget
- `GET /aimex/{userId}/budgets/alerts` - Get budget alerts

### Analytics
- `GET /aimex/analytics/{userId}/monthly` - Monthly analytics
- `GET /aimex/analytics/{userId}/category` - Category analytics
- `GET /aimex/analytics/{userId}/trends` - Spending trends
- `GET /aimex/analytics/insights` - AI insights

## Data Models

### Expense
```typescript
{
  id: string;
  userId: string;
  amount: number;
  merchant: string;
  description: string;
  categoryId: string | null; // null for AI categorization
  date: string; // ISO format
  paymentMethod: string;
  isRecurring: boolean;
  confidenceScore?: number; // AI confidence (0-1)
  aiReasoning?: string; // AI explanation
}
```

### Category
```typescript
{
  id: string;
  name: string;
  color: string; // Hex color
  icon: string; // Emoji
}
```

### Budget
```typescript
{
  id: string;
  categoryId: string;
  monthYear: string; // Format: YYYY-MM
  monthlyLimit: number;
}
```

### Budget Alert
```typescript
{
  spent: number;
  limit: number;
  percentUsed: number;
  status: 'green' | 'yellow' | 'red';
  categoryId: string;
  monthYear: string;
}
```

## Development

The app is configured to work with your Spring Boot backend. Authentication tokens are stored in localStorage and automatically included in all API requests via Bearer token authentication.

### Local Development

1. Update the API base URL in `/services/api.ts`
2. Ensure your backend is running and accessible
3. The UI will automatically handle:
   - Token storage and authentication
   - API request formatting
   - Error handling
   - Data synchronization

## AI Features

- **Automatic Categorization**: When creating expenses without a category, the backend AI will suggest categories with confidence scores
- **Smart Insights**: AI analyzes spending patterns and provides personalized recommendations
- **Budget Alerts**: Intelligent notifications based on spending behavior

## Security Note

This application is designed for expense tracking and personal finance management. Do not use it to collect or store PII (Personally Identifiable Information) or sensitive financial data beyond basic expense tracking.

## Technology Stack

- **Frontend**: React 18, TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: Shadcn/ui, Radix UI
- **Charts**: Recharts
- **Icons**: Lucide React
- **Backend**: Spring Boot 3.5, MongoDB, JWT Auth
