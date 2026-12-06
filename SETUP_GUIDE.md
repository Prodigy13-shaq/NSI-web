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
