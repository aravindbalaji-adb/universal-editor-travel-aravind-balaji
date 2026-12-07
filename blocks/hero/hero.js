import decorateHeroBanner, { FIELD_INDEX, getRow } from './variants/hero-banner.js';
import { getText } from '../../scripts/helper.js';

function decorateDefaultHero(rows, hasVariantRow) {
  if (hasVariantRow) rows[0].remove();
  // Drop leftover banner-only rows so they never render in the default style.
  rows.slice(FIELD_INDEX.eyebrow).forEach((row) => row.remove());
}

/**
 * Decorates the Hero block or its Hero Banner variant.
 *
 * @param {HTMLElement} block Hero block element.
 */
export default function decorate(block) {
  if (!block) return;

  try {
    const rows = [...(block.children ?? [])];
    const variant = getText(getRow(rows, 'variant'))
      .toLowerCase()
      .replace(/\s+/g, '-');
    const hasVariantRow = variant === 'default' || variant === 'hero-banner';

    if (variant === 'hero-banner') {
      block.classList.add('hero-banner');
    } else if (hasVariantRow) {
      block.classList.remove('hero-banner');
    }

    if (block.classList.contains('hero-banner')) {
      decorateHeroBanner(block);
    } else {
      decorateDefaultHero(rows, hasVariantRow);
    }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Unable to decorate hero.', error);
  }
}
