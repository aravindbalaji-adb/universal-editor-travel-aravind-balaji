import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation, moveFieldInstrumentation } from '../../scripts/scripts.js';

// Cell order follows the destination-card model; imageAlt merges into the image cell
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
  const title = createText('h3', 'destination-cards-title', titleCell);
  const href = linkCell?.querySelector('a[href]')?.getAttribute('href')?.trim();

  if (!title || !href) return title;

  const link = document.createElement('a');
  link.href = href;
  link.textContent = title.textContent;
  title.replaceChildren(link);
  moveFieldInstrumentation(linkCell, link);
  return title;
}

function createCard(row) {
  const cells = [...row.children];
  const titleCell = getCell(cells, 'title');

  const media = createMedia(getCell(cells, 'image'), getText(titleCell));
  const eyebrow = createText('p', 'destination-cards-eyebrow', getCell(cells, 'eyebrow'));
  const title = createTitle(titleCell, getCell(cells, 'link'));
  const description = createText('p', 'destination-cards-description', getCell(cells, 'description'));

  const parts = [media, eyebrow, title, description].filter(Boolean);

  // Keep empty rows so a newly added card stays selectable in Universal Editor.
  const li = document.createElement('li');
  moveInstrumentation(row, li);
  if (title?.querySelector('a')) li.classList.add('destination-cards-linked');
  li.append(...parts);
  return li;
}

function createHeader(row) {
  // Destination Header item cells: heading, subheading, view-all link (label merged in).
  const [headingRow, subheadingRow, linkRow] = [...row.children];

  const heading = createText('h2', 'destination-cards-heading', headingRow);
  const subheading = createText('p', 'destination-cards-subheading', subheadingRow);

  const anchor = linkRow?.querySelector('a[href]');
  const href = anchor?.getAttribute('href')?.trim();
  const label = anchor?.textContent?.trim();
  let link = null;
  if (href && label) {
    link = document.createElement('a');
    link.className = 'destination-cards-view-all';
    link.href = href;
    link.textContent = label;
    moveFieldInstrumentation(linkRow, link);
  }

  const parts = [heading, subheading, link].filter(Boolean);
  const header = document.createElement('header');
  header.className = 'destination-cards-header';
  moveInstrumentation(row, header);
  header.append(...parts);
  return header;
}

/**
 * Decorates the Destination Cards block.
 * @param {Element} block The block element
 */
export default function decorate(block) {
  // The 3-cell row is the Destination Header item; 5-cell rows are Destination Cards.
  const rows = [...block.children];
  const headerRow = rows.find((row) => row.children.length === 3);
  const header = headerRow ? createHeader(headerRow) : null;
  const cards = rows.filter((row) => row !== headerRow).map(createCard);

  if (!header && !cards.length) {
    block.replaceChildren();
    return;
  }

  const content = [header];
  if (cards.length) {
    const list = document.createElement('ul');
    list.append(...cards);
    content.push(list);
  }
  block.replaceChildren(...content.filter(Boolean));
}
