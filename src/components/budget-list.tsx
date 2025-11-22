import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Trash2, Calendar, AlertTriangle, CheckCircle } from 'lucide-react';
import type { Budget, Expense, Category, BudgetAlert } from '../types';
import { formatCurrency } from '../utils/currency';

interface BudgetListProps {
  budgets: Budget[];
  expenses: Expense[];
  categories: Category[];
  budgetAlerts: BudgetAlert[];
  onDelete: (id: string) => void;
}

export function BudgetList({ budgets, expenses, categories, budgetAlerts, onDelete }: BudgetListProps) {
  const sortedBudgets = [...budgets].sort((a, b) => {
    // Sort by monthYear descending, then by category
    if (a.monthYear !== b.monthYear) {
      return b.monthYear.localeCompare(a.monthYear);
    }
    return a.categoryId.localeCompare(b.categoryId);
  });

  const getCategoryById = (categoryId: string) => {
    return categories.find(cat => cat.id === categoryId);
  };

  const getSpentAmount = (budget: Budget) => {
    return expenses
      .filter(expense => {
        const expenseDate = new Date(expense.date);
        const expenseMonthYear = `${expenseDate.getFullYear()}-${String(expenseDate.getMonth() + 1).padStart(2, '0')}`;
        return expense.categoryId === budget.categoryId && expenseMonthYear === budget.monthYear;
      })
      .reduce((sum, expense) => sum + expense.amount, 0);
  };

  const getBudgetAlert = (budget: Budget) => {
    return budgetAlerts.find(
      alert => alert.categoryId === budget.categoryId && alert.monthYear === budget.monthYear
    );
  };

  const formatMonthYear = (monthYear: string) => {
    const [year, month] = monthYear.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  // Group budgets by monthYear
  const budgetsByMonth = sortedBudgets.reduce((acc, budget) => {
    if (!acc[budget.monthYear]) {
      acc[budget.monthYear] = [];
    }
    acc[budget.monthYear].push(budget);
    return acc;
  }, {} as Record<string, Budget[]>);

  return (
    <div className="space-y-6">
      {Object.entries(budgetsByMonth).length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Budgets</CardTitle>
            <CardDescription>Manage your monthly budgets by category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              <p>No budgets set yet</p>
              <p className="text-sm">Click "Set Budget" to create your first budget</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        Object.entries(budgetsByMonth).map(([monthYear, monthBudgets]) => (
          <Card key={monthYear}>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Calendar className="size-5 text-muted-foreground" />
                <CardTitle>{formatMonthYear(monthYear)}</CardTitle>
              </div>
              <CardDescription>
                {monthBudgets.length} budget{monthBudgets.length !== 1 ? 's' : ''} for this month
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {monthBudgets.map((budget) => {
                  const category = getCategoryById(budget.categoryId);
                  const alert = getBudgetAlert(budget);
                  const spent = alert?.spent || getSpentAmount(budget);
                  const remaining = budget.monthlyLimit - spent;
                  const percentage = Math.min((spent / budget.monthlyLimit) * 100, 100);
                  const status = alert?.status || (percentage > 80 ? 'yellow' : 'green');

                  return (
                    <div
                      key={budget.id}
                      className="flex flex-col gap-3 p-4 rounded-lg border"
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className="size-10 rounded-full flex items-center justify-center text-xl flex-shrink-0"
                          style={{ backgroundColor: category ? `${category.color}20` : '#f3f4f620' }}
                        >
                          {category?.icon || '📝'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate">{category?.name || 'Unknown Category'}</p>
                            {status === 'green' && (
                              <CheckCircle className="size-4 text-green-600" />
                            )}
                            {status === 'yellow' && (
                              <AlertTriangle className="size-4 text-yellow-600" />
                            )}
                            {status === 'red' && (
                              <AlertTriangle className="size-4 text-red-600" />
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {formatCurrency(spent)} of {formatCurrency(budget.monthlyLimit)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-right">
                            <p className={`font-mono ${
                              status === 'red' ? 'text-red-600' : 
                              status === 'yellow' ? 'text-yellow-600' : 
                              'text-green-600'
                            }`}>
                              {formatCurrency(Math.abs(remaining))}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {remaining < 0 ? 'over' : 'remaining'}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onDelete(budget.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Progress 
                          value={percentage} 
                          className={
                            status === 'red' ? '[&>div]:bg-red-600' : 
                            status === 'yellow' ? '[&>div]:bg-yellow-600' : ''
                          }
                        />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>{percentage.toFixed(0)}% used</span>
                          {status === 'red' && <span className="text-red-600">Over budget!</span>}
                          {status === 'yellow' && <span className="text-yellow-600">Approaching limit</span>}
                          {status === 'green' && <span className="text-green-600">On track</span>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
