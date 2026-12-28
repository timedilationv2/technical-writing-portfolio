(() => {
 'use strict';
 const header=document.querySelector('.journey-header');
 const back=document.getElementById('journey-back');
 const names={'index.html':'Home','proposal.html':'Reader','drawings.html':'Drawings','search.html':'Search results','pdf.html':'PDFs','cooling-review.html':'Cooling tower writing sample','proposal-markup.html':'Markdown proposal','water-reference.html':'Water system reference'};
 const folder=new URL('.',location.href);
 const sameFile=u=>u.protocol===folder.protocol&&u.host===folder.host&&new URL('.',u).pathname===folder.pathname;
 const leaf=u=>u.pathname.split('/').pop()||'index.html';
 function safeRoute(raw){
  if(typeof raw!=='string'||raw.length>11000)return null;
  try{
   const u=new URL(raw,folder), path=leaf(u), h=u.hash;
   if(!sameFile(u)||!Object.hasOwn(names,path)||u.username||u.password)return null;
   const params=new URLSearchParams();
   if(path==='search.html'||path==='proposal-markup.html'||path==='water-reference.html'){
    const q=u.searchParams.get('q');if(q)params.set('q',q.slice(0,120));
   }else if(path==='pdf.html'){
    const item=u.searchParams.get('edition'), page=u.searchParams.get('page');
    if(['field','short','summary','original'].includes(item))params.set('edition',item);
    if(/^[0-9]{1,3}$/.test(page||''))params.set('page',page);
   }
   const validHash=path==='proposal.html'?/^#(?:page=[0-9]{1,3}|trace=(?:cooling|coal|water)(?:&step=[1-6])?)$/:/^#[a-zA-Z0-9_-]{1,90}$/;
   return path+(params.size?'?'+params.toString():'')+(validHash.test(h)?h:'');
  }catch{return null}
 }
 function readTrail(){
  try{
   const raw=new URLSearchParams(location.search).get('trail');
   if(!raw||raw.length>6400)return [];
   const seq=JSON.parse(raw);if(!Array.isArray(seq))return [];
   return seq.slice(-6).flatMap(x=>{
    const r=safeRoute(x?.r);
    return r?[{r,y:Math.max(0,Math.min(300000,Math.round(Number(x.y)||0))),
     f:typeof x.f==='string'?x.f.slice(0,180):'', i:Math.max(0,Math.min(100,Math.round(Number(x.i)||0))),
     t:Math.max(-1000,Math.min(5000,Math.round(Number(x.t)||0)))}]:[];
   });
  }catch{return []}
 }
 const trail=readTrail();
 const here=leaf(new URL(location.href));
 function makeURL(route,stack,restore=false){
  const u=new URL(route,folder);
  if(stack.length)u.searchParams.set('trail',JSON.stringify(stack.slice(-6)));
  if(restore)u.searchParams.set('returning','1');
  return leaf(u)+u.search+u.hash;
 }
 function key(a){return a.id?'#'+a.id:a.getAttribute('href')||''}
 function matches(f){return Array.from(document.querySelectorAll('a[href]')).filter(a=>key(a)===f&&!a.closest('.journey-header'))}
 const snapshot=a=>{
  let r=safeRoute(location.href);
  if(here==='proposal-markup.html'){
    const n=Number(document.body.dataset.readingPage);
    if(n>=1&&n<=178)r=r.split('#')[0]+'#page-'+n;
    else if(n===179)r=r.split('#')[0]+'#editorial-notes';
  }
  const f=a&&!a.closest('.journey-header')?key(a):'';
  return {r,y:Math.round(scrollY),f:f.slice(0,180),i:Math.max(0,matches(f).indexOf(a)),t:f?Math.round(a.getBoundingClientRect().top):0};
 };
 function label(route){
  const u=new URL(route,folder), path=leaf(u);
  if(path==='proposal.html'){
   const p=new URLSearchParams(u.hash.slice(1)).get('page');
   return p?'Back to source page '+p:'Back to the source reader';
  }
  if(path==='cooling-review.html'||(path==='index.html'&&u.hash==='#cooling-tower-review'))return 'Back to the cooling tower writing sample';
  if(path==='proposal-markup.html')return 'Back to the Markdown proposal';
  if(path==='water-reference.html')return 'Back to the water-system reference';
  if(path==='index.html'&&u.hash&&u.hash!=='#home')return 'Back to the field guide';
  if(path==='search.html')return u.searchParams.has('q')?'Back to search results':'Back to Search & Index';
  if(path==='drawings.html')return 'Back to drawings';
  if(path==='pdf.html')return 'Back to the PDF';
  return 'Back to the project homepage';
 }
 const isReturn=new URLSearchParams(location.search).get('returning')==='1';
 // Returning URLs carry the destination position; the last entry is the position,
 // not another step back. Remove that entry from navigation state only.
 const restore=isReturn?trail.pop():null;
 const previous=trail.at(-1);
 if(previous){
  back.href=makeURL(previous.r,trail,true);
  back.textContent='← '+label(previous.r);
  back.parentElement.hidden=false;
 }
 function pageNumber(){
  if(here==='proposal.html')return Number(document.getElementById('num')?.value)||0;
  if(here==='pdf.html'){
   const q=new URLSearchParams(location.search);
   return q.get('edition')==='original'?Math.min(178,Math.max(1,Number(q.get('page'))||1)):0;
  }
  if(here==='drawings.html')return Number(location.hash.match(/^#drawing-(\d+)$/)?.[1])||0;
  return 0;
 }
 function syncModes(){
  const p=pageNumber(), a=k=>header.querySelector('[data-journey-mode="'+k+'"]');
  a('reader').href='proposal.html#page='+(p||1);
  a('pdfs').href=p?'pdf.html?edition=original&page='+p:'pdf.html';
  a('drawings').href=p>=159&&p<=178?'drawings.html#drawing-'+p:'drawings.html';
  if(here==='index.html'&&location.hash&&location.hash!=='#home')
   a('home').removeAttribute('aria-current');
  else if(here==='index.html')a('home').setAttribute('aria-current','page');
 }
 function headerSize(){document.documentElement.style.setProperty('--journey-header-height',header.offsetHeight+'px')}
 new ResizeObserver(headerSize).observe(header);headerSize();syncModes();
 addEventListener('hashchange',syncModes);addEventListener('popstate',syncModes);
 document.addEventListener('arifwala:guide-route',syncModes);
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');
  if(!a||a===back||e.defaultPrevented||e.button!==0||e.metaKey||e.altKey||e.shiftKey||e.ctrlKey||a.target||a.hasAttribute('download'))return;
  if(a.dataset.journeyMode||a.id==='pdf-page')syncModes();
  const href=a.getAttribute('href');if(href.startsWith('#'))return;
  const r=safeRoute(href);if(!r)return;
  const u=new URL(r,folder), now=safeRoute(location.href);
  if(r===now){e.preventDefault();return}
  if(leaf(u)===here&&here!=='pdf.html'){
   if(here!=='index.html'||a.dataset.journeyMode!=='home')return;
  }
  if(!now)return;
  const stack=a.dataset.journeyMode==='home'?[]:[...trail,snapshot(a)];
  e.preventDefault();location.assign(makeURL(r,stack));
 });
 function ready(){
  if(restore){
   // Restore focus and offset after the destination recreated its results list.
   const a=restore.f?matches(restore.f)[restore.i]:null;
   const y=a?scrollY+a.getBoundingClientRect().top-restore.t:restore.y;
   a?.focus({preventScroll:true});window.scrollTo({left:0,top:Math.max(0,y),behavior:'instant'});
   return;
  }
  if(!previous)return;
  const focus=here==='drawings.html'&&/^#drawing-\d+$/.test(location.hash)
   ?document.getElementById(location.hash.slice(1))
   :here==='proposal.html'&&/^#page=\d+$/.test(location.hash)?document.getElementById('page-title'):null;
  if(focus){focus.focus({preventScroll:true});focus.scrollIntoView({block:'start',behavior:'instant'})}
 }
 const run=()=>requestAnimationFrame(()=>requestAnimationFrame(ready));
 if(document.readyState==='complete')run();else addEventListener('load',run,{once:true});
})();
