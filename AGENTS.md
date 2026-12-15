<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Dark-only theme: tokens live in `:root` of src/styles.css (no light palette); components use semantic tokens (`border-border-strong`, `text-info`, …), never raw colors. Why: the brand is a single obsidian look.
- Shared class strings for buttons, tags and cards live in src/components/site/ui.ts. Why: one place to restyle them.
- Public pages wrap their content in `SiteLayout` (navbar + footer); dashboard pages are children of the src/routes/dashboard.tsx layout (sidebar + top bar), which sends signed-out visitors to /login. Why: a pathless layout would collide with index.tsx on `/`.
- Site copy and catalog data (projects, mentors, opportunities) live in src/lib/content.ts; its `demo*` exports feed only the home-page preview. Why: public pages and the dashboard share one catalog.
- Animation uses framer-motion; scroll reveals go through `Reveal`. Reduced motion is handled once by `MotionConfig` in __root.tsx.
- Accounts are local-only: the student's profile and whole journey are one `AppState`, held by `AppStateProvider` (src/lib/app-state.tsx, mounted in __root.tsx) and saved to localStorage; passwords are never stored. Why: the user asked for Context + localStorage.
- Every AppState change is a pure function in src/lib/journey.ts that takes `now`; components call the provider's actions and derive numbers with journey.ts selectors, never by hand. Why: one tested source for progress and KPIs.
- Mentor review is simulated by `advance()` in journey.ts on a timer in the provider. Why: there is no mentor side yet.
