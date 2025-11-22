import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Sparkles, TrendingDown, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import type { Expense, Budget, Category, BudgetAlert } from '../types';
import { formatCurrency } from '../utils/currency';

interface AIInsightsProps {
  expenses: Expense[];
  budgets: Budget[];
  categories: Category[];
  budgetAlerts: BudgetAlert[];
}

interface Insight {
  type: 'success' | 'warning' | 'info' | 'alert';
  title: string;
  description: string;
  icon: React.ReactNode;
}

export function AIInsights({ expenses, budgets, categories, budgetAlerts }: AIInsightsProps) {
  const insights = useMemo(() => {
    const results: Insight[] = [];

    if (expenses.length === 0) {
      return [
        {
          type: 'info' as const,
          title: 'Get Started',
          description: 'Start tracking your expenses to receive personalized AI insights and recommendations.',
          icon: <Sparkles className="size-5" />,
        },
      ];
    }

    // Calculate category spending
    const categorySpending = new Map<string, number>();
    expenses.forEach((expense) => {
      if (expense.categoryId) {
        const current = categorySpending.get(expense.categoryId) || 0;
        categorySpending.set(expense.categoryId, current + expense.amount);
      }
    });

    // Find highest spending category
    let maxCategoryId = '';
    let maxAmount = 0;
    categorySpending.forEach((amount, categoryId) => {
      if (amount > maxAmount) {
        maxAmount = amount;
        maxCategoryId = categoryId;
      }
    });

    if (maxCategoryId) {
      const category = categories.find(c => c.id === maxCategoryId);
      const categoryName = category?.name || 'Unknown';
      results.push({
        type: 'info',
        title: 'Top Spending Category',
        description: `You've spent the most on ${categoryName} (${formatCurrency(maxAmount)}). Consider setting a budget for this category.`,
        icon: <TrendingUp className="size-5" />,
      });
    }

    // Check budget alerts from backend
    budgetAlerts.forEach((alert) => {
      const category = categories.find(c => c.id === alert.categoryId);
      const categoryName = category?.name || 'Unknown';
      const [year, month] = alert.monthYear.split('-');
      const monthName = new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

      if (alert.status === 'red') {
        results.push({
          type: 'alert',
          title: `${categoryName} Over Budget (${monthName})`,
          description: `You've exceeded your budget by ${formatCurrency(alert.spent - alert.limit)} (${alert.percentUsed.toFixed(0)}%).`,
          icon: <AlertTriangle className="size-5" />,
        });
      } else if (alert.status === 'yellow') {
        results.push({
          type: 'warning',
          title: `${categoryName} Approaching Limit (${monthName})`,
          description: `You've used ${alert.percentUsed.toFixed(0)}% of your budget. ${formatCurrency(alert.limit - alert.spent)} remaining.`,
          icon: <TrendingDown className="size-5" />,
        });
      } else if (alert.status === 'green' && alert.percentUsed > 0) {
        results.push({
          type: 'success',
          title: `${categoryName} On Track (${monthName})`,
          description: `You're within budget with ${(100 - alert.percentUsed).toFixed(0)}% remaining (${formatCurrency(alert.limit - alert.spent)}).`,
          icon: <CheckCircle className="size-5" />,
        });
      }
    });

    // Calculate average daily spending
    const sortedExpenses = [...expenses].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    
    if (sortedExpenses.length > 1) {
      const firstDate = new Date(sortedExpenses[0].date);
      const lastDate = new Date(sortedExpenses[sortedExpenses.length - 1].date);
      const daysDiff = Math.max(1, Math.ceil((lastDate.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24)));
      const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
      const avgDaily = totalSpent / daysDiff;

      results.push({
        type: 'info',
        title: 'Daily Average',
        description: `Your average daily spending is ${formatCurrency(avgDaily)}. That's approximately ${formatCurrency(avgDaily * 30)} per month.`,
        icon: <Sparkles className="size-5" />,
      });
    }

    // Check for AI categorized expenses
    const aiCategorized = expenses.filter(e => !e.categoryId && e.confidenceScore);
    if (aiCategorized.length > 0) {
      const avgConfidence = aiCategorized.reduce((sum, e) => sum + (e.confidenceScore || 0), 0) / aiCategorized.length;
      results.push({
        type: 'info',
        title: 'AI Categorization',
        description: `${aiCategorized.length} expense${aiCategorized.length > 1 ? 's were' : ' was'} automatically categorized by AI with ${Math.round(avgConfidence * 100)}% average confidence.`,
        icon: <Sparkles className="size-5" />,
      });
    }

    // Check for recurring expenses
    const recurringExpenses = expenses.filter(e => e.isRecurring);
    if (recurringExpenses.length > 0) {
      const recurringTotal = recurringExpenses.reduce((sum, e) => sum + e.amount, 0);
      results.push({
        type: 'info',
        title: 'Recurring Expenses',
        description: `You have ${recurringExpenses.length} recurring expense${recurringExpenses.length > 1 ? 's' : ''} totaling ${formatCurrency(recurringTotal)}.`,
        icon: <TrendingUp className="size-5" />,
      });
    }

    // Suggest creating budgets
    if (budgets.length === 0 && expenses.length > 0) {
      results.push({
        type: 'warning',
        title: 'Set Budgets',
        description: 'You haven\'t set any budgets yet. Setting budgets helps you stay on track with your spending goals.',
        icon: <AlertTriangle className="size-5" />,
      });
    }

    return results;
  }, [expenses, budgets, categories, budgetAlerts]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Sparkles className="size-5 text-purple-600" />
          <CardTitle>AI Insights</CardTitle>
        </div>
        <CardDescription>Personalized analytics and recommendations powered by AI</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {insights.map((insight, index) => (
            <div
              key={index}
              className="flex gap-4 p-4 rounded-lg border bg-card"
            >
              <div
                className={`flex-shrink-0 ${
                  insight.type === 'success'
                    ? 'text-green-600'
                    : insight.type === 'warning'
                    ? 'text-yellow-600'
                    : insight.type === 'alert'
                    ? 'text-red-600'
                    : 'text-blue-600'
                }`}
              >
                {insight.icon}
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <h4>{insight.title}</h4>
                  <Badge
                    variant={
                      insight.type === 'alert' || insight.type === 'warning'
                        ? 'destructive'
                        : 'secondary'
                    }
                    className="text-xs"
                  >
                    {insight.type}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{insight.description}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
