/* Aspen interactive type specimen: a live type tester and a glyph explorer,
   both set in fonts/Aspen.otf. */
(() => {
  const tester = document.getElementById('tester');
  if (!tester) return;

  /* ---------- Type tester ---------- */

  const text = document.getElementById('tester-text');
  const size = document.getElementById('tester-size');
  const sizeOut = document.getElementById('tester-size-out');
  const liga = document.getElementById('tester-liga');
  const presets = [...tester.querySelectorAll('[data-text]')];
  const cases = [...tester.querySelectorAll('[data-case]')];

  // Grow the text box with its content where field-sizing isn't supported
  const fit = () => {
    if (CSS.supports('field-sizing', 'content')) return;
    text.style.height = 'auto';
    text.style.height = `${text.scrollHeight}px`;
  };

  const translation = document.getElementById('tester-translation');

  const press = (group, on) => group.forEach((b) => b.setAttribute('aria-pressed', String(b === on)));

  // English translation under the Basque samples; hidden for anything else
  const translate = (b) => { translation.textContent = b?.dataset.translation ?? ''; };

  const setSize = () => {
    text.style.setProperty('--size', `${size.value}px`);
    sizeOut.value = `${size.value}px`;
    fit();
  };

  presets.forEach((b) => b.addEventListener('click', () => {
    text.value = b.dataset.text;
    press(presets, b);
    translate(b);
    fit();
  }));

  text.addEventListener('input', () => {
    const match = presets.find((b) => b.dataset.text === text.value);
    press(presets, match);
    translate(match);
    fit();
  });

  cases.forEach((b) => b.addEventListener('click', () => {
    text.style.setProperty('--case', b.dataset.case);
    press(cases, b);
    fit();
  }));

  size.addEventListener('input', setSize);
  liga.addEventListener('change', () => text.classList.toggle('no-liga', !liga.checked));

  setSize();
  window.addEventListener('resize', fit);
  document.fonts?.ready.then(fit);

  /* ---------- Glyph explorer ---------- */

  const sets = [
    ['Uppercase', 'ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚÜÑÇ'],
    ['Lowercase', 'abcdefghijklmnopqrstuvwxyzáéíóúüñç'],
    ['Ligatures', ['LL', 'DD', 'TT', 'TZ', 'TS', 'TX', 'RR', 'll', 'dd', 'tt', 'tz', 'tx', 'fi', 'fl']],
    ['Numbers', '0123456789'],
    ['Punctuation & symbols', '.,:;!?¿¡\'"“”-–—()[]{}/\\|&@#%*+=<>^~_$€£•'],
  ];

  const big = document.getElementById('glyph-big');
  const name = document.getElementById('glyph-name');
  const holder = document.getElementById('glyph-sets');

  // Skip anything the font doesn't draw (it would fall back to another face)
  const drawn = new Set([...'!"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_abcdefghijklmnopqrstuvwxyz{|}~£ÁÇÉÍÑÓÚÜáçéíñóúü–—“”•€']);

  const label = (g) => g.length > 1
    ? `${g} ligature`
    : `${g} · U+${g.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`;

  let current;
  const show = (btn) => {
    if (current) current.setAttribute('aria-pressed', 'false');
    current = btn;
    btn.setAttribute('aria-pressed', 'true');
    big.textContent = btn.dataset.glyph;
    name.textContent = label(btn.dataset.glyph);
  };

  sets.forEach(([title, chars]) => {
    const glyphs = (Array.isArray(chars) ? chars : [...chars]).filter((g) => g.length > 1 || drawn.has(g));
    const set = document.createElement('div');
    set.className = 'glyph-set';
    set.innerHTML = `<h4>${title}</h4>`;
    const list = document.createElement('ul');
    list.className = `glyph-grid${title === 'Ligatures' ? ' glyph-grid--wide' : ''}`;
    glyphs.forEach((g) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.glyph = g;
      b.textContent = g;
      b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', label(g));
      b.addEventListener('mouseenter', () => show(b));
      b.addEventListener('focus', () => show(b));
      b.addEventListener('click', () => show(b));
      li.append(b);
      list.append(li);
    });
    set.append(list);
    holder.append(set);
  });

  show(holder.querySelector('button'));
})();
