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
    mascot.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="3 2 23 23" focusable="false">
      <g fill="#1f3fa5">
        <path d="M19.57,23.22h-4.78c-.85,0-1.65-.11-2.47-.28-2.5-.58-4.57-2.17-5.73-4.47-1.72-3.42-1.49-7.69.26-11.04.85-1.62,2.13-2.88,3.8-3.59,2.21-.94,4.71-.58,6.5,1.04,1.36,1.22,2.14,2.94,2.05,4.79-.07,1.45-.62,2.74-1.4,3.92-.72,1.08-1.69,2.12-1.03,3.31.54.98,1.7.92,2.81.9v5.43Z"/>
        <path d="M23.62,22.51c-.02.51-.41.95-.93.96h-2.5s0-5.9,0-5.9h2.42c.59,0,1.03.49,1.01,1.07v3.88Z"/>
      </g>
      <g class="pointer-mascot-eyes" fill="#fff">
        <path d="M12.01,10.55c.65-.87.6-2.14-.08-2.95-.27-.32-.66-.5-1.02-.47s-.7.22-.94.53c-.65.85-.65,2.08,0,2.92.28.36.63.55,1.05.53.35-.02.71-.2.98-.56Z"/>
        <path d="M16.43,10.57c.66-.88.63-2.11-.04-2.95-.25-.31-.65-.5-1.01-.49s-.74.23-.99.56c-.63.84-.62,2.05,0,2.89.26.36.65.55,1.04.54.36,0,.72-.19.99-.55Z"/>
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

/* UI02 — shared footer and section navigation */
(()=>{const script=document.currentScript;if(!script?.src)return;const root=new URL('../',script.src);const footer=document.querySelector('footer.site-footer');if(footer&&!footer.classList.contains('restored-footer')){const template=document.createElement('template');template.innerHTML="<footer class=\"site-footer restored-footer\"><div class=\"shell footer-main\"><div class=\"footer-identity\"><a class=\"footer-brand\" href=\"__ROOT__\">배관고스트</a><p class=\"footer-tagline\">막힘이 유령처럼 사라집니다</p><p>하수구막힘 · 싱크대막힘 · 변기막힘 · 배관청소 · 고압세척 · 누수탐지</p><p class=\"footer-description\">배관고스트는 쿨컴퍼니가 운영하는 배관 전문 브랜드입니다.</p><p class=\"company-info\">운영사: 쿨컴퍼니 · 대표: 박규리<br>사업자등록번호: 473-15-03096<br>전화: <a href=\"tel:01097265024\">010-9726-5024</a> (24시간 연중무휴)</p></div><div class=\"footer-links\"><h2>서비스</h2><a href=\"__ROOT__service/drain/\">하수구막힘</a><a href=\"__ROOT__service/sink/\">싱크대막힘</a><a href=\"__ROOT__service/toilet/\">변기막힘</a><a href=\"__ROOT__service/bathroom/\">욕실·배수구막힘</a><a href=\"__ROOT__service/cleaning/\">배관청소</a><a href=\"__ROOT__service/jetting/\">고압세척</a><a href=\"__ROOT__service/leak/\">누수탐지</a></div><div class=\"footer-links\"><h2>바로가기</h2><a href=\"__ROOT__area/\">출동지역 안내</a><a href=\"__ROOT__case/\">시공사례</a><a href=\"__ROOT__tips/\">배관 정보·꿀팁</a><a href=\"__ROOT__about/\">회사소개</a><a href=\"__ROOT__contact/\">문의하기</a><a href=\"__ROOT__price/\">비용 안내</a><a href=\"__ROOT__faq/\">자주 묻는 질문</a></div></div><div class=\"shell footer-coverage\"><h2>출동지역</h2><a href=\"__ROOT__area/\">서울·경기·인천·경남·전남광주통합특별시 전체 출동지역 보기 ›</a></div><div class=\"shell footer-bottom\"><small>© 2026 배관고스트. All rights reserved.</small><a href=\"https://ghostpipe.co.kr/\">기존 공식 홈페이지</a></div></footer>".replaceAll('__ROOT__',root.href);footer.replaceWith(template.content)}const nav=document.querySelector('#navlinks');if(!nav)return;const current=new URL(location.href).pathname.replace(/index\.html$/,'');for(const link of nav.querySelectorAll('a')){const target=new URL(link.href).pathname.replace(/index\.html$/,'');if(current===target){link.setAttribute('aria-current','page')}else if(current.startsWith(target)&&target!==root.pathname){link.setAttribute('aria-current','location')}}})();

(() => {
  if (location.hostname !== 'pipeghost.co.kr' || location.pathname === '/admin' || location.pathname.startsWith('/admin/')) return;
  import(new URL('visitor-tracking.js', document.currentScript.src).href)
    .catch(() => {});
})();
