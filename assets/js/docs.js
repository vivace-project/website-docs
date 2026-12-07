// Documentation pages: the search, the package and version pickers, copying code, the navigation on small screens.
// Everything works without this script (the pickers are links in <details>); it only adds comfort.
(() => {
  // Search with Pagefind, limited to the package and version of the page, or on the home page to the current
  // release of every package. The index exists after bin/build; without it the box stays empty and hidden.
  for (const element of document.querySelectorAll('[data-docs-search]')) {
    if (typeof window.PagefindUI !== 'function') {
      continue;
    }
    const search = new window.PagefindUI({
      element,
      showSubResults: true,
      showImages: false,
      resetStyles: false,
      translations: { placeholder: element.dataset.label ? `Search ${element.dataset.label}` : 'Search the documentation' },
    });
    // the filters of the page (its filter panel is hidden in docs.css)
    search.triggerFilters(element.dataset.package
      ? { package: [element.dataset.package], version: [element.dataset.version] }
      : { current: ['yes'] });
  }

  // One picker open at a time; a click outside or Escape closes it.
  const pickers = Array.from(document.querySelectorAll('[data-picker]'));
  for (const picker of pickers) {
    picker.addEventListener('toggle', () => {
      if (picker.open) {
        for (const other of pickers) {
          if (other !== picker) {
            other.open = false;
          }
        }
      }
    });
  }
  document.addEventListener('click', (event) => {
    for (const picker of pickers) {
      if (picker.open && !picker.contains(event.target)) {
        picker.open = false;
      }
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      for (const picker of pickers) {
        picker.open = false;
      }
    }
  });

  // The page list is open on wide screens and closed on small ones, where it sits above the page.
  const nav = document.querySelector('[data-docs-nav]');
  if (nav && window.matchMedia('(max-width: 900px)').matches) {
    nav.open = false;
  }

  // A copy button on every code block.
  for (const block of document.querySelectorAll('.docs-prose .codeblock')) {
    const code = block.querySelector('.codeblock-code');
    if (!code || !navigator.clipboard) {
      continue;
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'codeblock-copy';
    button.textContent = 'Copy';
    button.addEventListener('click', async () => {
      // without the prompt of terminal blocks
      const text = Array.from(code.querySelectorAll('code')).map((element) => element.innerText).join('\n')
        .replace(/^\$ /gm, '');
      try {
        await navigator.clipboard.writeText(text);
        button.textContent = 'Copied';
      } catch (error) {
        button.textContent = 'Failed';
      }
      setTimeout(() => { button.textContent = 'Copy'; }, 1500);
    });
    block.append(button);
  }
})();
