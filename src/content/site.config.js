/**
 * Your business details — the ONE place to edit them.
 * Used by the footer, SEO tags and the Terms / Privacy pages.
 *
 * Any value left as null is treated as "not provided":
 * - optional lines in the legal pages (phone, address) are removed,
 * - required ones stay visible as a highlighted [PLACEHOLDER] so you can spot them.
 */
export const SITE = {
  brand: 'Trivionix',
  studioName: 'Trivionix Studio',
  tagline: 'Websites, AI video and advertising — built around your goals.',

  // TODO: replace with your real details
  email: 'hello@trivionix.demo',
  privacyEmail: null, // falls back to `email`
  phone: '+1 (569) 010-2026',
  address: null,

  // Contact form on static hosting (GitHub Pages): free key from https://web3forms.com
  // Enquiries are emailed to the address you registered the key with.
  // Leave null to use the built-in server instead (npm start + admin panel).
  web3formsKey: 'a5521e2b-13e2-4252-93b8-95a8a682df15',

  // TODO: legal details (required before publishing the legal pages)
  siteUrl: null, // e.g. 'https://trivionix.com'
  legalEntity: null, // e.g. 'Trivionix Studio LLC'
  country: null, // country of registration
  jurisdiction: null, // governing law, e.g. 'the laws of the State of New York'
  courts: null, // e.g. 'the courts of New York, USA'
  invoiceTerms: null, // e.g. 'invoices are due within 14 days'

  // TODO: privacy details — list only services you actually use
  dataProcessors: null, // e.g. 'Google Workspace, Stripe'
  formServices: 'Web3Forms (delivers contact-form messages to us by email)', // CRM / form / booking tools, if any
  analytics: null, // e.g. 'Plausible' or 'no third-party analytics cookies are used'
  adTracking: null, // e.g. 'none'
  retention: null, // e.g. '24 months'

  year: new Date().getFullYear(),
};

/** Values for the [PLACEHOLDER] tokens used in the legal texts. */
export const LEGAL_TOKENS = {
  '[BRAND]': SITE.brand,
  '[STUDIO NAME]': SITE.studioName,
  '[SITE URL]': SITE.siteUrl,
  '[LEGAL ENTITY NAME]': SITE.legalEntity,
  '[COUNTRY OF REGISTRATION]': SITE.country,
  '[GOVERNING JURISDICTION]': SITE.jurisdiction,
  '[CONTACT EMAIL]': SITE.email,
  '[PRIVACY EMAIL]': SITE.privacyEmail ?? SITE.email,
  '[PHONE — or delete this line]': SITE.phone,
  '[POSTAL ADDRESS — or delete this line]': SITE.address,
  '[COMPETENT COURTS — city / country]': SITE.courts,
  '[INVOICE PAYMENT TERM — for example: invoices are due within 7 days]': SITE.invoiceTerms,
  '[ACTUAL PROCESSORS — for example Google Workspace / Notion / Stripe]': SITE.dataProcessors,
  '[CRM / FORM / ANALYTICS / BOOKING SERVICES — if any]': SITE.formServices,
  '[ANALYTICS PROVIDER — or state that no third-party analytics cookies are used]': SITE.analytics,
  '[ADVERTISING AND TRACKING SERVICES — or “none”]': SITE.adTracking,
  '[RETENTION PERIOD — for example 12 or 24 months]': SITE.retention,
};
