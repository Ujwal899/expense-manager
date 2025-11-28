import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart3, Lightbulb } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface MonthlyReportProps {
  userId: string;
}

const MonthlyReport = ({ userId }: MonthlyReportProps) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const months = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    return date.toISOString().slice(0, 7);
  });

  useEffect(() => {
    fetchReport();
  }, [selectedMonth, userId]);

  const fetchReport = async () => {
    setLoading(true);

    const { data: transactions } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", userId)
      .gte("date", `${selectedMonth}-01`)
      .lte("date", `${selectedMonth}-31`);

    const { data: fixedExpenses } = await supabase
      .from("fixed_expenses")
      .select("*")
      .eq("user_id", userId)
      .eq("is_active", true);

    const income = transactions?.filter((t) => t.type === "income").reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0) || 0;
    const expenses = transactions?.filter((t) => t.type === "expense").reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0) || 0;
    const fixedTotal = fixedExpenses?.reduce((sum, e) => sum + parseFloat(e.amount.toString()), 0) || 0;

    const categoryBreakdown = transactions
      ?.filter((t) => t.type === "expense")
      .reduce((acc: any, t) => {
        acc[t.category] = (acc[t.category] || 0) + parseFloat(t.amount.toString());
        return acc;
      }, {});

    const topCategories = Object.entries(categoryBreakdown || {})
      .sort(([, a]: any, [, b]: any) => b - a)
      .slice(0, 3);

    setReport({
      income,
      expenses,
      fixedTotal,
      balance: income - expenses,
      variableExpenses: expenses - fixedTotal,
      topCategories,
    });

    setLoading(false);
  };

  const getInsight = () => {
    if (!report) return null;

    if (report.variableExpenses > report.fixedTotal * 0.5) {
      return {
        type: "warning",
        message: "Your variable expenses are high. Consider tracking and reducing discretionary spending.",
      };
    }

    if (report.balance > report.income * 0.3) {
      return {
        type: "success",
        message: "Great job! You're saving over 30% of your income this month.",
      };
    }

    if (report.balance < 0) {
      return {
        type: "danger",
        message: "You're spending more than earning. Review your expenses and create a budget plan.",
      };
    }

    return {
      type: "info",
      message: "Keep tracking your expenses to identify saving opportunities.",
    };
  };

  const insight = getInsight();

  return (
    <Card className="shadow-card border-border/50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              Monthly Report
            </CardTitle>
            <CardDescription>Analyze your spending patterns</CardDescription>
          </div>
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {months.map((month) => (
                <SelectItem key={month} value={month}>
                  {new Date(month).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8 text-muted-foreground">Loading...</div>
        ) : report ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-income/10 border border-income/20">
                <p className="text-xs text-muted-foreground mb-1">Total Income</p>
                <p className="text-lg font-bold text-income">${report.income.toFixed(2)}</p>
              </div>
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                <p className="text-xs text-muted-foreground mb-1">Total Expenses</p>
                <p className="text-lg font-bold text-destructive">${report.expenses.toFixed(2)}</p>
              </div>
              <div className="p-3 rounded-lg bg-muted border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Fixed Expenses</p>
                <p className="text-lg font-bold">${report.fixedTotal.toFixed(2)}</p>
              </div>
              <div className="p-3 rounded-lg bg-muted border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Variable Expenses</p>
                <p className="text-lg font-bold">${report.variableExpenses.toFixed(2)}</p>
              </div>
            </div>

            {report.topCategories.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Top Spending Categories:</p>
                {report.topCategories.map(([category, amount]: any) => (
                  <div key={category} className="flex items-center justify-between text-sm">
                    <Badge variant="outline">{category}</Badge>
                    <span className="font-medium">${amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}

            {insight && (
              <div
                className={`p-4 rounded-lg border flex items-start gap-3 ${
                  insight.type === "success"
                    ? "bg-success/10 border-success/20"
                    : insight.type === "warning"
                    ? "bg-income/10 border-income/20"
                    : insight.type === "danger"
                    ? "bg-destructive/10 border-destructive/20"
                    : "bg-primary/10 border-primary/20"
                }`}
              >
                <Lightbulb className="w-5 h-5 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-sm mb-1">AI Insight</p>
                  <p className="text-sm text-muted-foreground">{insight.message}</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">No data for this month</div>
        )}
      </CardContent>
    </Card>
  );
};

export default MonthlyReport;


