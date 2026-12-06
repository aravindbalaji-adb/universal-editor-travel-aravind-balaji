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

/**
 * Decorates the Destination Cards block.
 * @param {Element} block The block element
 */
export default function decorate(block) {
  const cards = [...block.children].map(createCard);

  if (!cards.length) {
    block.replaceChildren();
    return;
  }

  const list = document.createElement('ul');
  list.append(...cards);
  block.replaceChildren(list);
}
