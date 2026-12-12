import {firebaseConfig} from './firebase-config.js';
const $=id=>document.getElementById(id);
const status=t=>{$('cloud-status').textContent=t};
async function init(){
 if(!firebaseConfig?.apiKey||!firebaseConfig?.projectId){status('Firebase 미설정 · JSON 편집 및 내보내기는 이용할 수 있습니다.');return}
 const version='11.6.1',base='https://www.gstatic.com/firebasejs/'+version+'/';
 const [{initializeApp},{getAuth,signInWithEmailAndPassword,onAuthStateChanged,signOut},{getFirestore,doc,getDoc,setDoc,serverTimestamp}]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);
 const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getFirestore(app);
 let authorized=false,busy=false;
 const controls=['cloud-load','cloud-save','cloud-logout'];
 function lock(v){busy=v;for(const id of controls)$(id).disabled=v}
 function show(login,actions){$('cloud-login').hidden=!login;$('cloud-actions').hidden=!actions}
 onAuthStateChanged(auth,async user=>{authorized=false;show(!user,false);if(!user){status('관리자 로그인 필요');return}try{const snap=await getDoc(doc(db,'admins',user.uid));if(auth.currentUser?.uid!==user.uid)return;authorized=snap.exists()&&snap.data().enabled===true;show(false,authorized);status(authorized?'관리자 인증 완료 · 비공개 초안 저장 가능':'관리자 권한이 없습니다.');if(!authorized)await signOut(auth)}catch{status('관리자 권한 확인 실패');await signOut(auth)}});
 $('cloud-login').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget,button=form.querySelector('button');button.disabled=true;try{const data=new FormData(form);await signInWithEmailAndPassword(auth,String(data.get('email')),String(data.get('password')));form.reset()}catch{status('로그인 실패 · 계정과 설정을 확인하세요.')}finally{button.disabled=false}});
 $('cloud-logout').onclick=async()=>{if(busy)return;try{await signOut(auth)}catch{status('로그아웃 실패')}};
 $('cloud-load').onclick=async()=>{if(busy||!authorized||!auth.currentUser)return;const bridge=window.ghostpipeDraft;if(!bridge)return;if(bridge.isDirty()&&!confirm('저장하지 않은 편집 내용을 서버 초안으로 교체할까요?'))return;lock(true);try{const snap=await getDoc(doc(db,'privateDrafts',auth.currentUser.uid));if(!snap.exists()){status('저장된 초안이 없습니다.');return}bridge.replace(JSON.parse(snap.data().payload));status('서버 초안 불러오기 완료')}catch{status('초안 불러오기 실패 · 권한과 데이터 확인 필요')}finally{lock(false)}};
 $('cloud-save').onclick=async()=>{if(busy||!authorized||!auth.currentUser)return;lock(true);try{const bridge=window.ghostpipeDraft,payload=JSON.stringify(bridge.get());if(new TextEncoder().encode(payload).length>700000)throw Error('size');await setDoc(doc(db,'privateDrafts',auth.currentUser.uid),{payload,updatedAt:serverTimestamp()});if(JSON.stringify(bridge.get())===payload)bridge.markSaved();status('서버 초안 저장 완료 · 홈페이지에는 아직 게시되지 않았습니다.')}catch{status('저장 실패 · 데이터 크기, 권한, 연결 설정을 확인하세요.')}finally{lock(false)}};
}
init().catch(()=>status('Firebase 초기화 실패 · 프로젝트 설정을 확인하세요.'));
