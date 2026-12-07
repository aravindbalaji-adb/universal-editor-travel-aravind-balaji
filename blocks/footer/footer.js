import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  try {
    // load footer as fragment
    const footerMeta = getMetadata('footer');
    const footerPath = footerMeta ? new URL(footerMeta, window.location).pathname : '/footer';
    const fragment = await loadFragment(footerPath);
    if (!fragment) throw new Error(`Footer fragment not found: ${footerPath}`);

    // decorate footer DOM
    block.textContent = '';
    const footer = document.createElement('div');
    while (fragment.firstElementChild) footer.append(fragment.firstElementChild);

    const sections = [...footer.children];
    const lastIndex = sections.length - 1;
    sections.forEach((section, i) => {
      if (i === 0) section.classList.add('footer-brand');
      else if (i === lastIndex && lastIndex > 1) section.classList.add('footer-copyright');
      else if (section.querySelector('ul')) section.classList.add('footer-links');
      else section.classList.add('footer-social');
    });

    // label link groups for assistive technology
    footer.querySelectorAll('.footer-links').forEach((group) => {
      let heading = group.querySelector('h1, h2, h3, h4, h5, h6');
      if (heading && heading.tagName !== 'H2') {
        // authored h6 follows h3 content on the page, which breaks heading order
        const h2 = document.createElement('h2');
        h2.className = 'footer-heading';
        [...heading.attributes].forEach(({ name, value }) => h2.setAttribute(name, value));
        h2.append(...heading.childNodes);
        heading.replaceWith(h2);
        heading = h2;
      }
      const list = group.querySelector('ul');
      if (heading && list) {
        heading.id = heading.id || `footer-${heading.textContent.trim().toLowerCase().replace(/\W+/g, '-')}`;
        list.setAttribute('aria-labelledby', heading.id);
      }
    });

    // social icon links need an accessible name and open in a new tab
    footer.querySelectorAll('.footer-social a[href]').forEach((link) => {
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    });
    footer.querySelectorAll('.footer-social img').forEach((img) => {
      if (!img.alt) img.setAttribute('aria-hidden', 'true');
    });

    block.append(footer);
  } catch (error) {
    block.textContent = '';
    block.setAttribute('data-footer-error', 'true'); 
    // eslint-disable-next-line no-console
    console.error('Unable to decorate footer.', error);
  }
}
