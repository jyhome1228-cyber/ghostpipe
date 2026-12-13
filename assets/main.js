(()=>{const button=document.querySelector('.menu'),nav=document.querySelector('#navlinks');if(!button||!nav)return;function setOpen(open){nav.classList.toggle('open',open);button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기')}button.addEventListener('click',()=>setOpen(!nav.classList.contains('open')));nav.addEventListener('click',e=>{if(e.target.closest('a'))setOpen(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setOpen(false);button.focus()}});document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!button.contains(e.target))setOpen(false)});const media=matchMedia('(max-width:1100px)');media.addEventListener('change',()=>setOpen(false))})();
;(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;const sections=document.querySelectorAll('.service-showcase .service-tiles,.area-showcase .area-feature,.case-showcase .editorial-heading,.service-detail-body .detail-block');const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;entry.target.classList.add('gp-enter');observer.unobserve(entry.target)}},{threshold:.12});sections.forEach(el=>observer.observe(el));})();
(() => {
  const dock = document.querySelector('.site-header .subnav');
  const list = dock?.querySelector('.service-nav');
  if (!list) return;

  list.id ||= 'service-quick-links';
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'service-quick-toggle';
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', list.id);
  trigger.setAttribute('aria-label', '서비스 바로가기');
  trigger.innerHTML = '<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="5" height="5" rx="1"/><rect x="12" y="3" width="5" height="5" rx="1"/><rect x="3" y="12" width="5" height="5" rx="1"/><rect x="12" y="12" width="5" height="5" rx="1"/></svg><span>서비스</span>';
  dock.prepend(trigger);
  dock.classList.add('service-quick');

  const wide = matchMedia('(min-width: 1800px) and (min-height: 560px)');
  function setOpen(open) {
    dock.toggleAttribute('data-open', open);
    trigger.setAttribute('aria-expanded', String(open));
  }

  trigger.addEventListener('click', () => {
    setOpen(!dock.hasAttribute('data-open'));
  });

  document.addEventListener('click', event => {
    if (!dock.contains(event.target)) setOpen(false);
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || wide.matches || !dock.hasAttribute('data-open')) return;
    const focusInDock = dock.contains(document.activeElement);
    setOpen(false);
    if (focusInDock) trigger.focus();
  });

  wide.addEventListener('change', () => {
    setOpen(false);
    if (!wide.matches && list.contains(document.activeElement)) trigger.focus();
  });
})();
