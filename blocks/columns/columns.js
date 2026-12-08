export default function decorate(block) {
  try {
    const cols = [...(block.firstElementChild?.children ?? [])];
    block.classList.add(`columns-${cols.length}-cols`);

    // setup image columns
    [...block.children].forEach((row) => {
      [...row.children].forEach((col) => {
        // eyebrow h6 skips heading levels, so render it as a paragraph
        col.querySelectorAll('h6').forEach((h6) => {
          const p = document.createElement('p');
          p.className = 'columns-eyebrow';
          [...h6.attributes].forEach(({ name, value }) => {
            if (name !== 'id') p.setAttribute(name, value);
          });
          p.append(...h6.childNodes);
          h6.replaceWith(p);
        });
        const pic = col.querySelector('picture');
        if (pic) {
          const picWrapper = pic.closest('div');
          if (picWrapper && picWrapper.children.length === 1) {
            // picture is only content in column
            picWrapper.classList.add('columns-img-col');
          }
        }
      });
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Unable to decorate columns.', error);
  }
}
