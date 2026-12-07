import { moveFieldInstrumentation } from '../../../scripts/scripts.js';
import { createOptimizedPicture } from '../../../scripts/aem.js';
import { getText, createTextElement } from '../../../scripts/helper.js';

const HERO_BREAKPOINTS = [{ media: '(min-width: 600px)', width: '1600' }, { width: '600' }];

export const FIELD_INDEX = {
  variant: 0,
  image: 1, // imageAlt is merged into the image cell by Universal Editor
  text: 2,
  eyebrow: 3,
  title: 4,
  description: 5,
  primaryCtaLabel: 6,
  primaryCtaLink: 7,
  secondaryCtaLabel: 8,
  secondaryCtaLink: 9,
};

export function getRow(rows, fieldName) {
  return rows?.[FIELD_INDEX[fieldName]] ?? null;
}

function getLink(row) {
  const anchor = row?.querySelector('a[href]') ?? null;
  const anchorHref = anchor?.getAttribute('href')?.trim() ?? '';

  return anchorHref || getText(row);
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
}

function createMediaContainer(image, content) {
  const media = document.createElement('div');
  media.className = 'hero-banner-media';
  // Decorative unless the author supplied alt text.
  if (!image?.alt) media.setAttribute('aria-hidden', 'true');
  media.append(content);

  return media;
}

function createMedia(imageRow) {
  const sourcePicture = imageRow?.querySelector('picture') ?? null;

  if (sourcePicture) {
    const sourceImg = sourcePicture.querySelector('img');
    const picture = sourceImg?.src
      ? createOptimizedPicture(
        sourceImg.src,
        sourceImg.getAttribute('alt')?.trim() ?? '',
        true,
        HERO_BREAKPOINTS,
      )
      : sourcePicture.cloneNode(true);
    const image = picture.querySelector('img');

    configureImage(image);

    return createMediaContainer(image, picture);
  }

  const sourceImage = imageRow?.querySelector('img') ?? null;

  if (!sourceImage) return null;

  const image = sourceImage.cloneNode(true);
  configureImage(image);

  return createMediaContainer(image, image);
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

export default function decorateHeroBanner(block) {
  try {
    const rows = [...(block.children ?? [])];

    const imageRow = getRow(rows, 'image');
    const eyebrowText = getText(getRow(rows, 'eyebrow'));
    const titleText = getText(getRow(rows, 'title'));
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
    const title = createTextElement(
      'h1',
      'hero-banner-heading',
      titleText,
      getRow(rows, 'title'),
    );
    const description = createTextElement(
      'p',
      'hero-banner-description',
      descriptionText,
      getRow(rows, 'description'),
    );

    if (eyebrow) content.append(eyebrow);
    if (title) content.append(title);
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
      || title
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
