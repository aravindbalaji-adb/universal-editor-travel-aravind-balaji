import { moveFieldInstrumentation } from './scripts.js';

/**
 * Returns the trimmed text of a row or cell. Multiple paragraphs are joined with a space.
 * @param {Element|null} element Row or cell element
 * @returns {string} Text content, or an empty string
 */
export function getText(element) {
  const paragraphs = element?.querySelectorAll('p');
  if (paragraphs?.length > 1) {
    return [...paragraphs].map((p) => p.textContent.trim()).filter(Boolean).join(' ');
  }
  return element?.textContent?.trim() ?? '';
}

/**
 * Creates a text element that keeps the Universal Editor binding of its source row.
 * @param {string} tagName Tag to create
 * @param {string} className Class name to apply
 * @param {string} value Text to render
 * @param {Element|null} source Row or cell carrying the field instrumentation
 * @returns {HTMLElement|null} The element, or null when the text is empty
 */
export function createTextElement(tagName, className, value, source) {
  const text = value?.trim() ?? '';
  if (!text) return null;

  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  moveFieldInstrumentation(source, element);
  return element;
}
