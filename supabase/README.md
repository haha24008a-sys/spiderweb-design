# Spiderweb Design backend setup (one time, about 15 minutes)

Until these steps are done the site runs in demo mode: the chatbot answers from a built-in FAQ,
quotes go to WhatsApp only, and the client portal shows a sample project.

1. Create a new Supabase project (free tier is fine) at supabase.com.
2. SQL Editor: paste and run `schema.sql`.
3. Authentication > Providers > Email: keep it on, no password needed: clients sign in with a one-time email link.
   Authentication > URL Configuration: set Site URL to the live site, and add
   `http://localhost:5190/portal.html` plus the live `/portal.html` to Redirect URLs.
4. Get an Anthropic API key: sign in at console.anthropic.com (separate from claude.ai) > API keys.
   Set it as a function secret yourself (do not paste it into any file):
       npx supabase login
       npx supabase link --project-ref <your-ref>
       npx supabase secrets set ANTHROPIC_API_KEY=<your key>
       npx supabase functions deploy concierge --no-verify-jwt
5. In `functions/concierge/index.ts`, add your live domain to ORIGINS if it is not GitHub Pages.
6. Put the project URL and anon key in `../config.js`.

Adding a client to the portal: Table Editor > projects > insert a row with their email, project name,
stage (0 Discover, 1 Design, 2 Build, 3 Live), progress %, next step and demo link. Add invoices the same way.
Change requests from clients appear in the `requests` table; new quotes in `quotes`.
