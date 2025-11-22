import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Trash2 } from 'lucide-react';
import type { Category, Expense, Budget } from '../types';
import { formatCurrency } from '../utils/currency';

interface CategoryListProps {
  categories: Category[];
  expenses: Expense[];
  budgets: Budget[];
  onDelete: (id: string) => void;
}

export function CategoryList({ categories, expenses, budgets, onDelete }: CategoryListProps) {
  const getCategoryStats = (category: Category) => {
    const categoryExpenses = expenses.filter(exp => exp.categoryId === category.id);
    const totalSpent = categoryExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const expenseCount = categoryExpenses.length;
    const budgetCount = budgets.filter(b => b.categoryId === category.id).length;

    return { totalSpent, expenseCount, budgetCount };
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Categories</CardTitle>
        <CardDescription>Manage your expense categories</CardDescription>
      </CardHeader>
      <CardContent>
        {categories.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No categories yet</p>
            <p className="text-sm">Click "Add Category" to create your first category</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((category) => {
              const stats = getCategoryStats(category);
              
              return (
                <div
                  key={category.id}
                  className="flex flex-col gap-3 p-4 rounded-lg border hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="size-12 rounded-full flex items-center justify-center text-2xl flex-shrink-0"
                        style={{ backgroundColor: `${category.color}20` }}
                      >
                        {category.icon}
                      </div>
                      <div>
                        <p>{category.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatCurrency(stats.totalSpent)} total
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(category.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 -mt-2 -mr-2"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  
                  <div className="flex gap-2">
                    <Badge variant="secondary" className="text-xs">
                      {stats.expenseCount} expense{stats.expenseCount !== 1 ? 's' : ''}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      {stats.budgetCount} budget{stats.budgetCount !== 1 ? 's' : ''}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <div 
                      className="size-3 rounded-full" 
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="font-mono">{category.color}</span>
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
