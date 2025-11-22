import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { Expense } from '../../types';
import { formatCurrency } from '../../utils/currency';

interface TrendsChartProps {
  expenses: Expense[];
}

export function TrendsChart({ expenses }: TrendsChartProps) {
  const chartData = useMemo(() => {
    // Get last 30 days
    const days = [];
    const currentDate = new Date();

    for (let i = 29; i >= 0; i--) {
      const date = new Date(currentDate);
      date.setDate(date.getDate() - i);
      days.push({
        date: date.toISOString().split('T')[0],
        label: `${date.getMonth() + 1}/${date.getDate()}`,
      });
    }

    // Calculate daily spending and cumulative
    let cumulative = 0;
    return days.map((day) => {
      const dayExpenses = expenses.filter((expense) => expense.date === day.date);
      const dailyTotal = dayExpenses.reduce((sum, expense) => sum + expense.amount, 0);
      cumulative += dailyTotal;

      return {
        date: day.label,
        daily: dailyTotal,
        cumulative,
      };
    });
  }, [expenses]);

  const hasData = expenses.length > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Spending Trends</CardTitle>
        <CardDescription>Daily and cumulative spending over the last 30 days</CardDescription>
      </CardHeader>
      <CardContent>
        {hasData ? (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                interval="preserveStartEnd"
              />
              <YAxis tickFormatter={(value) => formatCurrency(Number(value)).replace(/₹|,/g, '')} />
              <Tooltip 
                formatter={(value) => formatCurrency(Number(value))}
                contentStyle={{ borderRadius: '8px' }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="daily" 
                stroke="#3b82f6" 
                strokeWidth={2}
                dot={false}
                name="Daily Spending"
              />
              <Line 
                type="monotone" 
                dataKey="cumulative" 
                stroke="#10b981" 
                strokeWidth={2}
                dot={false}
                name="Cumulative"
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[400px] flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <p>No expenses yet</p>
              <p className="text-sm">Add your first expense to see trends</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
