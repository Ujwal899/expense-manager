import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, CheckCircle } from "lucide-react";
import { toast } from "sonner";

interface FriendLoansProps {
  userId: string;
}

interface Loan {
  id: string;
  friend_name: string;
  amount: number;
  type: "borrowed_from" | "lent_to";
  date: string;
  is_settled: boolean;
  reason: string | null;
}

const FriendLoans = ({ userId }: FriendLoansProps) => {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLoans();

    const channel = supabase
      .channel("loans-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "friend_loans",
          filter: `user_id=eq.${userId}`,
        },
        () => fetchLoans()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const fetchLoans = async () => {
    const { data } = await supabase
      .from("friend_loans")
      .select("*")
      .eq("user_id", userId)
      .eq("is_settled", false)
      .order("date", { ascending: false });

    setLoans((data || []) as Loan[]);
    setLoading(false);
  };

  const handleSettle = async (id: string) => {
    const { error } = await supabase
      .from("friend_loans")
      .update({ is_settled: true })
      .eq("id", id);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Loan marked as settled!");
      fetchLoans();
    }
  };

  return (
    <Card className="shadow-card border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          Friend Loans
        </CardTitle>
        <CardDescription>Track money borrowed and lent</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8 text-muted-foreground">Loading...</div>
        ) : loans.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No active loans. All settled!
          </div>
        ) : (
          <div className="space-y-3">
            {loans.map((loan) => (
              <div
                key={loan.id}
                className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:border-border transition-colors"
              >
                <div className="flex-1">
                  <p className="font-medium">{loan.friend_name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge
                      variant={loan.type === "borrowed_from" ? "destructive" : "default"}
                      className="text-xs"
                    >
                      {loan.type === "borrowed_from" ? "Borrowed from" : "Lent to"}
                    </Badge>
                    {loan.reason && (
                      <span className="text-xs text-muted-foreground">{loan.reason}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`font-semibold ${
                      loan.type === "borrowed_from" ? "text-destructive" : "text-income"
                    }`}
                  >
                    ${parseFloat(loan.amount.toString()).toFixed(2)}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleSettle(loan.id)}
                    className="h-8"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Settle
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default FriendLoans;


