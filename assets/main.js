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
  trigger.innerHTML = '<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="5" height="5" rx="1"/><rect x="12" y="3" width="5" height="5" rx="1"/><rect x="3" y="12" width="5" height="5" rx="1"/><rect x="12" y="12" width="5" height="5" rx="1"/></svg><span>서비스 바로가기</span>';
  dock.prepend(trigger);
  dock.classList.add('service-quick');

  const wide = matchMedia('(min-width: 1860px) and (min-height: 560px)');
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

(() => {
  const enabled = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
  let mascot;
  let eyes;
  let blink;
  let frame = 0;
  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;

  function createMascot() {
    mascot = document.createElement('div');
    mascot.className = 'pointer-mascot';
    mascot.hidden = true;
    mascot.setAttribute('aria-hidden', 'true');
    mascot.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="6 4.5 21.3 19" focusable="false">
      <g fill="#1f3fa5">
        <path d="M8.57 13.87v-7.28c-.24-.03-.51-.03-.73.03-.52.12-.81.54-.81 1.07v5.26c0 .72.76 1.07 1.54.92Z"/>
        <rect x="9.26" y="5.6" width="2.97" height="9.29" rx=".7"/>
        <path d="M25.55 18.4v-4.49a7.2 7.2 0 0 0-2.24-5.51c-1.23-1.13-2.79-1.83-4.49-1.83H12.9v7.31l2.37.02c1.16.07 2.11.93 2.28 2.05v2.45Z"/>
        <rect x="16.83" y="19.07" width="9.46" height="3.08" rx=".75"/>
      </g>
      <g class="pointer-mascot-eyes" fill="#fff">
        <circle cx="18.08" cy="11.13" r=".91"/>
        <circle cx="21.52" cy="11.13" r=".91"/>
      </g>
    </svg>`;
    eyes = mascot.querySelector('.pointer-mascot-eyes');
    document.body.append(mascot);
  }

  function updatePosition() {
    frame = 0;
    x += (targetX - x) * .27;
    y += (targetY - y) * .27;
    const moving = Math.hypot(targetX - x, targetY - y) > .4;
    if (!moving) {
      x = targetX;
      y = targetY;
    }
    mascot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    if (moving) frame = requestAnimationFrame(updatePosition);
  }

  function hide() {
    if (!mascot) return;
    mascot.hidden = true;
    cancelAnimationFrame(frame);
    frame = 0;
  }

  document.addEventListener('pointermove', event => {
    if (!enabled.matches || event.pointerType !== 'mouse') {
      hide();
      return;
    }

    if (!mascot) createMascot();
    const edge = 41;
    targetX = event.clientX + (event.clientX < innerWidth - edge ? 16 : -39);
    targetY = event.clientY + (event.clientY < innerHeight - edge ? 16 : -39);
    if (mascot.hidden) {
      x = targetX;
      y = targetY;
      mascot.hidden = false;
      updatePosition();
    } else if (!frame) {
      frame = requestAnimationFrame(updatePosition);
    }
  }, { passive: true });

  document.addEventListener('pointerdown', event => {
    if (!enabled.matches || event.pointerType !== 'mouse' || event.button !== 0 || !eyes || mascot.hidden) return;
    blink?.cancel();
    blink = eyes.animate(
      [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.13)', offset: .42 }, { transform: 'scaleY(1)' }],
      { duration: 190, easing: 'ease-in-out' }
    );
  }, { capture: true, passive: true });

  document.documentElement.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  enabled.addEventListener('change', hide);
})();

(() => {
  const script = document.currentScript;
  if (!script?.src || document.querySelector('link[rel~="icon"]')) return;

  const favicon = document.createElement('link');
  favicon.rel = 'icon';
  favicon.type = 'image/svg+xml';
  favicon.href = new URL('favicon.svg', script.src).href;
  document.head.append(favicon);
})();
