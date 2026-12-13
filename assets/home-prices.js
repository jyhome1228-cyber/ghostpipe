(() => {
  const dialog = document.getElementById('home-price-dialog');
  const grid = document.querySelector('.home-price-grid');
  if (!grid || !dialog || typeof dialog.showModal !== 'function') return;

  const title = document.getElementById('home-price-title');
  const amount = document.getElementById('home-price-amount');
  const detail = document.getElementById('home-price-detail');
  let opener;

  grid.addEventListener('click', event => {
    const card = event.target.closest('.home-price-card');
    if (!card || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    opener = card;
    title.textContent = card.querySelector('.home-price-label').textContent;
    amount.replaceChildren(...Array.from(card.querySelector('.home-price-amount').childNodes, node => node.cloneNode(true)));
    detail.textContent = card.dataset.priceDetail;
    dialog.showModal();
    Promise.resolve(window.gpPrices).then(() => {
      if (dialog.open && opener === card) amount.replaceChildren(...Array.from(card.querySelector('.home-price-amount').childNodes, node => node.cloneNode(true)));
    });
  });

  dialog.addEventListener('close', () => opener?.focus());

  let startedOnBackdrop = false;
  function onBackdrop(event) {
    if (event.target !== dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom;
  }

  dialog.addEventListener('pointerdown', event => {
    startedOnBackdrop = onBackdrop(event);
  });
  dialog.addEventListener('click', event => {
    if (startedOnBackdrop && onBackdrop(event)) dialog.close();
    startedOnBackdrop = false;
  });
})();
