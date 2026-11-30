import {Facet} from '@codemirror/state';

export const defaultOptInMarker = '#check-stages';

export const optInMarker = Facet.define<string, string>({
  combine: ([marker = defaultOptInMarker]) => marker
});

// Match Obsidian's tag delimiters while allowing Unicode names.
const tagDelimiters = /[\s\u2000-\u206f\u2e00-\u2e7f!"#$%&'()*+,.:;<=>?@[\\\]^`{|}~]/;

export function normalizeOptInMarker(value: unknown): string | undefined {
  if (typeof value !== 'string' || /[\r\n\u2028\u2029]/.test(value)) return;
  return value.trim() || undefined;
}

export function asObsidianTag(marker: string): string | undefined {
  if (!marker.startsWith('#')) return;
  const name = marker.slice(1);
  if (!name || /^\d+$/.test(name) || tagDelimiters.test(name)) return;
  return marker.toLowerCase();
}
