// Full-size image URLs remain usable when the dialog is unavailable.
(() => {
  const viewer = document.querySelector('.e-viewer');
  if (!viewer || typeof viewer.showModal !== 'function') return;
  const image = viewer.querySelector('img');
  const title = viewer.querySelector('strong');
  const close = viewer.querySelector('button');
  let opener;
  document.querySelectorAll('a.e-zoom').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      title.textContent = link.closest('figure').querySelector('h3').textContent;
      image.alt = link.querySelector('img').alt;
      image.src = link.href;
      viewer.showModal();
      viewer.scrollTop = 0;
      close.focus();
    });
  });
  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => opener?.focus());
})();
