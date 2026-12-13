(() => {
  const coverLink = document.querySelector('.case-cover-link');
  const cover = document.querySelector('.case-detail-photo img');
  const fallback = document.querySelector('.case-photo-fallback');
  if (cover && fallback) {
    function showFallback() {
      (coverLink || cover).hidden = true;
      fallback.hidden = false;
    }
    cover.addEventListener('error', showFallback, { once: true });
    if (cover.complete && !cover.naturalWidth) showFallback();
  }

  const original = document.querySelector('.case-original');
  if (original) {
    const url = new URL(original.href);
    if (url.origin === location.origin && url.pathname === location.pathname) original.hidden = true;
  }

  const grid = document.querySelector('.case-gallery-grid');
  if (!grid || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;

  const links = Array.from(grid.querySelectorAll('a'));
  const dialog = document.createElement('dialog');
  dialog.className = 'case-lightbox';
  dialog.setAttribute('aria-labelledby', 'case-lightbox-label');
  dialog.innerHTML = `<div class="case-lightbox-header"><p id="case-lightbox-label">현장 사진</p>
    <button class="case-lightbox-close" type="button" aria-label="사진 닫기" autofocus>×</button></div>
    <img alt=""><div class="case-lightbox-controls" aria-label="사진 넘기기">
    <button type="button" data-step="-1">이전</button><button type="button" data-step="1">다음</button></div>`;
  document.body.append(dialog);

  const photo = dialog.querySelector('img');
  const controls = [...dialog.querySelectorAll('[data-step]')];
  let active = 0;
  let opener;

  function show(index) {
    active = Math.max(0, Math.min(links.length - 1, index));
    const title = '현장 사진 ' + (active + 1);
    photo.alt = title;
    photo.src = links[active].href;
    controls[0].disabled = active === 0;
    controls[1].disabled = active === links.length - 1;
  }

  function openPhoto(event, link, index) {
    if (index < 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    show(index);
    dialog.showModal();
  }

  grid.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link) openPhoto(event, link, links.indexOf(link));
  });

  if (coverLink) {
    const coverIndex = links.findIndex(link => link.href === coverLink.href);
    coverLink.addEventListener('click', event => openPhoto(event, coverLink, coverIndex));
  }

  for (const button of controls) {
    button.addEventListener('click', () => show(active + Number(button.dataset.step)));
  }
  dialog.querySelector('.case-lightbox-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => opener?.focus());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(active + (event.key === 'ArrowLeft' ? -1 : 1));
  });
})();
