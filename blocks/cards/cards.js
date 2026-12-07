import { createOptimizedPicture, loadCSS } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

export default async function decorate(block) {
  // The Style field is the only single-cell row.
  const rows = [...block.children];
  const variantRow = rows.find((row) => row.children.length === 1);
  const itemRows = rows.filter((row) => row.children.length > 1);
  const variant = variantRow?.textContent.trim();
  if (variant === 'feature') block.classList.add('feature');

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
    // Default style shows only the image and title; eyebrow, description and link are Feature-only.
    const [image, , title] = row.children;
    [image, title].filter(Boolean).forEach((cell) => li.append(cell));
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
