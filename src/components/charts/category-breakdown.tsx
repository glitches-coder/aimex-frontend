import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import type { Expense, Category } from '../../types';
import { formatCurrency } from '../../utils/currency';

interface CategoryBreakdownProps {
  expenses: Expense[];
  categories: Category[];
}

export function CategoryBreakdown({ expenses, categories }: CategoryBreakdownProps) {
  const chartData = useMemo(() => {
    const categoryTotals = new Map<string, number>();

    expenses.forEach((expense) => {
      if (expense.categoryId) {
        const current = categoryTotals.get(expense.categoryId) || 0;
        categoryTotals.set(expense.categoryId, current + expense.amount);
      }
    });

    return Array.from(categoryTotals.entries()).map(([categoryId, value]) => {
      const category = categories.find((cat) => cat.id === categoryId);
      return {
        name: category?.name || 'Unknown',
        value,
        color: category?.color || '#6b7280',
      };
    });
  }, [expenses, categories]);

  const hasData = expenses.length > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Category Breakdown</CardTitle>
        <CardDescription>Spending distribution by category</CardDescription>
      </CardHeader>
      <CardContent>
        {hasData ? (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <p>No expenses yet</p>
              <p className="text-sm">Add your first expense to see the breakdown</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
