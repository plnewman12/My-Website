/* Click any project image to see it larger.
   Gallery pages use links to full-size files (.gallery a);
   case-study pages use the images in <main> directly. */
(() => {
  const gallery = [...document.querySelectorAll('.gallery a')];
  const items = gallery.length
    ? gallery
    : [...document.querySelectorAll('main img')].filter((img) => !img.closest('a, button'));
  if (!items.length) return;

  const box = document.createElement('dialog');
  box.className = 'lightbox';
  box.setAttribute('aria-label', 'Image viewer');
  box.tabIndex = -1;
  box.innerHTML = `
    <img src="" alt="">
    <p class="lightbox-count" aria-live="polite"></p>
    <button class="lightbox-close" type="button" aria-label="Close">×</button>
    <button class="lightbox-prev" type="button" aria-label="Previous image">‹</button>
    <button class="lightbox-next" type="button" aria-label="Next image">›</button>`;
  document.body.append(box);

  const big = box.querySelector('img');
  const count = box.querySelector('.lightbox-count');
  let current = 0;

  const show = (i) => {
    current = (i + items.length) % items.length;
    const item = items[current];
    const img = item.tagName === 'A' ? item.querySelector('img') : item;
    big.src = item.tagName === 'A' ? item.href : img.currentSrc || img.src;
    big.alt = img.alt;
    count.textContent = `${current + 1} / ${items.length}`;
  };

  const open = (i) => {
    show(i);
    box.showModal();
    box.focus();
  };

  items.forEach((item, i) => {
    if (item.tagName === 'IMG') {
      item.classList.add('zoomable');
      item.tabIndex = 0;
      item.setAttribute('role', 'button');
      item.setAttribute('aria-label', `View larger${item.alt ? `: ${item.alt}` : ''}`);
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open(i);
        }
      });
    }
    item.addEventListener('click', (e) => {
      e.preventDefault();
      open(i);
    });
  });

  box.querySelector('.lightbox-close').addEventListener('click', () => box.close());
  box.querySelector('.lightbox-prev').addEventListener('click', () => show(current - 1));
  box.querySelector('.lightbox-next').addEventListener('click', () => show(current + 1));
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
  box.addEventListener('close', () => items[current].focus());
})();
