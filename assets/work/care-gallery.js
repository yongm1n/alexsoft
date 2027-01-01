/* Enhance the links to the four public screenshots without changing their URLs. */
(() => {
  const viewer = document.getElementById('care-viewer');
  if (!viewer || typeof viewer.showModal !== 'function') return;

  const links = Array.from(document.querySelectorAll('#care-app .care-screens a'));
  const caption = viewer.querySelector('#care-caption');
  const image = viewer.querySelector('.care-image');
  let current = 0;

  function show(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    const screen = link.querySelector('img').cloneNode();
    screen.loading = 'eager';
    image.replaceChildren(screen);
    caption.textContent = link.querySelector('span').textContent.trim() +
      ' (' + (current + 1) + '/' + links.length + ')';
    viewer.scrollTop = 0;
  }

  links.forEach((link, index) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(index);
      viewer.showModal();
    });
  });
  viewer.querySelector('[data-back]').addEventListener('click', () => show(current - 1));
  viewer.querySelector('[data-next]').addEventListener('click', () => show(current + 1));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
})();
