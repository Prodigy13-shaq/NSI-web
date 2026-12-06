/**
 * NSI Configuration
 * Replace GOOGLE_CLIENT_ID & APPS_SCRIPT_URL after following SETUP_GUIDE.md.
 * Until configured, the site runs in Interactive Demo Mode so you can preview everything.
 */
export const CONFIG = {
  CLUB_NAME_EN: 'Nadi Sastera Islam',
  CLUB_NAME_AR: 'نادي الأدب الإسلامي',
  CLUB_ACRONYM: 'NSI',
  DRIVE_ROOT_FOLDER_ID: '1ISmP-asO0Od14r2rWIyOcvjbw26L59tL',
  DRIVE_ROOT_URL: 'https://drive.google.com/drive/folders/1ISmP-asO0Od14r2rWIyOcvjbw26L59tL?usp=sharing',

  // Paste your Google OAuth 2.0 Web Client ID here:
  GOOGLE_CLIENT_ID: '',

  // Paste your deployed Google Apps Script Web App URL here:
  APPS_SCRIPT_URL: '',
};

export const isConfigured = () =>
  Boolean(CONFIG.GOOGLE_CLIENT_ID && CONFIG.APPS_SCRIPT_URL);
