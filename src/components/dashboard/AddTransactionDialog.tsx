import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

interface AddTransactionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
}

const categories = [
  "Food & Dining",
  "Transportation",
  "Shopping",
  "Entertainment",
  "Bills & Utilities",
  "Healthcare",
  "Education",
  "Salary",
  "Freelance",
  "Investment",
  "Gift",
  "Other",
];

const AddTransactionDialog = ({ open, onOpenChange, userId }: AddTransactionDialogProps) => {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>, type: "income" | "expense" | "loan") => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    
    try {
      if (type === "loan") {
        const { error } = await supabase.from("friend_loans").insert({
          user_id: userId,
          friend_name: formData.get("friend-name") as string,
          amount: parseFloat(formData.get("amount") as string),
          type: formData.get("loan-type") as "borrowed_from" | "lent_to",
          date: formData.get("date") as string,
          reason: formData.get("reason") as string,
        });

        if (error) throw error;
      } else {
        const { error } = await supabase.from("transactions").insert({
          user_id: userId,
          type,
          amount: parseFloat(formData.get("amount") as string),
          category: formData.get("category") as string,
          reason: formData.get("reason") as string,
          date: formData.get("date") as string,
        });

        if (error) throw error;
      }

      toast.success(`${type === "loan" ? "Loan" : type === "income" ? "Income" : "Expense"} added successfully!`);
      onOpenChange(false);
      e.currentTarget.reset();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Transaction</DialogTitle>
          <DialogDescription>Record your income, expenses, or friend loans</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="expense" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="income">Income</TabsTrigger>
            <TabsTrigger value="expense">Expense</TabsTrigger>
            <TabsTrigger value="loan">Loan</TabsTrigger>
          </TabsList>

          <TabsContent value="income" className="space-y-4 mt-4">
            <form onSubmit={(e) => handleSubmit(e, "income")} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="income-date">Date</Label>
                <Input
                  id="income-date"
                  name="date"
                  type="date"
                  defaultValue={new Date().toISOString().split("T")[0]}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="income-amount">Amount</Label>
                <Input
                  id="income-amount"
                  name="amount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="income-category">Category</Label>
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
              <div className="space-y-2">
                <Label htmlFor="income-reason">Reason</Label>
                <Input
                  id="income-reason"
                  name="reason"
                  placeholder="E.g., Monthly salary"
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Adding..." : "Add Income"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="expense" className="space-y-4 mt-4">
            <form onSubmit={(e) => handleSubmit(e, "expense")} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="expense-date">Date</Label>
                <Input
                  id="expense-date"
                  name="date"
                  type="date"
                  defaultValue={new Date().toISOString().split("T")[0]}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expense-amount">Amount</Label>
                <Input
                  id="expense-amount"
                  name="amount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expense-category">Category</Label>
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
              <div className="space-y-2">
                <Label htmlFor="expense-reason">Reason</Label>
                <Input
                  id="expense-reason"
                  name="reason"
                  placeholder="E.g., Grocery shopping"
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Adding..." : "Add Expense"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="loan" className="space-y-4 mt-4">
            <form onSubmit={(e) => handleSubmit(e, "loan")} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="loan-date">Date</Label>
                <Input
                  id="loan-date"
                  name="date"
                  type="date"
                  defaultValue={new Date().toISOString().split("T")[0]}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="friend-name">Friend's Name</Label>
                <Input
                  id="friend-name"
                  name="friend-name"
                  placeholder="John Doe"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="loan-type">Type</Label>
                <Select name="loan-type" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="borrowed_from">Borrowed from friend</SelectItem>
                    <SelectItem value="lent_to">Lent to friend</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="loan-amount">Amount</Label>
                <Input
                  id="loan-amount"
                  name="amount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="loan-reason">Reason (Optional)</Label>
                <Input
                  id="loan-reason"
                  name="reason"
                  placeholder="E.g., Emergency expense"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Adding..." : "Add Loan"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default AddTransactionDialog;

