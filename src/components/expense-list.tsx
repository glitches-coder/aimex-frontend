import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Trash2, Repeat, Sparkles } from 'lucide-react';
import type { Expense, Category } from '../types';
import { formatCurrency } from '../utils/currency';

interface ExpenseListProps {
  expenses: Expense[];
  categories: Category[];
  onDelete: (id: string) => void;
}

export function ExpenseList({ expenses, categories, onDelete }: ExpenseListProps) {
  const sortedExpenses = [...expenses].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const getCategoryById = (categoryId: string | null) => {
    if (!categoryId) return null;
    return categories.find(cat => cat.id === categoryId);
  };

  const getPaymentMethodLabel = (method: string) => {
    const labels: Record<string, string> = {
      credit_card: 'Credit Card',
      debit_card: 'Debit Card',
      cash: 'Cash',
      digital_wallet: 'Digital Wallet',
      bank_transfer: 'Bank Transfer',
    };
    return labels[method] || method;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Expenses</CardTitle>
        <CardDescription>View and manage your expense history</CardDescription>
      </CardHeader>
      <CardContent>
        {sortedExpenses.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No expenses yet</p>
            <p className="text-sm">Click "Add Expense" to get started</p>
          </div>
        ) : (
          <div className="space-y-2">
            {sortedExpenses.map((expense) => {
              const category = getCategoryById(expense.categoryId);
              
              return (
                <div
                  key={expense.id}
                  className="flex items-center gap-4 p-4 rounded-lg border hover:bg-accent transition-colors"
                >
                  <div
                    className="size-10 rounded-full flex items-center justify-center text-xl flex-shrink-0"
                    style={{ 
                      backgroundColor: category ? `${category.color}20` : '#f3f4f620'
                    }}
                  >
                    {category ? category.icon : '📝'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="truncate">{expense.merchant}</p>
                      {expense.isRecurring && (
                        <Badge variant="secondary" className="gap-1">
                          <Repeat className="size-3" />
                          Recurring
                        </Badge>
                      )}
                      {!expense.categoryId && expense.confidenceScore && (
                        <Badge variant="outline" className="gap-1">
                          <Sparkles className="size-3" />
                          AI: {Math.round(expense.confidenceScore * 100)}%
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{expense.description}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                      <span>{category ? category.name : 'Uncategorized'}</span>
                      <span>•</span>
                      <span>{getPaymentMethodLabel(expense.paymentMethod)}</span>
                      <span>•</span>
                      <span>{new Date(expense.date).toLocaleDateString()}</span>
                    </div>
                    {expense.aiReasoning && (
                      <p className="text-xs text-blue-600 mt-1 italic">
                        AI: {expense.aiReasoning}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="font-mono">{formatCurrency(expense.amount)}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(expense.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
