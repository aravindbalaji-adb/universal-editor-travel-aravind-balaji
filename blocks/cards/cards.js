import { createOptimizedPicture, loadCSS } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

export default async function decorate(block) {
  // The Style field is the only single-cell row. Feature Header (4 cells) and
  // Feature Card (5 cells) items have more cells than a default Card (2 cells).
  const rows = [...block.children];
  const variantRow = rows.find((row) => row.children.length === 1);
  const itemRows = rows.filter((row) => row.children.length > 1);
  const variant = variantRow?.textContent.trim();
  const hasFeatureItems = itemRows.some((row) => row.children.length > 2);
  if (variant === 'feature' || hasFeatureItems) block.classList.add('feature');

  if (block.classList.contains('feature')) {
    const [{ default: decorateFeature }] = await Promise.all([
      import('./variants/feature-cards.js'),
      loadCSS(`${window.hlx.codeBasePath}/blocks/cards/variants/feature-cards.css`),
    ]);
    decorateFeature(block, itemRows);
    return;
  }

  /* change to ul, li */
  const ul = document.createElement('ul');
  itemRows.forEach((row) => {
    const li = document.createElement('li');
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) div.className = 'cards-card-image';
      else div.className = 'cards-card-body';
    });
    ul.append(li);
  });
  ul.querySelectorAll('picture > img').forEach((img) => {
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });
  block.replaceChildren(ul);
}
