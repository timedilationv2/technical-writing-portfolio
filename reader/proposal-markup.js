(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const pages=[...document.querySelectorAll('.markup-page')], links=[...document.querySelectorAll('[data-cue]')], groups=[...document.querySelectorAll('.toc-section')];
 const label=$('markup-position'), title=$('markup-current-title'), field=$('markup-number');
 const rail=$('markup-contents'), toggle=$('toggle-contents'), phone=matchMedia('(max-width:760px)');
 const header=document.querySelector('.markup-body .journey-header'), bar=document.querySelector('.markup-locator');
 const prev=$('markup-prev'),next=$('markup-next'), notes=$('editorial-notes');
 let frame=0,active=-1,lastGroup=null,trackTimer=0,outlineChapter=-1,outlineLinks=[];
 const outline=$('chapter-outline'),outlineLabel=document.querySelector('.outline-title'),overviewNav=document.querySelector('.overview-nav');
 const normalize=t=>t.toLowerCase().replace(/[‐‑–—]/g,'-').replace(/³/g,'3').replace(/²/g,'2').replace(/\s+/g,' ').trim();
 const drawingIds=new Map();
 let register=$('drawing-register')?.nextElementSibling;
 while(register&&register.tagName!=='TABLE'&&!register.querySelector('table'))register=register.nextElementSibling;
 for(const row of register?.querySelectorAll('tbody tr')||[]){
   const cells=row.querySelectorAll('td');if(cells.length>=3)drawingIds.set(Number(cells[0].textContent.trim()),cells[1].textContent.trim());
 }
 const index=pages.map(p=>{const n=Number(p.dataset.page),id=drawingIds.get(n)||'',raw=(id+' '+[...p.querySelectorAll('h2,h3,h4,p,td,th,li')].map(e=>e.textContent).join(' ')).replace(/\s+/g,' ').trim();return {n,id,title:p.querySelector('h2').textContent,raw,text:normalize(raw)}});
 const size=()=>{document.documentElement.style.setProperty('--wiki-bar-height',bar.offsetHeight+'px');queue()};
 new ResizeObserver(size).observe(bar);
 function panel(open,focus=false){
  rail.classList.toggle('is-open',open);toggle.setAttribute('aria-expanded',String(open));
  if(focus)(open?$('wiki-query'):toggle).focus({preventScroll:true});
 }
 toggle.addEventListener('click',()=>panel(!rail.classList.contains('is-open'),true));
 $('close-contents').addEventListener('click',()=>panel(false,true));
 phone.addEventListener('change',()=>{panel(false);queue()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&rail.classList.contains('is-open'))panel(false,true)});
 function renderOutline(n,c){
  if(!outline)return;
  if(c!==outlineChapter){
   outlineChapter=c;outline.replaceChildren();$('mobile-chapter-outline').replaceChildren();outlineLinks=[];
   const add=(id,txt,depth=1)=>{const a=document.createElement('a');a.href='#'+id;a.textContent=txt;a.dataset.depth=depth;outline.append(a);$('mobile-chapter-outline').append(a.cloneNode(true));outlineLinks.push([a,document.getElementById(id)]);};
   if(c===0){outlineLabel.textContent='On this page';add('where-the-150-mw-comes-from','Power rating');add('page-4','Design proposal');add('page-44','Equipment schedules');add('page-119','Manufacturer documents');add('page-159','Engineering drawings');}
   else if(c===179){outlineLabel.textContent='Editorial notes';for(const h of notes.querySelectorAll('h2[id],h3[id]'))add(h.id,h.textContent);}
   else{
    outlineLabel.textContent='In this chapter';const i=links.findIndex(a=>+a.dataset.cue===c),end=(links[i+1]?+links[i+1].dataset.cue:179)-1;
    for(let j=c;j<=end;j++){
     if(j===c||!pages[j-1].querySelector('[data-outline]'))add('page-'+j,j===c?pages[j-1].querySelector('h2').textContent:'Source page '+j);
     for(const h of pages[j-1].querySelectorAll('[data-outline]'))add(h.id,h.textContent,Number(h.dataset.depth||2));
    }
   }
  }
  const line=header.offsetHeight+bar.offsetHeight+26;
  let activeLink=null;for(const [a,el] of outlineLinks){if(el&&el.getBoundingClientRect().top<=line)activeLink=a;}
  outlineLinks.forEach(([a])=>a===activeLink?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
  for(const a of $('mobile-chapter-outline').querySelectorAll('a')){if(activeLink&&a.hash===activeLink.hash)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
  $('outline-source-link').href='proposal.html#page='+Math.max(1,Math.min(n,178));
  $('outline-source-link').textContent='Original page '+Math.max(1,Math.min(n,178));
 }
 function update(){
  frame=0;const line=header.offsetHeight+bar.offsetHeight+25;
  let a=0,b=pages.length;while(a<b){const m=(a+b)>>1;if(pages[m].getBoundingClientRect().top<=line)a=m+1;else b=m}
  const n=notes.getBoundingClientRect().top<=line?179:a;
  let mark=null;if(n>0&&n<=178){for(const el of links){if(+el.dataset.cue<=n)mark=el;else break}}
  const chapter=n===179?179:mark?+mark.dataset.cue:0;renderOutline(n,chapter);
  if(n===active)return;active=n;document.body.dataset.readingPage=String(n);
  label.textContent=n===179?'Editorial notes':n?'Page '+n+' of '+pages.length:'Overview';
  title.textContent=mark?mark.querySelector('span').textContent:'';
  if(document.activeElement!==field)field.value=n>0&&n<=178?String(n):'';
  prev.href='#page-'+Math.max(1,n-1);next.href='#page-'+Math.min(178,Math.max(1,n+1));
  prev.setAttribute('aria-disabled',String(n<2));next.setAttribute('aria-disabled',String(n>=178));
  links.forEach(el=>{if(el===mark)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current')});
  if(n===0)overviewNav?.setAttribute('aria-current','location');else overviewNav?.removeAttribute('aria-current');
  const g=mark?.closest('.toc-section');if(g&&g!==lastGroup){g.open=true;lastGroup=g;}
  if(!phone.matches&&mark?.offsetParent&&!rail.contains(document.activeElement)){const rr=rail.getBoundingClientRect(),mr=mark.getBoundingClientRect();if(mr.bottom>rr.bottom||mr.top<rr.top)rail.scrollTop+=mr.top-rr.top-80;}
 }
 function queue(){if(!frame)frame=requestAnimationFrame(update)}
 function track(){queue()}
 addEventListener('scroll',track,{passive:true});addEventListener('resize',queue);addEventListener('hashchange',queue);
 function jump(n){
  if(!Number.isInteger(n)||n<1||n>pages.length)return;
  clearTimeout(trackTimer);panel(false);
  const p=pages[n-1],h=p.querySelector('h2');
  if(location.hash!=='#'+p.id)history.pushState(history.state,'','#'+p.id);
  p.scrollIntoView({block:'start',behavior:'instant'});h.tabIndex=-1;h.focus({preventScroll:true});queue();
 }
 $('markup-jump').addEventListener('submit',e=>{e.preventDefault();jump(Number(field.value))});
 for(const a of [prev,next]){
  a.addEventListener('click',e=>{e.preventDefault();if(a.getAttribute('aria-disabled')!=='true')jump(Number(a.hash.slice(6)))});
 }
 rail.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  const m=a.hash.match(/^#page-(\d+)$/);if(m){e.preventDefault();jump(+m[1])}else panel(false);
 });
 const input=$('wiki-query'),results=$('wiki-results'),list=$('wiki-result-list'),normal=$('page-nav');
 function find(){
  const q=normalize(input.value);list.replaceChildren();$('mobile-outline').hidden=!!q;
  const u=new URL(location.href);if(q)u.searchParams.set('q',input.value.trim().slice(0,120));else u.searchParams.delete('q');
  if(u.href!==location.href)try{history.replaceState(history.state,'',u)}catch{}
  results.hidden=!q;normal.hidden=!!q;if(!q)return;
  const page=q.match(/^(?:page\s+)?(\d{1,3})$/),words=q.split(' ');
  const hits=page?index.filter(v=>v.n===+page[1]):index.filter(v=>words.every(w=>v.text.includes(w))).sort((a,b)=>Number(normalize(b.id)===q)-Number(normalize(a.id)===q)||a.n-b.n);
  $('wiki-result-count').textContent=hits.length+' matching source page'+(hits.length===1?'':'s');
  for(const hit of hits){
   const li=document.createElement('li'),a=document.createElement('a'),s=document.createElement('span');
   a.href='#page-'+hit.n;a.textContent='p. '+hit.n+' · '+hit.title;
   const i=hit.text.indexOf(words[0]);if(!page&&i>=0)s.textContent=(i>32?'…':'')+hit.raw.slice(Math.max(0,i-32),i+65)+(i+65<hit.text.length?'…':'');
   li.append(a,s);list.append(li);
  }
 }
 $('wiki-find').addEventListener('submit',e=>{e.preventDefault();const m=list.querySelector('a');if(m)jump(+m.hash.slice(6))});
 input.value=new URLSearchParams(location.search).get('q')||'';find();input.addEventListener('input',find);input.addEventListener('search',find);size();

 const dock=$('wiki-source'),img=$('wiki-source-img'),pan=dock.querySelector('.source-dock-scroll'),dockTitle=$('wiki-source-title');
 const compact=matchMedia('(max-width:940px)');
 let origin=null,scale=1,openedAt=null;
 function zoom(z){scale=Math.max(1,Math.min(4,z));img.style.width=(scale*100)+'%';$('wiki-source-out').disabled=scale===1;$('wiki-source-in').disabled=scale===4;$('wiki-source-fit').textContent=scale===1?'Fit':Math.round(scale*100)+'%'}
 function openSource(n,anchor){
   if(!dock.open){origin=anchor;openedAt={url:location.href,y:scrollY,top:anchor.getBoundingClientRect().top};
    if(compact.matches)dock.showModal();else{dock.show();document.body.classList.add('source-docked');
      scrollTo({top:scrollY+anchor.getBoundingClientRect().top-openedAt.top,behavior:'instant'});
    }
   }
   dockTitle.textContent='Original page '+n+' of 178';img.alt='Original GXED proposal, PDF page '+n;img.src='source-pages/'+String(n).padStart(3,'0')+'.webp';
   $('wiki-source-reader').href='proposal.html#page='+n;zoom(1);pan.scrollTo(0,0);$('wiki-source-close').focus({preventScroll:true});
 }
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[href]');if(!a||a.hasAttribute('data-separate-reader')||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||e.button!==0)return;
   const m=a.getAttribute('href')?.match(/^proposal\.html#page=(\d+)$/);
   if(!m)return;const n=Number(m[1]);if(n<1||n>178)return;
   e.preventDefault();e.stopPropagation();openSource(n,a);
 },true);
 $('wiki-source-close').addEventListener('click',()=>dock.close());
 $('wiki-source-in').addEventListener('click',()=>zoom(scale+.5));$('wiki-source-out').addEventListener('click',()=>zoom(scale-.5));$('wiki-source-fit').addEventListener('click',()=>zoom(1));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dock.open&&!compact.matches){e.preventDefault();dock.close()}});
 dock.addEventListener('close',()=>{
   document.body.classList.remove('source-docked');
   if(openedAt){clearTimeout(trackTimer);if(location.href!==openedAt.url)history.replaceState(history.state,'',openedAt.url);scrollTo({top:openedAt.y,behavior:'instant'});origin?.focus({preventScroll:true});}
   origin=null;openedAt=null;queue();
 });
 compact.addEventListener('change',()=>{if(dock.open)dock.close()});
})();
