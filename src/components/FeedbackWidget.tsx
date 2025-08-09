import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { MessageSquare, X } from "lucide-react";

export function FeedbackWidget() {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSuccess(null);
  }, [open]);

  const pageUrl = useMemo(() => {
    try {
      return location.href;
    } catch {
      return null;
    }
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    const form = e.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: (formData.get("name") || "").toString().trim() || null,
      email: (formData.get("email") || "").toString().trim() || null,
      rating: formData.get("rating") ? Number(formData.get("rating")) : null,
      category: (formData.get("category") || "").toString().trim() || null,
      comment: (formData.get("comment") || "").toString().trim(),
      page_url: pageUrl,
    };

    if (!payload.comment) {
      setSubmitting(false);
      setError("Please enter your feedback.");
      return;
    }

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Request failed with ${res.status}`);
      }

      setSuccess("Thanks! Your feedback was submitted.");
      form.reset();
      setOpen(false);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 bg-black/30" onClick={() => setOpen(false)} />
      )}

      <div
        className={cn(
          "fixed z-50 bottom-4 right-4 w-[92vw] max-w-md transition-all",
          open ? "translate-y-0 opacity-100" : "translate-y-2 opacity-100"
        )}
      >
        {open && (
          <Card className="mb-3 shadow-lg border-muted bg-card/95 backdrop-blur">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">We value your feedback</CardTitle>
                <Button size="icon" variant="ghost" onClick={() => setOpen(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <form className="space-y-3" onSubmit={onSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input name="name" placeholder="Name (optional)" />
                  <Input name="email" placeholder="Email (optional)" type="email" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Select name="rating">
                    <SelectTrigger>
                      <SelectValue placeholder="Rating (1-5)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5 - Excellent</SelectItem>
                      <SelectItem value="4">4 - Good</SelectItem>
                      <SelectItem value="3">3 - Okay</SelectItem>
                      <SelectItem value="2">2 - Poor</SelectItem>
                      <SelectItem value="1">1 - Bad</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select name="category">
                    <SelectTrigger>
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bug">Bug</SelectItem>
                      <SelectItem value="feature">Feature</SelectItem>
                      <SelectItem value="ux">UX</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Textarea name="comment" placeholder="Your feedback (required)" required rows={4} />

                {error && <p className="text-sm text-red-600">{error}</p>}
                {success && <p className="text-sm text-green-600">{success}</p>}

                <div className="flex items-center justify-end gap-2 pt-1">
                  <Button type="button" variant="ghost" onClick={() => setOpen(false)} disabled={submitting}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? "Submitting..." : "Submit"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <Button
          size="lg"
          className="rounded-full shadow-lg"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close feedback" : "Open feedback"}
        >
          <MessageSquare className="h-5 w-5 mr-2" />
          {open ? "Close" : "Feedback"}
        </Button>
      </div>
    </>
  );
}
