/**
 * NSI Configuration
 * Replace GOOGLE_CLIENT_ID, APPS_SCRIPT_URL, SUPABASE_URL & SUPABASE_ANON_KEY
 * after following SETUP_GUIDE.md.
 * Until configured, the site runs in Interactive Preview Mode so you can preview everything.
 */
export const CONFIG = {
  CLUB_NAME_EN: 'Nadi Sastera Islam',
  CLUB_NAME_AR: 'نادي الأدب الإسلامي',
  CLUB_ACRONYM: 'NSI',
  DRIVE_ROOT_FOLDER_ID: '1ISmP-asO0Od14r2rWIyOcvjbw26L59tL',
  DRIVE_ROOT_URL: 'https://drive.google.com/drive/folders/1ISmP-asO0Od14r2rWIyOcvjbw26L59tL?usp=sharing',
  DRIVE_PAST_PAPERS_FOLDER_ID: '1yd_l4qRLdZAdLRad04Pj8zuGdFSfly7n',
  DRIVE_PAST_PAPERS_URL: 'https://drive.google.com/drive/folders/1yd_l4qRLdZAdLRad04Pj8zuGdFSfly7n?usp=sharing',
  FPBU_LECTURERS_URL: 'https://fpbu.usim.edu.my/arabic-language-and-islamic-literature/',

  // Paste your Google OAuth 2.0 Web Client ID here:
  GOOGLE_CLIENT_ID: '',

  // Paste your deployed Google Apps Script Web App URL here:
  APPS_SCRIPT_URL: '',

  // Paste your Supabase Project URL and Anon Key here:
  SUPABASE_URL: 'https://nmgbonbbwbmcnfferhea.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_bygmyKMWKARG_CeRCwWXow_yA3zVr8b',
};

export const isConfigured = () =>
  Boolean(CONFIG.GOOGLE_CLIENT_ID && CONFIG.APPS_SCRIPT_URL);

export const isSupabaseConfigured = () =>
  Boolean(CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY);
