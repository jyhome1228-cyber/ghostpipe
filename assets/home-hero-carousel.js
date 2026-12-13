(() => {
  const hero = document.querySelector('[data-home-hero]');
  if (!hero) return;

  const slides = Array.from(hero.querySelectorAll('[data-hero-slide]'));
  const controls = hero.querySelector('[data-hero-controls]');
  const indicator = hero.querySelector('[data-hero-indicator]');
  const status = hero.querySelector('[data-hero-status]');
  const play = hero.querySelector('[data-hero-play]');
  if (slides.length < 2 || !controls || !indicator || !status || !play) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  let playing = !motion.matches;
  let hovering = false;
  let timer;

  function show(index, announce) {
    const previous = slides[active];
    previous.hidden = true;
    delete previous.dataset.heroCurrent;
    active = (index + slides.length) % slides.length;
    const next = slides[active];
    next.hidden = false;
    next.dataset.heroCurrent = '';
    indicator.textContent = (active + 1) + ' / ' + slides.length;
    if (announce) status.textContent = next.querySelector('.home-hero-eyebrow').textContent;
  }

  function schedule() {
    clearTimeout(timer);
    if (playing && !hovering && !document.hidden) {
      timer = setTimeout(() => {
        show(active + 1, false);
        schedule();
      }, 7500);
    }
  }

  function setPlaying(next) {
    playing = next;
    play.textContent = playing ? '일시정지' : '자동 재생';
    schedule();
  }

  for (const button of hero.querySelectorAll('[data-hero-step]')) {
    button.addEventListener('click', () => {
      setPlaying(false);
      show(active + Number(button.dataset.heroStep), true);
    });
  }

  play.addEventListener('click', () => setPlaying(!playing));
  hero.addEventListener('focusin', event => {
    if (event.target !== play) setPlaying(false);
  });
  hero.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovering = true;
    schedule();
  });
  hero.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    hovering = false;
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', event => {
    if (event.matches) setPlaying(false);
  });

  controls.hidden = false;
  setPlaying(playing);
})();
