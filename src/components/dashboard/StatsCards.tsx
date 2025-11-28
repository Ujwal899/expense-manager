import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Wallet, DollarSign } from "lucide-react";

interface StatsCardsProps {
  userId: string;
}

const StatsCards = ({ userId }: StatsCardsProps) => {
  const [stats, setStats] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    balance: 0,
    monthlyChange: 0,
  });

  useEffect(() => {
    fetchStats();

    const channel = supabase
      .channel("stats-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "transactions",
          filter: `user_id=eq.${userId}`,
        },
        () => fetchStats()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const fetchStats = async () => {
    const currentMonth = new Date().toISOString().slice(0, 7);

    const { data: transactions } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", userId)
      .gte("date", `${currentMonth}-01`);

    const income =
      transactions
        ?.filter((t) => t.type === "income")
        .reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0) || 0;

    const expenses =
      transactions
        ?.filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0) || 0;

    setStats({
      totalIncome: income,
      totalExpenses: expenses,
      balance: income - expenses,
      monthlyChange: ((income - expenses) / (expenses || 1)) * 100,
    });
  };

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="overflow-hidden border-border/50 shadow-card hover:shadow-glow transition-all duration-300">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 rounded-lg bg-gradient-to-br from-income to-accent">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Total Income</p>
            <p className="text-2xl font-bold text-income">
              ${stats.totalIncome.toFixed(2)}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden border-border/50 shadow-card hover:shadow-glow transition-all duration-300">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 rounded-lg bg-gradient-to-br from-destructive to-accent">
              <TrendingDown className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Total Expenses</p>
            <p className="text-2xl font-bold text-destructive">
              ${stats.totalExpenses.toFixed(2)}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden border-border/50 shadow-card hover:shadow-glow transition-all duration-300">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-success">
              <Wallet className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Balance</p>
            <p className={`text-2xl font-bold ${stats.balance >= 0 ? "text-success" : "text-destructive"}`}>
              ${stats.balance.toFixed(2)}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden border-border/50 shadow-card hover:shadow-glow transition-all duration-300">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 rounded-lg bg-gradient-to-br from-accent to-primary">
              <DollarSign className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Monthly Change</p>
            <p className={`text-2xl font-bold ${stats.monthlyChange >= 0 ? "text-success" : "text-destructive"}`}>
              {stats.monthlyChange >= 0 ? "+" : ""}
              {stats.monthlyChange.toFixed(1)}%
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StatsCards;



