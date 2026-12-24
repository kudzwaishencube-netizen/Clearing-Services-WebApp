# Anchor Freight vehicle inventory

The React site uses Supabase Auth, Postgres and Storage. No local inventory or default password exists. Vercel and Netlify both serve the same application. The default project URL and publishable key are public client settings. Override both variables together for an isolated environment.

## Connect a fresh Supabase project

1. Create a dedicated project. Keep email/password sign-in enabled and turn off public signups in Authentication settings.
2. Run [the migration](supabase/migrations/202612240001_inventory.sql) once in the project's SQL Editor. It creates two tables and a public vehicle photo bucket. No existing vehicles are imported.
3. In Authentication → Users → Add user, create a confirmed staff account with an internal alias in the form `username@staff.example.com` and a new strong password. Enable Auto Confirm User. This domain is reserved for examples. No email is delivered. Use the dashboard for account recovery. Never reuse the old website password.
4. Copy the user's UUID from Authentication and run the following in SQL Editor, replacing the placeholder.

```sql
insert into public.inventory_staff (user_id) values ('REPLACE_WITH_AUTH_USER_UUID');
```

5. To use a different project, set these build variables on the intended Vercel and Netlify preview environments and redeploy. Use a separate project for production if previews must not modify live inventory.

| Variable | Value |
| --- | --- |
| VITE_INVENTORY_URL | Supabase project URL |
| VITE_INVENTORY_PUBLISHABLE_KEY | Public sb_publishable_ key from API Keys |

Never set a staff password, database password or privileged API key in a VITE variable. Only the authenticated user enrolled in inventory_staff can write. To revoke access remove the membership row. Sign in with just the username and password. Change the password in Supabase Auth and revoke sessions when staff leave.

## Verify before launch

Open /admin and confirm an incorrect password is rejected. Log in and publish a test vehicle with two images and specs. Open /#inventory in a separate private window, check both images and filters, then delete the test vehicle and confirm removal. The public list loads on page entry, on return to the tab and every 30 seconds while visible. Entered prices and specs are public. Only upload photos suitable for public viewing. Deleted files may remain in CDN caches temporarily.

## Local development

Copy .env.example to .env.local and fill in both public values. Run npm install, npm run dev, npm run lint and npm run build. For isolated SQL permission tests, install @electric-sql/pglite with npm install --no-save --package-lock=false @electric-sql/pglite and run node tests/inventory-policy.mjs from the repository root. These tests simulate the Supabase roles and storage schema in an ephemeral PostgreSQL instance.
