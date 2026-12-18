export interface NavItem {
  label: string;
  href: string;
  children?: NavItem[];
}

// AI-enabled fraud is part of the cyber intelligence service, so it is nested
// under it in every menu.
export const services: NavItem[] = [
  { label: 'Investigative due diligence', href: '/services.html#investigative-due-diligence' },
  { label: 'Competitive intelligence', href: '/services.html#competitive-intelligence' },
  { label: 'Litigation support', href: '/services.html#litigation-support' },
  { label: 'Organisational intelligence audit', href: '/services.html#organisational-intelligence-audit' },
  {
    label: 'Cyber intelligence',
    href: '/services.html#cyber-intelligence',
    children: [{ label: 'AI-enabled fraud and impersonation', href: '/services.html#ai-enabled-fraud-and-impersonation' }],
  },
];

export const nav: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About CCI', href: '/about.html' },
  { label: 'Services', href: '/services.html', children: services },
  { label: 'Sectors', href: '/sectors.html' },
  { label: 'Case studies', href: '/case-studies.html' },
  { label: 'Publications', href: '/publications.html' },
  { label: 'Contact', href: '/Contact.html' },
];
