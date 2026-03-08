import { Database } from "@db/sqlite";
import * as oak from "@oak/oak";
import * as path from "@std/path";
import { Port } from "../lib/utils/index.ts";
import createInsight from "./operations/create-insight.ts";
import deleteInsight from "./operations/delete-insight.ts";
import listInsights from "./operations/list-insights.ts";
import lookupInsight from "./operations/lookup-insight.ts";
import { createTable } from "./tables/insights.ts";

console.log("Loading configuration");

const env = {
  port: Port.parse(Deno.env.get("SERVER_PORT")),
};

const dbFilePath = path.resolve("tmp", "db.sqlite3");

console.log(`Opening SQLite database at ${dbFilePath}`);

await Deno.mkdir(path.dirname(dbFilePath), { recursive: true });
const db = new Database(dbFilePath);

db.exec(createTable);

console.log("Initialising server");

const router = new oak.Router();

router.get("/_health", (ctx) => {
  ctx.response.body = "OK";
  ctx.response.status = 200;
});

router.get("/insights", (ctx) => {
  const result = listInsights({ db });
  ctx.response.body = result;
  ctx.response.status = 200;
});

router.get("/insights/:id", (ctx) => {
  const id = Number(ctx.params.id);
  const result = lookupInsight({ db, id });
  if (result) {
    ctx.response.body = result;
    ctx.response.status = 200;
  } else {
    ctx.response.status = 404;
    ctx.response.body = { error: "Insight not found" };
  }
});

router.post("/insights", async (ctx) => {
  const body = await ctx.request.body.json();
  const brand = Number(body.brand);
  const text = String(body.text ?? "");

  if (!Number.isInteger(brand) || brand < 0 || !text.trim()) {
    ctx.response.status = 400;
    ctx.response.body = { error: "Invalid input: brand (integer >= 0) and text (non-empty string) are required" };
    return;
  }

  const result = createInsight({ db, brand, text });
  ctx.response.body = result;
  ctx.response.status = 201;
});

router.delete("/insights/:id", (ctx) => {
  const id = Number(ctx.params.id);
  const deleted = deleteInsight({ db, id });
  if (deleted) {
    ctx.response.status = 204;
  } else {
    ctx.response.status = 404;
    ctx.response.body = { error: "Insight not found" };
  }
});

const app = new oak.Application();

app.use(router.routes());
app.use(router.allowedMethods());

app.listen(env);
console.log(`Started server on port ${env.port}`);
