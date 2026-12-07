import { createOptimizedPicture, loadCSS } from '../../scripts/aem.js';
import { moveInstrumentation, moveFieldInstrumentation } from '../../scripts/scripts.js';
import { createTextElement } from '../../scripts/helper.js';

// Cell order follows the card model: style, image, eyebrow, title, description, link.
const CARD_CELLS = 6;
const IMAGE_WIDTH = 750;

const getText = (cell) => cell?.textContent?.trim() ?? '';

// Content picker fields may hold an anchor or only the authored path text.
const getHref = (cell) => cell?.querySelector('a[href]')?.getAttribute('href')?.trim() || getText(cell);

function createText(tagName, className, cell) {
  return createTextElement(tagName, className, getText(cell), cell);
}

function createMedia(cell, fallbackAlt) {
  const source = cell?.querySelector('img');
  if (!source) return null;
  const picture = createOptimizedPicture(
    source.src,
    source.alt || fallbackAlt,
    false,
    [{ width: String(IMAGE_WIDTH) }],
  );
  moveInstrumentation(source, picture.querySelector('img'));
  return picture;
}

// Feature style: image, eyebrow, title (linked), description.
function createFeatureCard(li, cells) {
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

// Default style: image and title only.
function createDefaultCard(li, cells) {
  const [, imageCell, , titleCell] = cells;
  const media = createMedia(imageCell, getText(titleCell));
  if (media) {
    const div = document.createElement('div');
    div.className = 'cards-card-image';
    div.append(media);
    li.append(div);
  }
  if (titleCell) {
    titleCell.className = 'cards-card-body';
    li.append(titleCell);
  }
}

// Feature Header item cells: heading, subheading, view all link, view all label.
function createHeader(row) {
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

// Universal Editor sets data-aue-model on item rows; published pages only have the cell count.
function isHeaderRow(row) {
  if (row.dataset.aueModel) return row.dataset.aueModel === 'feature-header';
  return row.children.length < CARD_CELLS;
}

export default async function decorate(block) {
  // The block Style field is the only single-cell row.
  const rows = [...block.children];
  const variantRow = rows.find((row) => row.children.length === 1);
  const itemRows = rows.filter((row) => row.children.length > 1);
  if (variantRow?.textContent.trim() === 'feature') block.classList.add('feature');

  const headerRow = itemRows.find(isHeaderRow);
  const cardRows = itemRows.filter((row) => row !== headerRow);
  // A card is Feature when its Style cell is 'feature'.
  const isFeature = (row) => getText(row.children[0]) === 'feature';
  // Feature header or Feature cards need the feature class and styles.
  if (headerRow || cardRows.some(isFeature)) {
    block.classList.add('feature');
    await loadCSS(`${window.hlx.codeBasePath}/blocks/cards/variants/feature-cards.css`);
  }

  const ul = document.createElement('ul');
  cardRows.forEach((row) => {
    const li = document.createElement('li');
    moveInstrumentation(row, li);
    const cells = [...row.children];
    if (isFeature(row)) createFeatureCard(li, cells);
    else createDefaultCard(li, cells);
    ul.append(li);
  });
  block.replaceChildren(...[headerRow && createHeader(headerRow), ul].filter(Boolean));
}
