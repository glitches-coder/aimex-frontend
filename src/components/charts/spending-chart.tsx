import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { Expense } from '../../types';
import { formatCurrency } from '../../utils/currency';

interface SpendingChartProps {
  expenses: Expense[];
}

export function SpendingChart({ expenses }: SpendingChartProps) {
  const chartData = useMemo(() => {
    // Get last 6 months
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentDate = new Date();
    const last6Months = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      last6Months.push({
        month: months[date.getMonth()],
        year: date.getFullYear(),
        monthIndex: date.getMonth(),
      });
    }

    // Calculate spending for each month
    return last6Months.map((monthData) => {
      const monthExpenses = expenses.filter((expense) => {
        const expenseDate = new Date(expense.date);
        return (
          expenseDate.getMonth() === monthData.monthIndex &&
          expenseDate.getFullYear() === monthData.year
        );
      });

      const total = monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);

      return {
        month: monthData.month,
        amount: total,
      };
    });
  }, [expenses]);

  const hasData = expenses.length > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly Spending</CardTitle>
        <CardDescription>Your spending over the last 6 months</CardDescription>
      </CardHeader>
      <CardContent>
        {hasData ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(value) => formatCurrency(Number(value)).replace(/₹|,/g, '')} />
              <Tooltip 
                formatter={(value) => [formatCurrency(Number(value)), 'Amount']}
                contentStyle={{ borderRadius: '8px' }}
              />
              <Legend />
              <Bar dataKey="amount" fill="#3b82f6" radius={[8, 8, 0, 0]} name="Spending" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <p>No expenses yet</p>
              <p className="text-sm">Add your first expense to see the chart</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
