import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Receipt, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface FixedExpensesProps {
  userId: string;
}

interface FixedExpense {
  id: string;
  name: string;
  amount: number;
  category: string;
  is_active: boolean;
}

const categories = ["Rent", "Utilities", "Subscriptions", "Insurance", "Loan Payment", "Other"];

const FixedExpenses = ({ userId }: FixedExpensesProps) => {
  const [expenses, setExpenses] = useState<FixedExpense[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    fetchExpenses();
  }, [userId]);

  const fetchExpenses = async () => {
    const { data } = await supabase
      .from("fixed_expenses")
      .select("*")
      .eq("user_id", userId)
      .eq("is_active", true)
      .order("name");

    setExpenses(data || []);
    setLoading(false);
  };

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const { error } = await supabase.from("fixed_expenses").insert({
      user_id: userId,
      name: formData.get("name") as string,
      amount: parseFloat(formData.get("amount") as string),
      category: formData.get("category") as string,
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Fixed expense added!");
      setDialogOpen(false);
      fetchExpenses();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from("fixed_expenses")
      .update({ is_active: false })
      .eq("id", id);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Fixed expense removed!");
      fetchExpenses();
    }
  };

  const totalFixed = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount.toString()), 0);

  return (
    <Card className="shadow-card border-border/50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5 text-primary" />
              Fixed Monthly Expenses
            </CardTitle>
            <CardDescription>Recurring expenses each month</CardDescription>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Fixed Expense</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAdd} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" name="name" placeholder="E.g., Rent" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount</Label>
                  <Input id="amount" name="amount" type="number" step="0.01" placeholder="0.00" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select name="category" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full">
                  Add Fixed Expense
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8 text-muted-foreground">Loading...</div>
        ) : expenses.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No fixed expenses yet. Add your monthly recurring expenses!
          </div>
        ) : (
          <div className="space-y-3">
            {expenses.map((expense) => (
              <div
                key={expense.id}
                className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:border-border transition-colors"
              >
                <div className="flex-1">
                  <p className="font-medium">{expense.name}</p>
                  <Badge variant="outline" className="text-xs mt-1">
                    {expense.category}
                  </Badge>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-destructive">
                    ${parseFloat(expense.amount.toString()).toFixed(2)}
                  </span>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleDelete(expense.id)}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
            <div className="pt-3 border-t border-border/50 flex justify-between items-center">
              <span className="font-semibold">Total Fixed Monthly:</span>
              <span className="text-lg font-bold text-destructive">${totalFixed.toFixed(2)}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default FixedExpenses;

