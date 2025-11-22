import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import type { Category, Budget } from '../types';

interface BudgetFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (budget: Omit<Budget, 'id'>) => void;
  categories: Category[];
}

export function BudgetForm({ open, onOpenChange, onSubmit, categories }: BudgetFormProps) {
  const [monthlyLimit, setMonthlyLimit] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [monthYear, setMonthYear] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!monthlyLimit || !categoryId || !monthYear) return;

    onSubmit({
      monthlyLimit: parseFloat(monthlyLimit),
      categoryId,
      monthYear,
    });

    // Reset form
    setMonthlyLimit('');
    setCategoryId('');
    const now = new Date();
    setMonthYear(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Set Budget</DialogTitle>
          <DialogDescription>
            Set a spending limit for a category.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="budget-amount">Monthly Limit</Label>
            <Input
              id="budget-amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={monthlyLimit}
              onChange={(e) => setMonthlyLimit(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="budget-category">Category</Label>
            <Select value={categoryId} onValueChange={setCategoryId} required>
              <SelectTrigger id="budget-category">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.icon} {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="budget-period">Budget Month</Label>
            <Input
              id="budget-period"
              type="month"
              value={monthYear}
              onChange={(e) => setMonthYear(e.target.value)}
              required
            />
            <p className="text-xs text-muted-foreground">
              Select the month for this budget
            </p>
          </div>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Set Budget</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
