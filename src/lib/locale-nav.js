// Where the language picker goes when a locale is chosen: the chosen locale's
// page. Every locale is a single page, so there is no deeper path to match.
import { localeToSlug } from './locales.js';

/**
 * @param {string} _pathname current path (unused: each locale is one page)
 * @param {string} toValue picker locale value being chosen (e.g. "zh_001", "en")
 * @returns {Promise<string>} path to navigate to
 */
export async function pathForLocale(_pathname, toValue) {
	return `/${localeToSlug(toValue)}/`;
}
