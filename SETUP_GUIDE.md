# NSI (نادي الأدب الإسلامي) — $0 Setup & Deployment Guide

This project is **100% free ($0/month)**:
- **Frontend:** Static HTML/CSS/JS + Three.js WebGL hosted on **GitHub Pages** (`Prodigy13-shaq`).
- **Backend & Storage:** **Google Apps Script + Google Sheets + Google Drive**, scoped strictly to your Drive folder:
  `https://drive.google.com/drive/folders/1ISmP-asO0Od14r2rWIyOcvjbw26L59tL`

---

## Step 1: Deploy the Google Apps Script Backend
1. Sign in to Google with the account that owns the NSI Drive folder.
2. Go to [script.google.com](https://script.google.com) → **New project**.
3. Copy the entire contents of `backend/Code.gs` and paste it into the editor.
4. Add your Admin Gmail(s) inside `ADMIN_EMAILS`:
   ```javascript
   const ADMIN_EMAILS = [
     'your.admin.email@gmail.com'
   ];
   ```
5. Click **Run** on the `setupNSIWorkspace` function once and grant Drive/Sheets permissions.
   - This automatically creates `01_Programs_Media`, `02_ePanduan`, `03_Notes`, `04_Magazines`, and `NSI_Database` **inside your `1ISmP-asO0Od14r2rWIyOcvjbw26L59tL` folder**.
6. Click **Deploy → New deployment → Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
7. Copy the generated **Web App URL**.

---

## Step 2: Create a Free Google OAuth Client ID (for Gmail Sign-In)
1. Go to [console.cloud.google.com](https://console.cloud.google.com) → Create a free project (no billing needed).
2. Go to **APIs & Services → OAuth consent screen** → External → Add App Name (`NSI Portal`).
3. Go to **Credentials → Create Credentials → OAuth client ID → Web application**.
4. Under **Authorized JavaScript origins**, add:
   - `https://prodigy13-shaq.github.io`
   - `http://localhost:8000` (for local testing)
5. Copy the **Client ID**.

---

## Step 3: Connect Frontend & Publish on GitHub Pages
1. Open `js/config.js` and paste your `GOOGLE_CLIENT_ID` and `APPS_SCRIPT_URL`.
2. Push this folder to a public repository on your GitHub (`Prodigy13-shaq`), e.g. `nsi-portal`.
3. In the GitHub repo: **Settings → Pages → Source: Deploy from a branch (`main` / root)**.
4. Your site will be live at `https://prodigy13-shaq.github.io/nsi-portal/`.

---

## Step 4: Connect Supabase (Auth, Demographics & Live Discussion Room)
The portal works out of the box in **Interactive Preview Mode** (`localStorage`). To enable live Student/Lecturer/Admin accounts, persistent Gender Demographics sync, and Realtime Chat across devices for **$0/month**:

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query** in your Supabase dashboard.
3. Copy the entire contents of `supabase/schema.sql` and click **Run**.
   - This creates `profiles` (with auto-signup trigger), `batch_demographics` (seeded with Mansoura, Qaysar, Adraa, and Ihtiyat), `chat_messages`, Row-Level Security (RLS) policies, and Realtime publication.
4. *(Optional)* To enable **Continue with Google** inside Supabase Auth:
   - Go to **Authentication → Providers → Google**, enable it, and paste your Google OAuth Client ID & Secret, adding your Supabase callback URL (`https://<your-project-ref>.supabase.co/auth/v1/callback`) to Google Cloud Console.
5. Sign up once on your deployed site (or create a user in **Authentication → Users**), then promote your first NSI Committee Admin in **SQL Editor**:
   ```sql
   update public.profiles
   set role = 'admin', status = 'approved'
   where email = 'your.admin.email@gmail.com';
   ```
   *(To promote a verified FPBU lecturer account, set `role = 'lecturer'` in the same way.)*
6. Go to **Project Settings → API** in Supabase, copy your **Project URL** and **anon public key**, and paste them into `js/config.js`:
   ```javascript
   SUPABASE_URL: 'https://your-project-ref.supabase.co',
   SUPABASE_ANON_KEY: 'your-anon-public-key',
   ```

---

## Step 5: Re-deploy `backend/Code.gs` for Obsidian Drive Vault & Admin-Only Uploads
If you deployed an earlier version of `backend/Code.gs`, update it in Google Apps Script so the **Obsidian Notes & Past Year Papers Drive Vault** and **Admin-only upload enforcement** are active:
1. Replace your Apps Script code with the updated `backend/Code.gs`.
2. Run `setupNSIWorkspace` once so `05_Past_Year_Papers` is created inside `1ISmP-asO0Od14r2rWIyOcvjbw26L59tL`.
3. Click **Deploy → Manage deployments → Edit (pencil icon) → Version: New version → Deploy** so your existing `APPS_SCRIPT_URL` serves `getDriveVaultTree` and `uploadVaultFile` (Admin-only).
