# Take-Home Test (TypeScript)

This is a template for a take-home test. See the [Instructions][Instructions]
for details on the activity.

**Set Up Your Repository**

1. On the top right corner of this page, click the "Use this template" button
2. Select "Create Your Own Repository" from the dropdown
3. Give the repository a name under your Github account, and click "Create a new repository"
4. Follow the below instructions to complete the exercise

**Submit Your Work**

Once you’ve completed the task, please add the `tracksuit-technical-test` Github user as a collaborator, and share the repo link with the talent manager.

<!-- Link definitions -->

[DenoInstall]: https://docs.deno.com/runtime/getting_started/installation/
[Flake]: ./flake.nix
[Instructions]: ./Instructions.md

## Setup

Install Deno 2 using your preferred method--typically this would be your
system's package manager. See [Deno's installation instructions][DenoInstall] to
find the command that's right for you.

<!-- deno-fmt-ignore-start -->

> [!Tip]
> Nix users can use `nix develop` to install tools declared in this repo's
> [Flake][] .

<!-- deno-fmt-ignore-end -->

This repo was developed against Deno 2.1.2.

## Common tasks

Most of the commands you'll need are provided by the Deno toolchain. You can run
tasks either from the repo root or within each package

### Running client and server

```sh
deno task dev
```

### Typechecking

```sh
deno check .
```

### Linting

```sh
deno lint
```

### Formatting

```
deno fmt
```

## Implementation Notes

### What was done

1. **Bug fixes:**
   - `ctx.response.body = 200` was overwriting the response body instead of setting the HTTP status code on the list-insights route
   - `useState<Insight>([])` was typed as a single object but used as an array — changed to `Insight[]`
   - `fetch().then(res => setInsights(res.json()))` was passing a Promise instead of resolved data — added proper `.then()` chain
   - Client schema used `brandId`/`date` but server sends `brand`/`createdAt` — aligned client to match server
   - `insertStatement()` in table helpers used string concatenation (SQL injection risk) — replaced with parameterized queries
   - Added 404 handling for insight-not-found on the lookup route
   - Properly typed `ctx.params` and removed blanket `no-explicit-any` lint suppression
   - Database table was never initialised on startup — added `CREATE TABLE IF NOT EXISTS` in `main.ts`

2. **New endpoints:**
   - `POST /insights` — creates an insight with `{ brand, text }` body. Server sets `createdAt`. Returns 201 with the created resource, or 400 on invalid input.
   - `DELETE /insights/:id` — deletes an insight by id. Returns 204 on success, 404 if not found.

3. **Frontend integration:**
   - AddInsight modal form wired to `POST /api/insights` with controlled brand select and text textarea
   - Delete (trash icon) wired to `DELETE /api/insights/:id`
   - Insights list refetches after create or delete operations

### Trade-offs

- **Simple refetch-all** after mutations instead of optimistic updates — keeps state management straightforward with no extra complexity for this scale
- **`createdAt` set server-side** — the server is the source of truth for timestamps, not the client
- **No new dependencies** — everything was implemented with the existing Oak, SQLite, React, and Zod stack
- **Kept the existing project structure** — new operations follow the same patterns as `list-insights` and `lookup-insight` for consistency
