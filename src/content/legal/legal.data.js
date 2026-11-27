import { TERMS } from './terms.data.js';
import { PRIVACY } from './privacy.data.js';
import { LEGAL_TOKENS } from '../site.config.js';

export const PLACEHOLDER_PATTERN = /(\[[^\]]+\])/g;

export const isPlaceholder = (part) => /^\[[^\]]+\]$/.test(part);

const OPTIONAL = /— or delete this line\]/;

/** Swap [PLACEHOLDER] tokens for the values in site.config.js. */
const fillString = (s) => s.replace(PLACEHOLDER_PATTERN, (tok) => LEGAL_TOKENS[tok] ?? tok);

const fill = (node) => {
  if (typeof node === 'string') return fillString(node);
  if (Array.isArray(node)) {
    return node
      // drop optional lines (phone/address) the business has not provided
      .filter((item) => !(typeof item === 'string' && OPTIONAL.test(item) && [...item.matchAll(PLACEHOLDER_PATTERN)].some(([t]) => LEGAL_TOKENS[t] == null)))
      .map(fill);
  }
  if (node && typeof node === 'object') {
    return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, fill(v)]));
  }
  return node;
};

const LEGAL_DOCS = {
  terms: fill(TERMS),
  privacy: fill(PRIVACY),
};

export const findLegalDoc = (name) => LEGAL_DOCS[name] ?? null;
