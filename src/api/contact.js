import { SITE } from '@/content/site.config.js';

/**
 * Where contact-form messages go. Two ways, chosen automatically:
 *
 * 1. Own server — when VITE_CONTACT_ENDPOINT is set (e.g. `/api/contact` with `npm start`).
 *    Messages are stored in the database and appear in the admin panel.
 * 2. Web3Forms — otherwise, when a Web3Forms access key is set (site.config.js
 *    `web3formsKey`, or VITE_WEB3FORMS_KEY). Messages are emailed to you. Used on
 *    static hosting such as GitHub Pages, where no server runs.
 *
 * With neither, the form reports that it cannot send (it never pretends to).
 */
const ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT || '';
const WEB3FORMS_KEY = (import.meta.env.VITE_WEB3FORMS_KEY ?? SITE.web3formsKey) || '';
const WEB3FORMS_URL = 'https://api.web3forms.com/submit';

const useServer = Boolean(ENDPOINT);
const useWeb3Forms = !useServer && Boolean(WEB3FORMS_KEY);

const TIMEOUT_MS = 15000;

export const hasContactEndpoint = () => useServer || useWeb3Forms;

const failure = (error, fields, retry = false) => ({
  ok: false,
  error,
  fields,
  ...(retry && { retry }),
});

const GENERIC_ERROR = 'The message did not send. Please try again.';
const NOT_CONFIGURED = `The contact form is not connected yet. Please email us at ${SITE.email}.`;

// A one-time ticket the server signs when the form opens. Without it the
// server refuses the message, which keeps out bots that post directly.
// Fails quietly: the submit then reports the problem. (Not used with Web3Forms.)
export async function fetchContactTicket() {
  if (!useServer) return '';
  try {
    const response = await fetch(`${ENDPOINT}/ticket`, {
      headers: { Accept: 'application/json' },
    });
    const body = await response.json().catch(() => null);
    return response.ok && typeof body?.ticket === 'string' ? body.ticket : '';
  } catch {
    return '';
  }
}

async function post(url, payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const body = await response.json().catch(() => null);
    return { response, body };
  } finally {
    clearTimeout(timer);
  }
}

// `ticket` comes from fetchContactTicket; `website` is the hidden field only
// bots fill in.
export async function submitContact(
  values,
  { page = '', ticket, website } = {},
) {
  if (!hasContactEndpoint()) {
    return failure(NOT_CONFIGURED);
  }

  try {
    if (useWeb3Forms) {
      const { response, body } = await post(WEB3FORMS_URL, {
        access_key: WEB3FORMS_KEY,
        subject: `New enquiry: ${values.projectType || 'project'} — ${SITE.brand}`,
        from_name: `${SITE.studioName} website`,
        name: values.name,
        email: values.email,
        'Project type': values.projectType,
        message: values.details,
        'Sent from page': page || '/',
        // Web3Forms' own bot trap: real visitors leave this empty
        botcheck: website || '',
      });
      if (!response.ok || body?.success !== true) {
        return failure(GENERIC_ERROR);
      }
      return { ok: true };
    }

    const { response, body } = await post(ENDPOINT, { ...values, page, ticket, website });
    if (!response.ok || !body?.ok) {
      return failure(
        body?.error || GENERIC_ERROR,
        body?.fields,
        body?.retry === true,
      );
    }
    return { ok: true };
  } catch {
    return failure(GENERIC_ERROR);
  }
}
