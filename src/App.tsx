import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Wallet, Plus, LogOut, IndianRupee } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { formatCurrency } from './utils/currency';
import { Button } from './components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Login } from './components/login';
import { ExpenseForm } from './components/expense-form';
import { BudgetForm } from './components/budget-form';
import { CategoryForm } from './components/category-form';
import { SpendingChart } from './components/charts/spending-chart';
import { TrendsChart } from './components/charts/trends-chart';
import { CategoryBreakdown } from './components/charts/category-breakdown';
import { AIInsights } from './components/ai-insights';
import { ExpenseList } from './components/expense-list';
import { BudgetList } from './components/budget-list';
import { CategoryList } from './components/category-list';
import { authAPI, expenseAPI, categoryAPI, budgetAPI, analyticsAPI } from './services/api';
import type { Category, Expense, Budget, BudgetAlert } from './types';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(authAPI.isAuthenticated());
  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgetAlerts, setBudgetAlerts] = useState<BudgetAlert[]>([]);

  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);

  // Load data from API
  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [expensesData, categoriesData, budgetsData, alertsData] = await Promise.all([
        expenseAPI.getAll().catch(() => []),
        categoryAPI.getAll().catch(() => []),
        budgetAPI.getAll().catch(() => []),
        budgetAPI.getAlerts().catch(() => []),
      ]);

      setExpenses(expensesData);
      setCategories(categoriesData);
      setBudgets(budgetsData);
      setBudgetAlerts(alertsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    authAPI.logout();
    setIsAuthenticated(false);
    setExpenses([]);
    setBudgets([]);
    setCategories([]);
  };

  const addExpense = async (expenseData: Omit<Expense, 'id' | 'userId'>) => {
    try {
      const newExpense = await expenseAPI.create(expenseData);
      setExpenses([newExpense, ...expenses]);
      setShowExpenseForm(false);
      // Refresh alerts
      const alertsData = await budgetAPI.getAlerts();
      setBudgetAlerts(alertsData);
    } catch (error) {
      console.error('Error creating expense:', error);
    }
  };

  const addBudget = async (budgetData: Omit<Budget, 'id'>) => {
    try {
      const newBudget = await budgetAPI.create(budgetData);
      setBudgets([newBudget, ...budgets]);
      setShowBudgetForm(false);
      // Refresh alerts
      const alertsData = await budgetAPI.getAlerts();
      setBudgetAlerts(alertsData);
    } catch (error) {
      console.error('Error creating budget:', error);
    }
  };

  const addCategory = async (categoryData: Omit<Category, 'id'>) => {
    try {
      const newCategory = await categoryAPI.create(categoryData);
      setCategories([newCategory, ...categories]);
      setShowCategoryForm(false);
    } catch (error) {
      console.error('Error creating category:', error);
    }
  };

  const deleteExpense = async (id: string) => {
    try {
      await expenseAPI.delete(id);
      setExpenses(expenses.filter(expense => expense.id !== id));
      // Refresh alerts
      const alertsData = await budgetAPI.getAlerts();
      setBudgetAlerts(alertsData);
    } catch (error) {
      console.error('Error deleting expense:', error);
    }
  };

  const deleteBudget = async (id: string) => {
    try {
      await budgetAPI.delete(id);
      setBudgets(budgets.filter(budget => budget.id !== id));
      // Refresh alerts
      const alertsData = await budgetAPI.getAlerts();
      setBudgetAlerts(alertsData);
    } catch (error) {
      console.error('Error deleting budget:', error);
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      await categoryAPI.delete(id);
      setCategories(categories.filter(category => category.id !== id));
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Wallet className="size-12 text-blue-600 mx-auto mb-4 animate-pulse" />
          <p className="text-lg">Loading your data...</p>
        </div>
      </div>
    );
  }

  // Calculate totals
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const currentMonthYear = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;
  
  const monthlyExpenses = expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    const expenseMonthYear = `${expenseDate.getFullYear()}-${String(expenseDate.getMonth() + 1).padStart(2, '0')}`;
    return expenseMonthYear === currentMonthYear;
  });
  const monthlyTotal = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  // Calculate current month budget
  const currentMonthBudgets = budgets.filter(budget => budget.monthYear === currentMonthYear);
  const currentMonthBudgetTotal = currentMonthBudgets.reduce((sum, budget) => sum + budget.monthlyLimit, 0);
  const currentMonthRemaining = currentMonthBudgetTotal - monthlyTotal;

  const userEmail = localStorage.getItem('userEmail') || 'User';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Wallet className="size-8 text-blue-600" />
              <div>
                <h1 className="text-lg font-semibold">AIMEX Expense Tracker</h1>
                <p className="text-sm text-muted-foreground">{userEmail}</p>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={() => setShowExpenseForm(true)} className="gap-2">
                <Plus className="size-4" />
                <span>Add Expense</span>
              </Button>
              <Button onClick={() => setShowBudgetForm(true)} variant="outline" className="gap-2">
                <Plus className="size-4" />
                <span>Set Budget</span>
              </Button>
              <Button onClick={() => setShowCategoryForm(true)} variant="outline" className="gap-2">
                <Plus className="size-4" />
                <span>Add Category</span>
              </Button>
              <Button onClick={handleLogout} variant="ghost" className="gap-2">
                <LogOut className="size-4" />
                <span>Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle>Total Expenses</CardTitle>
              <IndianRupee className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{formatCurrency(totalExpenses)}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {expenses.length} transaction{expenses.length !== 1 ? 's' : ''}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle>Monthly Spending</CardTitle>
              <TrendingUp className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{formatCurrency(monthlyTotal)}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {monthlyExpenses.length} this month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle>Monthly Budget</CardTitle>
              <Wallet className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{formatCurrency(currentMonthBudgetTotal)}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {currentMonthBudgets.length} budget{currentMonthBudgets.length !== 1 ? 's' : ''} this month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle>Remaining</CardTitle>
              {currentMonthRemaining >= 0 ? (
                <TrendingUp className="size-4 text-green-600" />
              ) : (
                <TrendingDown className="size-4 text-red-600" />
              )}
            </CardHeader>
            <CardContent>
              <div className={`text-2xl ${currentMonthRemaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(Math.abs(currentMonthRemaining))}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {currentMonthRemaining >= 0 ? 'Under budget' : 'Over budget'} this month
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="budgets">Budgets</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="expenses">Expenses</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SpendingChart expenses={expenses} />
              <CategoryBreakdown expenses={expenses} categories={categories} />
            </div>

            <AIInsights 
              expenses={expenses} 
              budgets={budgets} 
              categories={categories}
              budgetAlerts={budgetAlerts}
            />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
              <TrendsChart expenses={expenses} />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <SpendingChart expenses={expenses} />
                <CategoryBreakdown expenses={expenses} categories={categories} />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="budgets" className="space-y-6">
            <BudgetList 
              budgets={budgets} 
              expenses={expenses}
              categories={categories} 
              onDelete={deleteBudget}
              budgetAlerts={budgetAlerts}
            />
          </TabsContent>

          <TabsContent value="categories" className="space-y-6">
            <CategoryList 
              categories={categories} 
              expenses={expenses}
              budgets={budgets}
              onDelete={deleteCategory}
            />
          </TabsContent>

          <TabsContent value="expenses" className="space-y-6">
            <ExpenseList 
              expenses={expenses} 
              categories={categories} 
              onDelete={deleteExpense}
            />
          </TabsContent>
        </Tabs>
      </main>

      {/* Dialogs */}
      <ExpenseForm
        open={showExpenseForm}
        onOpenChange={setShowExpenseForm}
        onSubmit={addExpense}
        categories={categories}
      />
      <BudgetForm
        open={showBudgetForm}
        onOpenChange={setShowBudgetForm}
        onSubmit={addBudget}
        categories={categories}
      />
      <CategoryForm
        open={showCategoryForm}
        onOpenChange={setShowCategoryForm}
        onSubmit={addCategory}
      />
    </div>
  );
}
