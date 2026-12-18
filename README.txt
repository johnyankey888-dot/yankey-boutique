YANKEY BOUTIQUE WEBSITE
=======================

WHAT IS INCLUDED
- index.html: customer-facing product website.
- admin.html: admin dashboard for adding, editing and deleting products.
- style.css: responsive blue, white, black and gold design.
- favicon.png: browser icon made from the supplied boutique image.
- store.js / admin.js: product display and dashboard functions.
- supabase-config.js: Supabase project URL and public key configuration.
- supabase-setup.sql: products, admin authorization, storage, and access policies.

WHATSAPP ORDER LINES
- +233 24 331 9797
- +233 20 459 8383

HOW TO OPEN
1. Extract this ZIP file.
2. Open the extracted folder in Visual Studio Code.
3. Install/enable the "Live Server" extension if needed.
4. Right-click index.html and choose "Open with Live Server".
5. Open the Admin link at the top, or visit admin.html.

ADMIN LOGIN
The public website has an Admin link that opens admin.html when both files are hosted together.
The dashboard URL is admin.html.
Admin sign-in uses a Supabase Auth email and password. Store changes are saved in Supabase
and appear on the shop page for all visitors.

SUPABASE SETUP
1. Create a Supabase project.
2. In Authentication, create and confirm the admin user whose ID is configured in
   supabase-setup.sql.
3. In the Supabase SQL Editor, run the full supabase-setup.sql script. It grants that user
   dashboard access and returns an authorized status.
4. Copy the Project URL and the publishable (or anon) key from Project Settings > API into
   supabase-config.js. Never put a service-role/secret key in this website.
5. Host all website files together over HTTPS. Sign in at admin.html with the admin user's
   Supabase Auth email and password.

The setup script adds the sample shop products. Products previously saved only in this
browser's localStorage are not automatically copied to Supabase.

Until Supabase is configured, the shop page continues to use this browser's localStorage.
The Supabase publishable/anon key is intended for browser use; Row Level Security in
supabase-setup.sql restricts product changes and image uploads to explicitly authorized
admin accounts.

Customer accounts/login are NOT included.
