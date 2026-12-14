/**
 * Site adapter for the automation API: how chatgptsecret.com stores articles and products.
 * The routes and rules are in ./handler.ts, which is the same in every site.
 */
import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "../../db";
import { posts as postTable } from "../../db/schema";
import {
  iso,
  type AutomationPost,
  type DraftInput,
  type SiteAdapter,
} from "./handler";

const T = postTable;
type Row = typeof T.$inferSelect;

const database = () => getDb();

/** Markdown bodies are stored as sent; the site renders Markdown without raw HTML. */
const clean = (body: string) => body;

function toPost(r: Row, withBody = false): AutomationPost {
  return {
    id: String(r.id),
    slug: r.slug,
    title: r.title,
    status: r.published ? "published" : "draft",
    path: "/" + r.slug,
    publishedAt: iso(r.publishedAt),
    updatedAt: iso(r.updatedAt),
    excerpt: r.excerpt ?? "",
    ...(withBody && { body: r.content }),
  };
}

const isArticle = undefined;

const products = null;

export const site: SiteAdapter = {
  site: "chatgptsecret.com",
  bodyFormat: "markdown",
  products,

  async listPosts({ status, limit, offset }) {
    const byStatus = status === "published" ? eq(T.published, true) : status === "draft" ? eq(T.published, false) : undefined;
    const rows = await database()
      .select()
      .from(T)
      .where(and(isArticle, byStatus))
      .orderBy(desc(T.publishedAt), T.slug)
      .limit(limit)
      .offset(offset);
    return rows.map((r) => toPost(r));
  },

  async getPost(slug) {
    const [row] = await database().select().from(T).where(and(isArticle, eq(T.slug, slug))).limit(1);
    return row ? toPost(row, true) : null;
  },

  async updateBody(slug, body) {
    const [row] = await database()
      .update(T)
      .set({ content: clean(body), updatedAt: new Date() })
      .where(and(isArticle, eq(T.slug, slug)))
      .returning();
    return row ? toPost(row, true) : null;
  },

  async createDraft(input: DraftInput) {
    const [row] = await database()
      .insert(T)
      .values({ slug: input.slug, title: input.title, excerpt: input.excerpt ?? "", content: clean(input.body), published: false })
      .returning();
    return toPost(row, true);
  },

  revalidate(path) {
    if (path) revalidatePath(path);
    revalidatePath("/", "layout");
  },
};
