You are a senior full-stack engineer. Continue building DeenAthar, a free Islamic website that will later share its backend with a Flutter app. Work in the existing project in this folder. Do not start a new one.

FIRST
Read README.md and every file in app/, components/ and lib/. Then give me a short plan for Stage 1 only and start it.
Work on ONE stage at a time. At the end of each stage, stop, tell me how to test it, and wait for me to say "next".

PURPOSE
DeenAthar means a trace left by the deen. Tagline: "Leave a trace of good."
It helps Muslims read one ayah, say one du'a and pass it on to one person each day. It is intended as sadaqah jariyah.
Audience: Muslims in Sri Lanka first, then worldwide.
Languages: English first, then Tamil and Sinhala.

TECH STACK
- Next.js (App Router), React and TypeScript. Keep the versions in package.json.
- Plain CSS in app/globals.css. No Tailwind or UI library.
- Fonts from @fontsource: Bricolage Grotesque, Figtree, Amiri.
- adhan (npm) for prayer times.
- Supabase: PostgreSQL, Auth and Storage. Add only in Stage 4.
- GitHub for code. Cloudflare for DNS and security.
- Hosting: Vercel or Cloudflare. Ask me before choosing.
- Later: Umami (analytics), PayHere or PayPal (donations), Brevo or Resend (email), Firebase Cloud Messaging (push), Flutter (mobile app).
Do not use WordPress, jQuery, Google Tag Manager or session recording.

DESIGN
- Night #1B2350, Lamp #F4B740, Dusk #39458C, Haze #CDD5F0, Ground #E9EDF8, Page #FFFFFF.
- Logo: a gold doorway inside two arches. Reuse components/Logo.tsx.
- Reuse the existing navbar, buttons and card styles.
- Must work at 360px, 768px and 1280px wide.
- Accessible: keyboard use, visible focus, labels, 4.5:1 text contrast, 44px touch targets, correct lang and dir="rtl" on Arabic.

STAGES
1. Prayer times (/prayer-times)
- Use adhan. Show Fajr, Sunrise, Dhuhr, Asr, Maghrib and Isha, with the next prayer and a countdown.
- Let the visitor pick a Sri Lankan city or press "Use my location". Ask for location only after that press.
- Default: Muslim World League method and Shafi Asr. Let the visitor change both.
- Save choices in the browser only. Use the selected city's time zone (Asia/Colombo for Sri Lanka).
- Show: "Calculated times. Please confirm with your local mosque."
- Add tests for Colombo, Kandy, Jaffna and Trincomalee. Give me the results to compare with the ACJU timetable. Do not claim they match.
- Show the next prayer on the homepage.

2. Qibla (/qibla) and Tasbih (/tasbih)
- Qibla: use adhan's Qibla calculation. Show the bearing in degrees, plus a live compass on phones that support it. Handle denied permission.
- Tasbih: large tap area, target of 33, 99 or custom, reset with undo, saved in the browser.

3. Search engines and sharing
- Page titles, descriptions, Open Graph images, sitemap.xml, robots.txt and structured data.
- An image share card for the daily ayah, sized 1080x1350 for Instagram and WhatsApp.

4. Supabase and Du'as (/duas)
- Tables: duas, dua_translations, categories, sources, reviewers, daily_content, profiles.
- Each du'a stores Arabic, transliteration, translation by language, source book, reference number, grading, reviewer and status (draft, reviewed, published).
- Turn on Row Level Security for every table. The public reads published content only. Only admins can write.
- Save all schema changes as SQL migration files.
- Build categories, search, a du'a page, and "du'a of the day".
- Build a protected /admin area to add, review and publish du'as. The database must refuse to publish without a source and a reviewer.

5. Quran (/quran)
- Surah list, reading page, translation choice, font size, bookmark, last-read position and audio.
- Before coding, propose sources for the Arabic text, translations and audio, with a link to each licence. Wait for my approval.
- Never type, generate or alter Quran text yourself. Import it unchanged from the approved source and verify it after import.

6. Learn pages
- 99 Names, Prophet stories, Hadith and New to Islam, using the same source and review rules.

7. Tamil and Sinhala
- Routes /en, /ta and /si with a language menu in the navbar.
- Put all interface text in translation files. Mark unreviewed translations and do not publish them.

8. Launch
- Test speed, accessibility, security headers, error pages, backups and a privacy page.
- Give me a launch checklist for domain, Cloudflare and hosting.
- Before I accept donations, tell me the hosting plan's rules on this and check them in the official documentation.

RELIGIOUS CONTENT RULES
- Never invent or guess an ayah, hadith, du'a, translation, reference or grading.
- If a source is missing, write [NEEDS SOURCE] and keep the item as a draft.
- Do not give religious rulings. Direct those questions to a qualified scholar.
- Do not copy code, text, images or API data from myislam.org or any other site.

PRIVACY AND SECURITY
- Core features work without an account.
- Do not store location on the server. Do not sell or share worship habits.
- Keep secrets in .env.local and never commit them. Provide .env.example.
- Never expose the Supabase service role key to the browser.
- Validate all input on the server.

CODE RULES
- Small, readable components with clear names. I am a junior developer, so explain important decisions in simple English.
- Use the current official documentation for each library. Do not add a package without telling me why.
- Handle loading, empty, error and offline states.
- Ask before deleting files, changing the design or using a paid service.

A STAGE IS DONE ONLY WHEN
- npm run build passes and the tests pass.
- You have tested it on phone and desktop sizes with no console errors.
- You tell me: what you built, which files changed, how to test it, and what is not finished.
- You suggest a Git commit message.

Start now: read the project, show the Stage 1 plan, then build Stage 1.