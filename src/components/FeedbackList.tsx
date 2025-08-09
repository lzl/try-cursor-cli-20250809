import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Feedback = {
  id: number;
  name: string | null;
  email: string | null;
  rating: number | null;
  category: string | null;
  comment: string;
  page_url: string | null;
  created_at: string;
};

export function FeedbackList({ limit = 5 }: { limit?: number }) {
  const [items, setItems] = useState<Feedback[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/feedback?limit=${limit}`);
        if (!res.ok) throw new Error(`Failed to load feedback (${res.status})`);
        const data = (await res.json()) as { feedback: Feedback[] };
        if (!cancelled) setItems(data.feedback);
      } catch (err) {
        if (!cancelled) setError((err as Error).message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [limit]);

  return (
    <div className="mx-auto w-full max-w-2xl text-left mt-8">
      <Card className="bg-card/50 backdrop-blur-sm border-muted">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Recent Feedback</CardTitle>
        </CardHeader>
        <CardContent>
          {error && <p className="text-sm text-red-600">{error}</p>}
          {!items && !error && <p className="text-sm text-muted-foreground">Loading…</p>}
          {items && items.length === 0 && (
            <p className="text-sm text-muted-foreground">No feedback yet. Be the first!</p>
          )}
          <ul className="space-y-3">
            {items?.map(item => (
              <li key={item.id} className="border border-input rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium">
                    {item.name || item.email || "Anonymous"}
                    {item.category && (
                      <span className="ml-2 text-xs text-muted-foreground">({item.category})</span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(item.created_at).toLocaleString()}
                  </div>
                </div>
                {item.rating != null && (
                  <div className="mt-1 text-xs text-muted-foreground">Rating: {item.rating}/5</div>
                )}
                <p className="mt-2 text-sm whitespace-pre-wrap">{item.comment}</p>
                {item.page_url && (
                  <a href={item.page_url} className="mt-2 inline-block text-xs text-primary underline" target="_blank" rel="noreferrer">
                    View context
                  </a>
                )}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
