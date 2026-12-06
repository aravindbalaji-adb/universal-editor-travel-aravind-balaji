import { createOptimizedPicture } from '../../../scripts/aem.js';
import { moveInstrumentation, moveFieldInstrumentation } from '../../../scripts/scripts.js';
import { createTextElement } from '../../../scripts/helper.js';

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

// Content picker fields may hold an anchor or only the authored path text.
function getHref(cell) {
  return cell?.querySelector('a[href]')?.getAttribute('href')?.trim() || getText(cell);
}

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
  const image = picture.querySelector('img');
  image.width = IMAGE_WIDTH;
  image.height = IMAGE_HEIGHT;
  moveInstrumentation(source, image);
  return picture;
}

function createTitle(titleCell, linkCell) {
  const title = createText('h3', 'feature-title', titleCell);
  const href = getHref(linkCell);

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

// Feature Header item cells: heading, subheading, view all link, view all label.
// The label cell can be missing in saved content, so the label falls back to the link text.
function createHeader(row) {
  const [headingCell, subheadingCell, linkCell, labelCell] = row.children;
  console.log("linkCell, labelCell: ", linkCell, labelCell);
  const heading = createText('h2', 'feature-heading', headingCell);
  const subheading = createText('p', 'feature-subheading', subheadingCell);
  const href = getHref(linkCell);
  console.log("href: ", href);
  const label = getText(labelCell) || getText(linkCell);
  console.log("label: ", label);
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
  header.append(...[heading, subheading, link].filter(Boolean));
  moveInstrumentation(row, header);
  return header;
}

// Universal Editor sets data-aue-model on item rows; published pages only have the cell count.
function isHeaderRow(row) {
  if (row.dataset.aueModel) return row.dataset.aueModel === 'feature-header';
  return row.children.length === 3 || row.children.length === 4;
}

/**
 * Renders the Feature variant of the Cards block:
 * an optional Feature Header plus a grid of Feature Cards.
 * @param {Element} block The cards block element
 * @param {Element[]} itemRows Feature Header and Feature Card item rows
 */
export default function decorateFeature(block, itemRows) {
  const headerRow = itemRows.find(isHeaderRow);
  const cardRows = itemRows.filter((row) => row !== headerRow);
  const content = [headerRow && createHeader(headerRow)];

  if (cardRows.length) {
    const list = document.createElement('ul');
    list.append(...cardRows.map(createCard));
    content.push(list);
  }
  block.replaceChildren(...content.filter(Boolean));
}
