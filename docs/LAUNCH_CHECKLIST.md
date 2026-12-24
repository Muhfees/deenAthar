# DeenAthar Launch Checklist

Use this checklist before pointing your live domain to production.

---

## 1. Hosting Choice & Donation Rules (Checked in Official Docs)

Before adding a PayHere or PayPal donation button to `/support`, review the hosting plan's official terms:

| Host | Free Plan Rules on Commercial Use & Donations | Official Documentation | Technical Fit for DeenAthar |
| --- | --- | --- | --- |
| **Vercel** | **Hobby (Free)** is strictly for **personal and non-commercial use**. Requesting payments or donations can trigger commercial-use restrictions or pause a Hobby project. To accept donations safely without policy risk, upgrade to **Vercel Pro** (paid). | [Vercel Terms of Service](https://vercel.com/legal/terms) & [Fair Use Guidelines](https://vercel.com/docs/limits/fair-use-guidelines) | Runs Next.js 15 + `next/og` (`ImageResponse` with local `@fontsource` fonts) out of the box with zero adapter setup. |
| **Cloudflare (Workers / Pages)** | **Free plan allows commercial use and voluntary donations**, provided you **never collect raw credit card numbers** on your own page (always redirect to a PCI-compliant hosted checkout like PayHere or PayPal) and stay within Free tier limits (**100,000 requests/day**, **10 ms CPU time per request**). | [Cloudflare Self-Serve Subscription Agreement](https://www.cloudflare.com/terms/) & [Workers Limits](https://developers.cloudflare.com/workers/platform/limits/) | Requires the OpenNext Cloudflare adapter (`@opennextjs/cloudflare`). Heavy SSR or PNG share-card generation can exceed the Free 10 ms CPU limit, so **Workers Paid ($5/month)** may be needed for reliable image generation. |

**Recommendation:**
- If you want **zero hosting cost right now while accepting voluntary external donations** (PayHere/PayPal hosted checkout), Cloudflare's Free plan permits donations, though check CPU limits on `/share/daily-ayah/image` (Workers Paid is $5/mo if needed).
- If you want the **simplest zero-config Next.js 15 hosting**, Vercel Hobby is great while DeenAthar has **no donation links yet**, and upgrade to Vercel Pro before turning on donations.

---

## 2. Domain & Cloudflare DNS / Security

- [ ] Register your domain (e.g., `deenathar.org`) and add it to **Cloudflare** (free DNS + security).
- [ ] Update your domain registrar's nameservers to Cloudflare's assigned nameservers.
- [ ] In Cloudflare **SSL/TLS -> Overview**, set encryption mode to **Full (strict)**.
- [ ] In Cloudflare **SSL/TLS -> Edge Certificates**, enable **Always Use HTTPS** and **Automatic HTTPS Rewrites**.
- [ ] Add DNS records pointing `@` and `www` to your chosen host (Vercel or Cloudflare Workers/Pages) and redirect `www` -> apex (or apex -> `www`) consistently.
- [ ] Enable Cloudflare **Bot Fight Mode** (free) and verify `/robots.txt` and `/sitemap.xml` remain accessible to search engines.

---

## 3. Environment Variables & Hosting Setup

- [ ] Push your code to a private or public **GitHub** repository (confirm `.env.local` is **never** committed).
- [ ] Set these environment variables in your hosting dashboard:
  - `NEXT_PUBLIC_SITE_URL=https://your-domain.org`
  - `NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY=...`
- [ ] Confirm `SUPABASE_SERVICE_ROLE_KEY` is **never** added as a `NEXT_PUBLIC_*` variable or exposed to the browser.
- [ ] In Supabase Dashboard -> **Authentication -> URL Configuration**, set **Site URL** to `https://your-domain.org` and add `https://your-domain.org/**` to Redirect URLs.

---

## 4. Database Migrations & Backups

- [ ] Run all SQL migrations in order in Supabase:
  1. `supabase/migrations/202612240001_stage4_duas_schema.sql`
  2. `supabase/migrations/202612240002_stage4_rls_policies.sql`
  3. `supabase/migrations/202612240003_stage6_learn_schema.sql`
- [ ] Verify Row Level Security (RLS) is enabled on all 9 tables:
  - `profiles`, `categories`, `sources`, `reviewers`, `duas`, `dua_translations`, `daily_content`, `learn_items`, `learn_item_translations`.
- [ ] Promote your own account to `'admin'` in `public.profiles` and verify non-admin accounts cannot open `/admin` or write to any table.
- [ ] **Backups:**
  - On **Supabase Pro**, confirm automated daily backups are enabled in **Database -> Backups**.
  - On **Supabase Free** (which does not include automated point-in-time recovery), run a weekly logical backup using `pg_dump` (store the `.sql` dump in encrypted cloud storage, **never** commit database dumps containing user emails to a public Git repo):
    ```powershell
    pg_dump "$env:SUPABASE_DB_URL" --format=custom --no-owner --file="deenathar-backup-$(Get-Date -Format yyyy-MM-dd).dump"
    ```
  - Keep `supabase/migrations/` and `data/quran/raw/` versioned in Git and run `npm run quran:verify` after any Quran data update.

---

## 5. Speed, Accessibility & Security Verification

- [ ] Run `npm run quran:verify`, `npm test`, and `npm run build` locally with zero errors.
- [ ] Test every key route on production HTTPS:
  - `/`, `/en`, `/ta`, `/prayer-times`, `/qibla`, `/tasbih`, `/quran`, `/quran/1`, `/duas`, `/99-names`, `/prophet-stories`, `/hadith`, `/new-to-islam`, `/share/daily-ayah`, `/privacy`, `/admin/login`.
- [ ] Test a missing URL (e.g., `/this-page-does-not-exist` and `/si`) and confirm the custom **404** page appears cleanly.
- [ ] Test on **360px**, **768px**, and **1280px** viewports with zero horizontal scrolling and zero browser console errors.
- [ ] Test **Qibla live compass** and **Use my location** on a real phone over HTTPS (and verify denying permission shows a clear message).
- [ ] Test **keyboard navigation** (`Tab`, `Shift+Tab`, `Enter`, `Escape`) on the navbar dropdowns, mobile drawer, prayer controls, Tasbih counter, and Quran reader.
- [ ] Run **Google PageSpeed Insights / Lighthouse** on `/`, `/prayer-times`, and `/quran/1` — aim for **90+ Performance** and **95+ Accessibility / Best Practices / SEO**.
- [ ] Check security headers at `https://securityheaders.com` — verify `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security` are present.
- [ ] Submit `https://your-domain.org/sitemap.xml` in **Google Search Console**.
