const FIELD_INDEX = {
  image: 0, // imageAlt is merged into the image cell by Universal Editor
  text: 1, // authored rich text: heading followed by paragraph(s)
  link: 2, // linkText is merged into the link cell by Universal Editor
};

function getRow(rows, fieldName) {
  return rows[FIELD_INDEX[fieldName]] ?? null;
}

function createImage(row) {
  const image = row?.querySelector('img');
  if (!image) return null;

  const media = document.createElement('div');
  media.className = 'introductory-media';
  image.loading = 'lazy';
  image.decoding = 'async';
  media.append(row.querySelector('picture') ?? image);
  return media;
}

function getTextContent(row) {
  const nodes = [...(row?.querySelectorAll('h1, h2, h3, h4, h5, h6, p') ?? [])]
    .filter((node) => node.textContent.trim());

  nodes.forEach((node) => {
    node.classList.add(/^H\d$/.test(node.tagName) ? 'introductory-heading' : 'introductory-text');
  });
  return nodes;
}

function createButton(row) {
  const anchor = row?.querySelector('a[href]');
  const href = anchor?.getAttribute('href')?.trim() ?? '';
  const label = anchor?.textContent?.trim() ?? '';
  if (!href || !label) return null;

  const button = document.createElement('a');
  button.className = 'button primary introductory-cta';
  button.href = href;
  button.textContent = label;
  return button;
}

export default function decorate(block) {
  const rows = [...block.children];

  const media = createImage(getRow(rows, 'image'));
  const textNodes = getTextContent(getRow(rows, 'text'));
  const button = createButton(getRow(rows, 'link'));

  const body = document.createElement('div');
  body.className = 'introductory-body';
  body.append(...textNodes);
  if (button) body.append(button);

  block.replaceChildren(...[media, body.children.length ? body : null].filter(Boolean));
}
