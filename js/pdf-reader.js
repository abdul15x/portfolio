(() => {
  const slot = document.querySelector('.pdf-slot');
  if (!slot) return;
  const reader = slot.querySelector('.pdf-reader');
  const pageView = reader.querySelector('.pdf-page');
  const controls = reader.querySelector('.pdf-controls');
  const prev = controls.querySelector('[data-prev]');
  const next = controls.querySelector('[data-next]');
  const select = controls.querySelector('select');
  const expand = controls.querySelector('[data-expand]');
  const dialog = slot.querySelector('dialog');
  const url = 'n8n-walkthrough.pdf';

  function useBrowserViewer() {
    const frame = document.createElement('iframe');
    frame.title = 'n8n walkthrough PDF';
    frame.src = url;
    reader.replaceChildren(frame);
  }

  function setExpanded(open) {
    expand.title = open ? 'Close expanded PDF' : 'Expand PDF';
    expand.setAttribute('aria-label', expand.title);
    if (open) {
      slot.style.minHeight = reader.offsetHeight + 'px';
      dialog.append(reader);
      dialog.showModal();
    } else {
      slot.prepend(reader);
      slot.style.minHeight = '';
    }
    expand.focus({preventScroll:true});
  }

  expand.addEventListener('click', () => dialog.open ? dialog.close() : setExpanded(true));
  dialog.addEventListener('close', () => setExpanded(false));

  async function load() {
    if (location.protocol === 'file:') return useBrowserViewer();
    try {
      const pdfjs = await import('../vendor/pdfjs/pdf.min.js');
      pdfjs.GlobalWorkerOptions.workerSrc = new URL('vendor/pdfjs/pdf.worker.min.js', document.baseURI).href;
      const pdf = await pdfjs.getDocument({url, isEvalSupported:false}).promise;
      const outline = await pdf.getOutline();
      for (let i = 1; i <= pdf.numPages; i++) {
        const title = outline?.[i - 1]?.title || 'Slide ' + i;
        select.add(new Option(i + ' / ' + pdf.numPages + ' · ' + title, i));
      }

      // Render offscreen so rapid navigation never replaces a newer slide.
      let current = 0;
      async function show(number) {
        if (number < 1 || number > pdf.numPages) return;
        current = number;
        select.value = String(number);
        prev.disabled = number === 1;
        next.disabled = number === pdf.numPages;
        try {
          const page = await pdf.getPage(number);
          if (current !== number) return;
          const viewport = page.getViewport({scale:2});
          const canvas = document.createElement('canvas');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          canvas.setAttribute('role', 'img');
          canvas.setAttribute('aria-label', select.selectedOptions[0].text);
          await page.render({canvas, viewport}).promise;
          if (current === number) {
            pageView.replaceChildren(canvas);
            controls.hidden = false;
          }
        } catch {
          if (current === number) useBrowserViewer();
        }
      }
      prev.addEventListener('click', () => show(current - 1));
      next.addEventListener('click', () => show(current + 1));
      select.addEventListener('change', () => show(Number(select.value)));
      reader.addEventListener('keydown', event => {
        if (event.target === select) return;
        if (event.key === 'ArrowLeft') show(current - 1);
        if (event.key === 'ArrowRight') show(current + 1);
      });
      await show(1);
    } catch {
      useBrowserViewer();
    }
  }

  if (!('IntersectionObserver' in window)) return load();
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    load();
  }, {rootMargin:'400px'});
  observer.observe(slot);
})();
