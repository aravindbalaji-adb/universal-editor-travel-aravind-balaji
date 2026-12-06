import { moveInstrumentation } from '../../scripts/scripts.js';

const FIELD_INDEX = {
  variant: 0,
  image: 1, // imageAlt is merged into the image cell by Universal Editor
  text: 2,
  eyebrow: 3,
  heading: 4,
  description: 5,
  primaryCtaLabel: 6,
  primaryCtaLink: 7,
  secondaryCtaLabel: 8,
  secondaryCtaLink: 9,
};

function getRow(rows, fieldName) {
  return rows?.[FIELD_INDEX[fieldName]] ?? null;
}

function getText(row) {
  const paragraphs = row?.querySelectorAll('p');
  if (paragraphs?.length > 1) {
    return [...paragraphs].map((p) => p.textContent.trim()).filter(Boolean).join(' ');
  }
  return row?.textContent?.trim() ?? '';
}

function getLink(row) {
  const anchor = row?.querySelector('a[href]') ?? null;
  const anchorHref = anchor?.getAttribute('href')?.trim() ?? '';

  return anchorHref || getText(row);
}

// Keeps the Universal Editor field binding so the field stays in the content tree.
function moveFieldInstrumentation(row, target) {
  if (!row || !target) return;

  const selector = '[data-aue-prop], [data-richtext-prop]';
  const source = row.matches(selector) ? row : row.querySelector(selector);

  if (source) moveInstrumentation(source, target);
}

function createTextElement(tagName, className, value, row) {
  const text = value?.trim() ?? '';

  if (!text) return null;

  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  moveFieldInstrumentation(row, element);

  return element;
}

function isExternalLink(href) {
  try {
    const url = new URL(href, window.location.origin);

    return url.origin !== window.location.origin;
  } catch {
    return false;
  }
}

function createCta(label, href, variant, labelRow) {
  const normalizedLabel = label?.trim() ?? '';
  const normalizedHref = href?.trim() ?? '';

  if (!normalizedLabel || !normalizedHref) return null;

  const external = isExternalLink(normalizedHref);
  const cta = document.createElement('a');

  cta.className = `button primary hero-banner-cta hero-banner-cta-${variant}`;
  cta.href = normalizedHref;
  cta.textContent = normalizedLabel;
  cta.dataset.linkType = external ? 'external' : 'internal';
  moveFieldInstrumentation(labelRow, cta);

  if (external) {
    cta.target = '_blank';
    cta.rel = 'noopener noreferrer';
    cta.setAttribute(
      'aria-label',
      `${normalizedLabel} (opens in a new tab)`,
    );
  }

  return cta;
}

function configureImage(image) {
  if (!image) return;

  image.loading = 'eager';
  image.decoding = 'async';
  image.fetchPriority = 'high';
  image.alt = '';
}

function createMedia(imageRow) {
  const sourcePicture = imageRow?.querySelector('picture') ?? null;

  if (sourcePicture) {
    const picture = sourcePicture.cloneNode(true);
    const image = picture.querySelector('img');

    configureImage(image);

    const media = document.createElement('div');
    media.className = 'hero-banner-media';
    media.setAttribute('aria-hidden', 'true');
    media.append(picture);

    return media;
  }

  const sourceImage = imageRow?.querySelector('img') ?? null;

  if (!sourceImage) return null;

  const image = sourceImage.cloneNode(true);
  configureImage(image);

  const media = document.createElement('div');
  media.className = 'hero-banner-media';
  media.setAttribute('aria-hidden', 'true');
  media.append(image);

  return media;
}

function createActions({
  primaryLabel,
  primaryLink,
  primaryRow,
  secondaryLabel,
  secondaryLink,
  secondaryRow,
}) {
  const primaryCta = createCta(
    primaryLabel,
    primaryLink,
    'primary',
    primaryRow,
  );

  const secondaryCta = createCta(
    secondaryLabel,
    secondaryLink,
    'secondary',
    secondaryRow,
  );

  if (!primaryCta && !secondaryCta) return null;

  const actions = document.createElement('div');
  actions.className = 'hero-banner-actions';

  if (primaryCta) actions.append(primaryCta);
  if (secondaryCta) actions.append(secondaryCta);

  return actions;
}

function createFallback() {
  const fallback = document.createElement('p');

  fallback.className = 'hero-banner-fallback';
  fallback.setAttribute('role', 'status');
  fallback.textContent = 'Hero content is currently unavailable.';

  return fallback;
}

function decorateDefaultHero(block, rows, hasVariantRow) {
  if (hasVariantRow) rows[0].remove();
  // Drop leftover banner-only rows so they never render in the default style.
  rows.slice(FIELD_INDEX.eyebrow).forEach((row) => row.remove());
}

function decorateHeroBanner(block) {
  try {
    const rows = [...(block.children ?? [])];

    const imageRow = getRow(rows, 'image');
    const eyebrowText = getText(getRow(rows, 'eyebrow'));
    const headingText = getText(getRow(rows, 'heading'));
    const descriptionText = getText(
      getRow(rows, 'description'),
    );
    const primaryCtaLabel = getText(
      getRow(rows, 'primaryCtaLabel'),
    );
    const primaryCtaLink = getLink(
      getRow(rows, 'primaryCtaLink'),
    );
    const secondaryCtaLabel = getText(
      getRow(rows, 'secondaryCtaLabel'),
    );
    const secondaryCtaLink = getLink(
      getRow(rows, 'secondaryCtaLink'),
    );

    const hero = document.createElement('div');
    hero.className = 'hero-banner-content';

    const media = createMedia(imageRow);

    if (media) {
      hero.append(media);

      const overlay = document.createElement('div');
      overlay.className = 'hero-banner-overlay';
      overlay.setAttribute('aria-hidden', 'true');
      hero.append(overlay);
    } else {
      hero.classList.add('hero-banner-content-no-image');
    }

    const content = document.createElement('div');
    content.className = 'hero-banner-body';

    const eyebrow = createTextElement(
      'p',
      'hero-banner-eyebrow',
      eyebrowText,
      getRow(rows, 'eyebrow'),
    );
    const heading = createTextElement(
      'h1',
      'hero-banner-heading',
      headingText,
      getRow(rows, 'heading'),
    );
    const description = createTextElement(
      'p',
      'hero-banner-description',
      descriptionText,
      getRow(rows, 'description'),
    );

    if (eyebrow) content.append(eyebrow);
    if (heading) content.append(heading);
    if (description) content.append(description);

    const actions = createActions({
      primaryLabel: primaryCtaLabel,
      primaryLink: primaryCtaLink,
      primaryRow: getRow(rows, 'primaryCtaLabel'),
      secondaryLabel: secondaryCtaLabel,
      secondaryLink: secondaryCtaLink,
      secondaryRow: getRow(rows, 'secondaryCtaLabel'),
    });

    if (actions) content.append(actions);

    const hasContent = Boolean(
      eyebrow
      || heading
      || description
      || actions,
    );

    if (!hasContent) {
      content.append(createFallback());
    }

    hero.append(content);
    block.replaceChildren(hero);
  } catch (error) {
    block.replaceChildren(createFallback());
    // eslint-disable-next-line no-console
    console.error('Unable to decorate Hero Banner.', error);
  }
}

/**
 * Decorates the Hero block or its Hero Banner variant.
 *
 * @param {HTMLElement} block Hero block element.
 */
export default function decorate(block) {
  if (!block) return;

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
    decorateDefaultHero(block, rows, hasVariantRow);
  }
}
