import {firebaseConfig} from './firebase-config.js';
const $=id=>document.getElementById(id);
const status=t=>{$($('admin-workspace').hidden?'login-status':'cloud-status').textContent=t};
async function init(){
 if(!firebaseConfig?.apiKey||!firebaseConfig?.projectId||!firebaseConfig?.appId){status('서버 저장 미연결 · 브라우저 편집 및 JSON 내보내기를 이용할 수 있습니다.');return}
 const version='11.6.1',base='https://www.gstatic.com/firebasejs/'+version+'/';
 const [{initializeApp},{getAuth,signInWithEmailAndPassword,onAuthStateChanged,signOut},{getFirestore,doc,getDocFromServer,setDoc,serverTimestamp,collection,query,where,getDocsFromServer}]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);
 const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getFirestore(app);
 let authorizedUid=null,busy=false,epoch=0;
 const controls=['cloud-load','cloud-save','cloud-logout'];
 const current=()=>authorizedUid&&auth.currentUser?.uid===authorizedUid?authorizedUid:null;
 function lock(v){busy=v;for(const id of controls)$(id).disabled=v}
 const workspace=$('admin-workspace'), report=$('traffic-report'), metric=$('traffic-metric');
 let requestId=0, chartDays=new Map();
 const periods=[...document.querySelectorAll('input[name="traffic-period"]')];
 const overview=['traffic-today','traffic-week','traffic-month'];
 const fmt=new Intl.NumberFormat('ko-KR');
 const dateLabel=day=>new Date(day*86400000).toISOString().slice(0,10);

 function renderChart(){
  const chart=$('traffic-chart');
  chart.replaceChildren();
  chart.hidden=!chartDays.size;
  const key=metric.value;
  const max=Math.max(1,...[...chartDays.values()].map(day=>day[key]));
  for(const [day,daily] of chartDays){
   const count=daily[key], column=document.createElement('div');
   column.className='traffic-column';
   column.title=dateLabel(day)+' · '+fmt.format(count);
   const track=document.createElement('div'), bar=document.createElement('div');
   const value=document.createElement('strong'), date=document.createElement('span');
   track.className='traffic-track';bar.className='traffic-bar';
   bar.style.height=count/max*100+'%';
   value.textContent=fmt.format(count);
   date.textContent=dateLabel(day).slice(5).replace('-','.');
   track.append(bar,value);column.append(track,date);chart.append(column);
  }
 }
 const numbers=['traffic-visitors','traffic-views','traffic-calls','traffic-repeat','traffic-callers','traffic-call-rate'];
 function show(login,actions){
  $('admin-login').hidden=actions;
  workspace.hidden=!actions;
  $('cloud-login').hidden=!login;
  $('cloud-actions').hidden=!actions;
  if(!actions){requestId++;report.hidden=true;chartDays.clear();renderChart();for(const id of [...numbers,...overview])$(id).textContent='';}
 }
 function showView(){
  const content=location.hash==='#dashboard' || location.hash==='#cloud-panel';
  workspace.classList.toggle('show-content',content);
  workspace.querySelector('.admin-content-jump').toggleAttribute('aria-current',content);
  workspace.querySelector('.admin-traffic-jump').toggleAttribute('aria-current',!content);
  workspace.querySelector('[aria-current]').setAttribute('aria-current','page');
 }
 async function loadTraffic(){
  const uid=current();if(!uid)return;
  const id=++requestId;
  const label=$('visitor-status'), refresh=$('traffic-refresh');
  report.hidden=false;refresh.disabled=true;
  label.textContent='방문자 통계를 불러오는 중입니다.';
  for(const key of [...numbers,...overview])$(key).textContent='—';
  chartDays.clear();renderChart();$('traffic-detail').hidden=true;
  const today=Math.floor((Date.now()+32400000)/86400000);
  const mode=periods.find(input=>input.checked)?.value??'week';
  const endDate=new Date(today*86400000);
  const weekStart=today-(endDate.getUTCDay()+6)%7;
  const monthStart=today-endDate.getUTCDate()+1;
  const start={day:today,week:weekStart,month:monthStart}[mode];
  const dailyRows=$('traffic-days');
  dailyRows.replaceChildren();
  try{
   const rows=await getDocsFromServer(query(collection(db,'trafficDaily'),where('day','>=',Math.min(weekStart,monthStart)),where('day','<=',today)));
   if(id!==requestId||current()!==uid)return;
   const browsers=new Map(), days=new Map();
   for(let day=start;day<=today;day++)days.set(day,{visitors:0,views:0,calls:0});
   const todayIds=new Set(), weekIds=new Set(), monthIds=new Set();
   let views=0,calls=0;
   rows.forEach(row=>{
    const d=row.data();
    if(d.day===today)todayIds.add(d.uid);
    if(d.day>=weekStart)weekIds.add(d.uid);
    if(d.day>=monthStart)monthIds.add(d.uid);
    const daily=days.get(d.day);
    if(!daily)return;
    const total=browsers.get(d.uid)??{views:0,calls:0};
    total.views+=d.views;total.calls+=d.calls;browsers.set(d.uid,total);
    daily.visitors++;daily.views+=d.views;daily.calls+=d.calls;
    views+=d.views;calls+=d.calls;
   });
   [todayIds,weekIds,monthIds].forEach((ids,index)=>{$(overview[index]).textContent=fmt.format(ids.size)});
   chartDays=days;renderChart();$('traffic-detail').hidden=false;
   const totals=[...browsers.values()];
   const repeat=totals.filter(d=>d.views>=2).length;
   const callers=totals.filter(d=>d.calls>0).length;
   [browsers.size,views,calls,repeat,callers].forEach((value,index)=>{$(numbers[index]).textContent=fmt.format(value)});
   $(numbers[5]).textContent=browsers.size ? (callers/browsers.size*100).toFixed(1)+'%' : '—';
   for(const [day,daily] of [...days].reverse()){
    const row=document.createElement('tr');
    for(const value of [dateLabel(day),fmt.format(daily.visitors),fmt.format(daily.views),fmt.format(daily.calls)]){
     const cell=document.createElement('td');cell.textContent=value;row.append(cell);
    }
    dailyRows.append(row);
   }
   const range=start===today?dateLabel(today):dateLabel(start)+' ~ '+dateLabel(today);
   label.textContent=range+' · 한국 시간'+(!browsers.size?' · 집계된 방문 없음':'');
  }catch{
   if(id===requestId&&current()===uid)label.textContent='통계를 불러오지 못했습니다. 새로고침으로 다시 시도할 수 있습니다.';
  }finally{if(id===requestId&&current()===uid)refresh.disabled=false;}
 }
 addEventListener('hashchange',()=>{showView();if(!workspace.classList.contains('show-content')&&report.hidden)loadTraffic();});
 showView();
 for(const input of periods)input.addEventListener('change',loadTraffic);
 metric.addEventListener('change',renderChart);
 $('traffic-refresh').addEventListener('click',loadTraffic);
 onAuthStateChanged(auth,async user=>{
  const token=++epoch;authorizedUid=null;show(!user,false);
  if(!user){status('관리자 로그인 필요');return}
  status('관리자 권한 확인 중');
  try{
   const snap=await getDocFromServer(doc(db,'admins',user.uid));
   if(token!==epoch||auth.currentUser?.uid!==user.uid)return;
   if(!snap.exists()||snap.data().enabled!==true){await signOut(auth);status('관리자 권한이 없습니다.');return}
   authorizedUid=user.uid;show(false,true);status('관리자 인증 완료 · 비공개 초안 저장 가능');if(!workspace.classList.contains('show-content'))loadTraffic();
  }catch{if(token!==epoch||auth.currentUser?.uid!==user.uid)return;await signOut(auth).catch(()=>{});show(!auth.currentUser,false);status('관리자 권한 확인 실패 · 연결과 권한을 확인해 주세요.')}
 });
 $('cloud-login').addEventListener('submit',async e=>{
  e.preventDefault();const form=e.currentTarget,button=form.querySelector('button');if(button.disabled)return;button.disabled=true;
  try{const data=new FormData(form);history.replaceState(null,'',location.pathname+location.search+'#visitor-stats');showView();await signInWithEmailAndPassword(auth,String(data.get('email')),String(data.get('password')));form.reset()}
  catch{status('로그인 실패 · 계정과 설정을 확인하세요.')}finally{button.disabled=false}
 });
 $('cloud-logout').onclick=async()=>{if(busy)return;try{await signOut(auth)}catch{status('로그아웃 실패')}};
 $('cloud-load').onclick=async()=>{
  const uid=current();if(busy||!uid)return;const bridge=window.ghostpipeDraft;if(!bridge)return;
  if(bridge.isDirty()&&!confirm('저장하지 않은 편집 내용을 서버 초안으로 교체할까요?'))return;
  lock(true);try{
   const snap=await getDocFromServer(doc(db,'privateDrafts',uid));
   if(current()!==uid)return;
   if(!snap.exists()){status('저장된 초안이 없습니다.');return}
   if(bridge.isDirty()&&!confirm('현재 편집 내용을 서버 초안으로 교체할까요?'))return;
   bridge.replace(JSON.parse(snap.data().payload));bridge.markSaved();status('서버 초안 불러오기 완료 · 홈페이지에는 게시되지 않았습니다.');
  }catch{status('초안 불러오기 실패 · 권한과 데이터 확인 필요')}finally{lock(false)}
 };
 $('cloud-save').onclick=async()=>{
  const uid=current();if(busy||!uid)return;lock(true);
  try{
   const bridge=window.ghostpipeDraft,payload=JSON.stringify(bridge.get());
   if(new TextEncoder().encode(payload).length>700000){status('초안 용량이 700KB를 초과합니다. JSON으로 내보내 주세요.');return}
   await setDoc(doc(db,'privateDrafts',uid),{payload,updatedAt:serverTimestamp()});
   if(current()!==uid)return;
   let unchanged=false;try{unchanged=JSON.stringify(bridge.get())===payload}catch{}
   if(unchanged)bridge.markSaved();
   status(unchanged?'서버 초안 저장 완료 · 홈페이지에는 아직 게시되지 않았습니다.':'서버에 이전 편집본을 저장했습니다. 새 변경 사항은 다시 저장해 주세요.');
  }catch{status('저장 실패 · 편집 항목, 권한 및 연결 설정을 확인해 주세요.')}finally{lock(false)}
 };
}
init().catch(()=>{ $('cloud-login').hidden=true;$('cloud-actions').hidden=true;status('서버 저장 연결 실패 · 브라우저 편집 및 JSON 내보내기를 이용해 주세요.');});
