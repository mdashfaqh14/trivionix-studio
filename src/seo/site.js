import { SITE } from '@/content/site.config.js';

export const SITE_NAME = `${SITE.brand} studio`;

export const DEFAULT_SEO = {
  title:
    `${SITE.brand} studio | ${SITE.tagline}`,
  description:
    `${SITE.brand} studio designs and builds websites, AI video and advertising for brands that want work built around their goals, not around a template.`,
  image: '/og-cover.webp',
  type: 'website',
};

export const ROUTE_SEO = {
  home: DEFAULT_SEO,

  terms: {
    title: `Terms of Use | ${SITE_NAME}`,
    description:
      `The terms that apply to using the ${SITE_NAME} website and to working with the studio.`,
  },

  privacy: {
    title: `Privacy Policy | ${SITE_NAME}`,
    description:
      `How ${SITE_NAME} collects, uses and stores personal data, and the choices you have over it.`,
  },

  'not-found': {
    title: `Page not found | ${SITE_NAME}`,
    description: 'The page you are after does not exist or has moved.',
    noindex: true,
  },
};

export const PLACEHOLDER_SEO = {
  title: `Your project | ${SITE_NAME}`,
  description:
    'The next case study in the archive is the one we have not made yet.',
  noindex: true,
};

export const PROJECT_SLUGS = ['site-director', 'kalk-studio', 'tidewright'];

export const SITEMAP_ROUTES = [
  { path: '/', priority: '1.0', changefreq: 'monthly' },
  ...PROJECT_SLUGS.map((slug) => ({
    path: `/project/${slug}`,
    priority: '0.8',
    changefreq: 'yearly',
  })),
  { path: '/terms', priority: '0.3', changefreq: 'yearly' },
  { path: '/privacy-policy', priority: '0.3', changefreq: 'yearly' },
];
