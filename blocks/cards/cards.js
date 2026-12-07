import { loadCSS } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';
import { getText, createMedia } from './card-helpers.js';

// Cell order follows the card model: style, image, eyebrow, title, description, link.
const CARD_CELLS = 6;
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

// Universal Editor sets data-aue-model on item rows; published pages only have the cell count.
function isHeaderRow(row) {
  if (row.dataset.aueModel) return row.dataset.aueModel === 'feature-header';
  return row.children.length < CARD_CELLS;
}

async function buildCards(block) {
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
  let feature = {};
  if (headerRow || cardRows.some(isFeature)) {
    block.classList.add('feature');
    [feature] = await Promise.all([
      import('./variants/feature-cards.js'),
      loadCSS(`${window.hlx.codeBasePath}/blocks/cards/variants/feature-cards.css`),
    ]);
  }

  const ul = document.createElement('ul');
  cardRows.forEach((row) => {
    const li = document.createElement('li');
    moveInstrumentation(row, li);
    const cells = [...row.children];
    if (isFeature(row)) feature.createFeatureCard(li, cells);
    else createDefaultCard(li, cells);
    ul.append(li);
  });
  block.replaceChildren(...[headerRow && feature.createHeader(headerRow), ul].filter(Boolean));
}

export default async function decorate(block) {
  try {
    await buildCards(block);
  } catch (error) {
    // Original authored rows stay in place if decoration fails.
    // eslint-disable-next-line no-console
    console.error('Unable to decorate cards.', error);
  }
}
