export interface Route {
  path: string;
  label: string;
  pageFile: string;
}

export const routes: Route[] = [
  { path: '/', label: 'Home', pageFile: 'HomePage' },
  { path: '/alliances', label: 'Alliance Management', pageFile: 'AlliancesPage' },
  { path: '/admin', label: 'Content Manager', pageFile: 'AdminPage' },
  { path: '/terms', label: 'Terms and Conditions', pageFile: 'TermsPage' },
  { path: '/privacy', label: 'Privacy Policy', pageFile: 'PrivacyPage' },
];
