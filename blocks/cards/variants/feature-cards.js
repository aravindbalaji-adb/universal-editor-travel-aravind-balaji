import { moveInstrumentation, moveFieldInstrumentation } from '../../../scripts/scripts.js';
import {
  getText, getHref, createText, createMedia,
} from '../card-helpers.js';

// Feature style: image, eyebrow, title (linked), description.
export function createFeatureCard(li, cells) {
  const [, imageCell, eyebrowCell, titleCell, descriptionCell, linkCell] = cells;
  const title = createText('h3', 'feature-title', titleCell);
  const href = getHref(linkCell);
  if (title && href) {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = title.textContent;
    title.replaceChildren(link);
    moveFieldInstrumentation(linkCell, link);
  }

  li.className = 'feature-card';
  if (title?.querySelector('a')) li.classList.add('feature-linked');
  li.append(...[
    createMedia(imageCell, getText(titleCell)),
    createText('p', 'feature-eyebrow', eyebrowCell),
    title,
    createText('p', 'feature-description', descriptionCell),
  ].filter(Boolean));
}

// Feature Header item cells: heading, subheading, view all link, view all label.
export function createHeader(row) {
  const [headingCell, subheadingCell, linkCell, labelCell] = row.children;
  const href = getHref(linkCell);
  const label = getText(labelCell) || getText(linkCell);
  let link = null;
  if (href && label) {
    link = document.createElement('a');
    link.className = 'feature-view-all';
    link.href = href;
    link.textContent = label;
    moveFieldInstrumentation(linkCell, link);
  }

  const header = document.createElement('header');
  header.className = 'feature-header';
  header.append(...[
    createText('h2', 'feature-heading', headingCell),
    createText('p', 'feature-subheading', subheadingCell),
    link,
  ].filter(Boolean));
  moveInstrumentation(row, header);
  return header;
}
