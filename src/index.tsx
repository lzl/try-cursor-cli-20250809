import { serve } from "bun";
import index from "./index.html";
import { insertFeedback, getFeedbacks } from "./db";

const server = serve({
  routes: {
    // Serve index.html for all unmatched routes.
    "/*": index,

    "/api/hello": {
      async GET(req) {
        return Response.json({
          message: "Hello, world!",
          method: "GET",
        });
      },
      async PUT(req) {
        return Response.json({
          message: "Hello, world!",
          method: "PUT",
        });
      },
    },

    "/api/hello/:name": async req => {
      const name = req.params.name;
      return Response.json({
        message: `Hello, ${name}!`,
      });
    },

    "/api/feedback": {
      async GET(req) {
        const url = new URL(req.url);
        const limitParam = url.searchParams.get("limit");
        const limit = limitParam ? Number(limitParam) : undefined;
        const feedback = getFeedbacks(limit);
        return Response.json({ feedback });
      },
      async POST(req) {
        try {
          const body = (await req.json()) as Partial<{
            name: string | null;
            email: string | null;
            rating: number | null;
            category: string | null;
            comment: string;
            page_url: string | null;
          }>;

          const created = insertFeedback({
            name: body.name ?? null,
            email: body.email ?? null,
            rating: body.rating ?? null,
            category: body.category ?? null,
            comment: body.comment ?? "",
            page_url: body.page_url ?? null,
          });
          return Response.json({ feedback: created }, { status: 201 });
        } catch (err) {
          const message = (err as Error).message || "Invalid request";
          return Response.json({ error: message }, { status: 400 });
        }
      },
    },
  },

  development: process.env.NODE_ENV !== "production" && {
    // Enable browser hot reloading in development
    hmr: true,

    // Echo console logs from the browser to the server
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);
