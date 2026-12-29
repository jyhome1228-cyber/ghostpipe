(()=>{
const search=document.querySelector('#faq-search'),items=[...document.querySelectorAll('.faq-item')],buttons=[...document.querySelectorAll('[data-faq-filter]')],count=document.querySelector('#faq-count'),empty=document.querySelector('#faq-empty');
if(!search||!count||!empty)return;
let category='';
const norm=s=>s.toLowerCase().replace(/[\s?.·]/g,'').replace(/씽크대/g,'싱크대').replace(/화장실/g,'욕실').replace(/가격|요금|금액|얼마|견적|비용/g,'비용').replace(/뚫는|뚫기|뚫어|막혔|막힌|막힘|막혀/g,'막힘').replace(/밤늦게|새벽|심야|밤에/g,'야간').replace(/물이안내려가요|물이안내려가|물이안빠져요|물이안빠져/g,'막힘').replace(/물이올라와요|물넘침/g,'역류');
const aliases={'drain-cost':'하수구 뚫는 비용','fixture-cost':'싱크대 막힘 비용 변기 막힘 비용','night-fee':'야간 출장비 야간 추가비용 주말 비용','arrival':'출동시간 도착시간 얼마나걸려요','multiple':'동시 역류 공용관 공동배관','sink-blocked':'싱크대 막힘','toilet-water':'변기 막힘 역류','odor':'욕실 악취 하수구냄새','ceiling':'아랫집 누수 천장누수','laundry':'세탁기 역류','camera':'배관 카메라'};
function render(){
 const q=norm(search.value),terms=search.value.trim().split(/\s+/).map(norm).filter(Boolean);let n=0;
 for(const item of items){
 const corpus=norm(item.textContent+' '+(aliases[item.id]||''));
 const match=(!category||item.dataset.category===category)&&(corpus.includes(q)||terms.every(t=>corpus.includes(t)));
 item.hidden=!match;if(match)n++;
 }
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.faqFilter===category)));
 count.textContent=n+'개 질문';empty.hidden=n!==0;
}
function reveal(){
 const target=items.find(el=>'#'+el.id===location.hash);if(!target)return;
 search.value='';category='';render();target.open=true;target.scrollIntoView({block:'start'});
}
search.addEventListener('input',render);
buttons.forEach(b=>b.addEventListener('click',()=>{category=b.dataset.faqFilter;render()}));
document.querySelectorAll('.pg-quick a,.pg-permalink').forEach(a=>a.addEventListener('click',()=>{if(location.hash===a.hash)reveal()}));
window.addEventListener('hashchange',reveal);render();reveal();
})();