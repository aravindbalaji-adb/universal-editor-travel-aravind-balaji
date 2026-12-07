import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';
import { createTextElement } from '../../scripts/helper.js';

const IMAGE_WIDTH = 750;

export const getText = (cell) => cell?.textContent?.trim() ?? '';

// Content picker fields may hold an anchor or only the authored path text.
export const getHref = (cell) => cell?.querySelector('a[href]')?.getAttribute('href')?.trim() || getText(cell);

export function createText(tagName, className, cell) {
  return createTextElement(tagName, className, getText(cell), cell);
}

export function createMedia(cell, fallbackAlt) {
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
