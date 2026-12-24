import { getStore } from "@netlify/blobs";

// GET returns the view count. POST adds one view and returns the new count.
export default async (request, context) => {
  if (request.method !== "GET" && request.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: { allow: "GET, POST" } });
  }

  // Deploy previews keep their own count, so testing never changes the real one.
  const live = context.deploy.context === "production";
  const store = getStore({ name: live ? "views" : "views-preview", consistency: "strong" });

  // Retry when another visitor updated the count at the same moment.
  for (let attempt = 0; attempt < 10; attempt++) {
    const current = await store.getWithMetadata("views", { type: "json" });
    const views = current ? current.data : Number(process.env.VIEWS_START) || 0;

    if (request.method === "GET") return reply(views);

    const { modified } = await store.setJSON(
      "views",
      views + 1,
      current ? { onlyIfMatch: current.etag } : { onlyIfNew: true },
    );
    if (modified) return reply(views + 1);

    await new Promise((done) => setTimeout(done, Math.random() * 50));
  }

  return new Response("Busy, try again", { status: 503 });
};

const reply = (views) => Response.json({ views }, { headers: { "cache-control": "no-store" } });

export const config = { path: "/api/views" };
