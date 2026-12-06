import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation, moveFieldInstrumentation } from '../../scripts/scripts.js';

// Cell order follows the feature-card model; imageAlt merges into the image cell
// and linkText merges into the link cell.
const CELL_INDEX = {
  image: 0,
  eyebrow: 1,
  title: 2,
  description: 3,
  link: 4,
};

const IMAGE_WIDTH = 750;
const IMAGE_HEIGHT = 281;

function getCell(cells, fieldName) {
  return cells[CELL_INDEX[fieldName]] ?? null;
}

function getText(cell) {
  return cell?.textContent?.trim() ?? '';
}

function createText(tagName, className, cell) {
  const text = getText(cell);
  if (!text) return null;

  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  moveFieldInstrumentation(cell, element);
  return element;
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
  const image = picture.querySelector('img');
  image.width = IMAGE_WIDTH;
  image.height = IMAGE_HEIGHT;
  moveInstrumentation(source, image);
  return picture;
}

function createTitle(titleCell, linkCell) {
  const title = createText('h3', 'feature-title', titleCell);
  const href = linkCell?.querySelector('a[href]')?.getAttribute('href')?.trim();

  if (!title || !href) return title;

  const link = document.createElement('a');
  link.href = href;
  link.textContent = title.textContent;
  title.replaceChildren(link);
  moveFieldInstrumentation(linkCell, link);
  return title;
}

function buildCard(cells, tagName) {
  const titleCell = getCell(cells, 'title');

  const media = createMedia(getCell(cells, 'image'), getText(titleCell));
  const eyebrow = createText('p', 'feature-eyebrow', getCell(cells, 'eyebrow'));
  const title = createTitle(titleCell, getCell(cells, 'link'));
  const description = createText('p', 'feature-description', getCell(cells, 'description'));

  const card = document.createElement(tagName);
  card.className = 'feature-card';
  if (title?.querySelector('a')) card.classList.add('feature-linked');
  card.append(...[media, eyebrow, title, description].filter(Boolean));
  return card;
}

// Keeps empty items so a newly added card stays selectable in Universal Editor.
function createCard(row) {
  const li = buildCard([...row.children], 'li');
  moveInstrumentation(row, li);
  return li;
}

function createHeader(headingRow, subheadingRow, linkRow) {
  const heading = createText('h2', 'feature-heading', headingRow);
  const subheading = createText('p', 'feature-subheading', subheadingRow);

  const anchor = linkRow?.querySelector('a[href]');
  const href = anchor?.getAttribute('href')?.trim();
  const label = anchor?.textContent?.trim();
  let link = null;
  if (href && label) {
    link = document.createElement('a');
    link.className = 'feature-view-all';
    link.href = href;
    link.textContent = label;
    moveFieldInstrumentation(linkRow, link);
  }

  const parts = [heading, subheading, link].filter(Boolean);
  if (!parts.length) return null;

  const header = document.createElement('header');
  header.className = 'feature-header';
  header.append(...parts);
  return header;
}

/**
 * Renders the Feature variant of the Cards block: region header plus a grid of cards.
 * @param {Element} block The cards block element
 * @param {Element[]} fieldRows Single-cell block field rows (heading, subheading, view all)
 * @param {Element[]} cardRows Feature Card item rows
 */
export default function decorateFeature(block, fieldRows, cardRows) {
  const [headingRow, subheadingRow, linkRow] = fieldRows;
  const content = [createHeader(headingRow, subheadingRow, linkRow)];

  if (cardRows.length) {
    const list = document.createElement('ul');
    list.append(...cardRows.map(createCard));
    content.push(list);
  }
  block.replaceChildren(...content.filter(Boolean));
}
