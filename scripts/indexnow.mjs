import fs from 'node:fs';
import assert from 'node:assert/strict';
const origin='https://pipeghost.co.kr/';
const key='caa6732ce02bf34ebb9b3874775d1a76';
function readUrls(xml){
  const urls=[...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(m=>m[1].replace(/&amp;/g,'&'));
  assert.ok(urls.length && urls.length<=10000,'Invalid sitemap URL count');
  assert.equal(new Set(urls).size,urls.length,'Duplicate sitemap URLs');
  for(const url of urls){
    const u=new URL(url);
    assert.equal(u.origin,new URL(origin).origin);
    assert.ok(!/^\/(admin|backend)(\/|$)/.test(u.pathname),'Private URL: '+url);
  }
  return urls;
}
const urls=readUrls(fs.readFileSync('sitemap.xml','utf8'));
assert.match(key,/^[a-f0-9]{32}$/);
assert.equal(fs.readFileSync(key+'.txt','utf8').trim(),key);
if(process.argv.includes('--test')){
  console.log('Validated '+urls.length+' unique public sitemap URLs and key');
  process.exit(0);
}
const request=url=>fetch(url,{signal:AbortSignal.timeout(15000),cache:'no-store',redirect:'error'});
async function ready(){
  const k=await request(origin+key+'.txt');
  assert.equal(k.status,200);
  assert.equal((await k.text()).trim(),key);
  const s=await request(origin+'sitemap.xml');
  assert.equal(s.status,200);
  assert.deepEqual(readUrls(await s.text()).sort(),[...urls].sort());
  const expectedArea=fs.readFileSync('area/index.html','utf8').match(/<title>([^<]+)<\/title>/)?.[1];
  const area=await request(origin+'area/');
  assert.equal(area.status,200);
  assert.ok(expectedArea && (await area.text()).includes('<title>'+expectedArea+'</title>'),'Regional hub update not deployed');
  const districts=urls.filter(url=>/^https:\/\/pipeghost\.co\.kr\/area\/[^/]+\/[^/]+\/$/.test(url));
  for(let i=0;i<urls.length;i+=5){await Promise.all(urls.slice(i,i+5).map(async url=>{const r=await request(url);assert.equal(r.status,200,'URL unavailable: '+url);const h=await r.text();assert.ok(/<meta name="robots" content="index,follow">/.test(h),'Sitemap URL is not indexable: '+url);assert.ok(h.includes('<link rel="canonical" href="'+url+'">'),'Canonical mismatch: '+url);assert.ok(/<title>[^<]+<\/title>/.test(h),'Missing title: '+url); }));}
  console.log('Verified all '+urls.length+' sitemap URLs, canonical tags, indexability and titles; '+districts.length+' district URLs included');
}
for(let i=1;;i++){
  try{await ready();break;}catch(e){
    if(i===12)throw e;
    console.log('Waiting for live key and sitemap: '+i+'/12');
    await new Promise(r=>setTimeout(r,30000));
  }
}
const result=await fetch('https://api.indexnow.org/indexnow',{
  method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},
  body:JSON.stringify({host:new URL(origin).hostname,key,keyLocation:origin+key+'.txt',urlList:urls}),
  signal:AbortSignal.timeout(30000)
});
console.log('IndexNow HTTP '+result.status+' for '+urls.length+' public URLs');
if(![200,202].includes(result.status))throw Error('IndexNow rejected submission: '+result.status+' '+(await result.text()).slice(0,300));
if(result.status===202)console.log('Key validation pending; not proof of indexing.');

if(process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'status='+result.status+'\ncount='+urls.length+'\n');
if(process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, 'IndexNow HTTP '+result.status+' · '+urls.length+' URLs · '+new Date().toISOString()+'\n');
