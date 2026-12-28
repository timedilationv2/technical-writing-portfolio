'use strict';
const pages=window.PROPOSAL_PAGES, count=pages.length,$=id=>document.getElementById(id);
const image=$('scan'),plate=$('plate'),pan=plate.parentElement;
const route=(number)=>'#page='+number, doc='Arifwala-Original-Proposal.pdf';
const traces={
 cooling:{title:'Cooling towers: five or six?', summary:'Compare the hydraulic description, the civil description, and the drawing. The proposal does not establish an approved tower count.', guide:'cooling-review.html', steps:[
  ['Hydraulic count',15,'Section 4.2 starts the sentence with five sets at the foot of this page. The equipment name and rating continue on PDF page 16.'],
  ['Per-tower rating',16,'The continuation identifies the equipment as mechanical draft cooling towers and gives a per-tower flow of 4,300 m³/h. Read with the five-set count on PDF page 15.'],
  ['Civil description',18,'Section 4.6.1.2 lists six mechanical draft cooling towers. This is the conflicting civil count.'],
  ['Equipment schedule',91,'Annex I lists five sets. The schedule is preliminary; the original annex caveat is on PDF page 44.'],
  ['Water supply drawing',169,'Drawing DFZ156A-S-01 is another source to inspect. The edited review records five tower symbols. Symbols do not resolve the approved arrangement or whether cells and towers are counted alike.']
 ]},
 coal:{title:'Coal handling: from unloading to bunker',summary:'A simplified route through the proposed handling system. Use the drawing to check which branches and equipment the route leaves out.',guide:'index.html#p24',steps:[
  ['Unload and store',23,'Section 6.2 describes delivery by truck to an unloading shed and storage in the coal yard.'],
  ['Screen and convey',24,'The proposal describes screen-crushing, magnetic separation and a double conveyor line toward the bunker.'],
  ['Discharge to bunker',24,'The plough-type discharger transfers coal from the conveyor into the boiler bunker.'],
  ['Read the flow diagram',164,'Open the original coal-handling flow drawing, DFZ156A-M-01. Zoom in to read its labels and follow the branch lines.']
 ]},
 water:{title:'Water treatment: follow the listed process',summary:'The sequence below follows the printed process list, not an operating procedure. The introductory paragraph also names UF, while the list does not place it.',guide:'index.html#p21',steps:[
  ['Filter',21,'The process list begins with clean water entering a multimedia filter.'],
  ['First RO and decarbonation',21,'The printed sequence puts the decarbonator between the first and second reverse-osmosis stages.'],
  ['Second RO and EDI',21,'The second reverse-osmosis stage is followed by electrodeionization (EDI).'],
  ['Store and transfer',21,'Demineralized water goes to a tank and is pumped to the power house.'],
  ['Check the source drawing',168,'Compare the text with the original water treatment system diagram, DFZ156A-H-01. Confirm the UF location before using the sequence as a design basis.']
 ]}
};
let current=1,zoom=1,sequence=0,loaded=false,lastHash='';
function el(tag,text){const x=document.createElement(tag);if(text)x.textContent=text;return x}
function link(h,t){const a=el('a',t);a.href=h;return a}
function clamp(n,min,max){return Math.max(min,Math.min(max,n))}
function setZoom(value){zoom=clamp(value,1,5);pan.classList.toggle('is-zoomed',zoom>1);plate.style.width=(100*zoom)+'%';$('out').disabled=zoom===1;$('in').disabled=zoom===5;$('fit').textContent=zoom===1?'Fit':Math.round(zoom*100)+'%'}
function section(n){return n<44?0:n<119?1:n<159?2:3}
const sections=['Technical proposal','Equipment schedules','Manufacturer material','Engineering drawings'];
function show(n,annotate){
 const p=pages[n-1];
 if(!loaded||n!==current){
  current=n;loaded=true;setZoom(1);pan.scrollTo(0,0);
  image.src='source-pages/'+String(n).padStart(3,'0')+'.webp';
  image.width=p.w;image.height=p.h;
  image.alt='Original GXED technical proposal, PDF page '+n+': '+p.title;
 }
 $('marks').replaceChildren();
 if(annotate)for(const [word,x,y,w,h] of p.spots){const m=el('span');m.className='mark';Object.assign(m.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});$('marks').append(m)}
 $('jump-mark').hidden=!(annotate&&p.spots.length);
 $('view-label').textContent=annotate&&p.spots.length?'Original page · highlighted terms':'Original page image';
 $('section-label').textContent=sections[section(n)]+' / PDF '+String(n).padStart(3,'0');
 $('page-title').textContent=p.title;
 $('num').value=n;$('pdf-page').href='pdf.html?edition=original&page='+n;$('continuous-page').href='proposal-markup.html#page-'+n;
 $('folio').textContent='GXED technical proposal · PDF page '+String(n).padStart(3,'0')+' / '+count;
 $('prev').href=route(clamp(n-1,1,count));$('next').href=route(clamp(n+1,1,count));
 $('prev').setAttribute('aria-disabled',String(n===1));$('next').setAttribute('aria-disabled',String(n===count));
 $('transcript').textContent=p.text.length>80?p.text:'This page has little or no usable text layer. The original page image and PDF are the sources to read.';
 const note=n===159?'The supplied page identifies the plan layout, but its drawing frame has no legible plan detail. The original page is preserved without reconstruction.':n>=159?'This is an original drawing, not a redrawn schematic. Open the PDF page for its original resolution.':n>=120&&n<=132?'This manufacturer page is preserved as an image. Small labels may not appear in search.':'';
 $('page-note').hidden=!note;$('page-note').textContent=note;
 [...$('groups').querySelectorAll('a')].forEach((a,i)=>{if(i===section(n))a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
 try{localStorage.setItem('arifwala-full-page',String(n))}catch{}
}
function change(focus=true){
 if(lastHash===location.hash&&loaded)return;
 lastHash=location.hash;
 const params=new URLSearchParams(location.hash.substring(1)),key=params.get('trace');
 const valid=Object.hasOwn(traces,key);
 $('walkthrough').hidden=!valid;
 if(valid){
  const t=traces[key], idx=clamp(Math.trunc(Number(params.get('step')))||1,1,t.steps.length)-1;
  const [label,pg,description]=t.steps[idx];
  $('trace-title').textContent=t.title;$('trace-summary').textContent=t.summary;
  $('close-trace').href=route(pg);
  $('trace-steps').replaceChildren();
  t.steps.forEach(([name],i)=>{
   const b=el('button');b.type='button';b.setAttribute('aria-pressed',String(i===idx));const number=el('span',String(i+1).padStart(2,'0'));number.className='step-no';const pict=document.createElementNS('http://www.w3.org/2000/svg','svg');pict.setAttribute('viewBox','0 0 40 24');pict.setAttribute('aria-hidden','true');const line=document.createElementNS(pict.namespaceURI,'path');
   const shapes={
    cooling:['M4 20h32M7 17l7-12h13l7 12m-18-9h10','M4 20h32M7 17l7-12h13l7 12m-18-9h10','M4 20h32M10 20V6h20v14M14 12h12','M10 3h20v18H10zm4 6h12m-12 4h12m-12 4h12','M4 17l10-10 11 8 10-12M4 21h32'],
    coal:['M4 16h16l6-6h8v7H4zm3 1a2 2 0 1 0 4 0m16 0a2 2 0 1 0 4 0','M4 17l28-9 2 5-28 9zm8 1v5m13-9v9','M8 3h24l-6 9v5H14v-5zm12 15v5','M4 17l10-10 11 8 10-12M4 21h32'],
    water:['M3 12h5m24 0h5M8 4h24v16H8zm6 2v12m6-12v12m6-12v12','M3 12h5m24 0h5M8 4h24v16H8zm6 7c2-6 4 6 6 0s4 6 6 0','M3 12h5m24 0h5M8 4h24v16H8zm6 4v8m12-8v8m-8-4h4','M10 6c0-4 20-4 20 0v12c0 4-20 4-20 0zm0 0c0 4 20 4 20 0','M4 17l10-10 11 8 10-12M4 21h32']
   };line.setAttribute('d',shapes[key][i]);pict.append(line);b.append(number,pict,el('span',name));b.onclick=()=>navigate('#trace='+key+'&step='+(i+1));$('trace-steps').append(b);
  });
  $('trace-detail').replaceChildren(el('strong',label+' · PDF page '+pg),el('p',description),link(t.guide,key==='cooling'?'Back to the cooling tower writing sample':'Open the edited field-guide chapter →'));
  show(pg,key==='cooling'); if(focus){const stepChange=sequence===key; const nodes=$('trace-steps').children; (stepChange?nodes[idx]:$('trace-title')).focus({preventScroll:true});if(!stepChange)$('walkthrough').scrollIntoView({block:'start'});}
  sequence=key;
 }else{
  sequence=0;const raw=params.get('page');const n=clamp(/^[0-9]+$/.test(raw??'')?Number(raw):1,1,count);
  show(n,false);if(focus){$('page-title').focus({preventScroll:true});$('page-title').scrollIntoView({block:'start'});}
 }
}
function navigate(hash){if(location.hash===hash){$('page-title').focus({preventScroll:true});return}location.hash=hash;change()}
addEventListener('hashchange',()=>change());
$('jump').addEventListener('submit',e=>{e.preventDefault();navigate(route(clamp(Math.trunc(Number($('num').value)),1,count)))});
$('jump-mark').onclick=()=>{const mark=$('marks').firstElementChild;if(mark)mark.scrollIntoView({block:'center',inline:'center'})};
$('in').onclick=()=>setZoom(zoom+.5);$('out').onclick=()=>setZoom(zoom-.5);$('fit').onclick=()=>{setZoom(1);pan.scrollTo(0,0)};
$('prev').addEventListener('click',e=>{if(current===1)e.preventDefault()});$('next').addEventListener('click',e=>{if(current===count)e.preventDefault()});
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest('button,a,summary,input,textarea,.pan')||getSelection()?.toString()||!$('walkthrough').hidden)return;
 const off={ArrowLeft:-1,ArrowRight:1}[e.key];if(off){const n=current+off;if(n>=1&&n<=count){e.preventDefault();navigate(route(n))}}
});
for(const p of pages.slice(158)){const l=el('li');l.append(link(route(p.n),'p. '+p.n+' · '+p.title));$('drawing-links').append(l)}
function norm(s){return s.toLocaleLowerCase().replace(/[\u2010-\u2015]/g,'-').replace(/\s+/g,' ').trim()}
const idx=pages.map(p=>norm(p.title+' '+p.text));
$('search').addEventListener('submit',e=>{
 e.preventDefault();const q=norm($('query').value);$('matches').replaceChildren();$('result-panel').hidden=!q;if(!q)return;
 const numeric=q.match(/^(?:page\s+)?([0-9]+)$/),terms=q.split(' '),hits=pages.filter((p,i)=>numeric?Number(numeric[1])===p.n||idx[i].includes(q):terms.every(x=>idx[i].includes(x)));
 $('result-count').textContent=hits.length?hits.length+' matching page'+(hits.length===1?'':'s'):'No matching pages. Try a shorter term or drawing ID.';
 for(const p of hits){
  const li=el('li'),source=idx[p.n-1],i=source.indexOf(terms[0]);li.append(link(route(p.n),'Page '+p.n+' · '+p.title));
  if(i>=0)li.append(el('span',(i>32?'…':'')+source.slice(Math.max(0,i-32),i+82)+(i+82<source.length?'…':'')));
  $('matches').append(li);
 }
});
$('query').addEventListener('search',()=>{if(!$('query').value)$('result-panel').hidden=true});
try{const n=Number(localStorage.getItem('arifwala-full-page'));if(n>1&&n<=count){$('resume-page').href=route(n);$('resume-page').textContent='Continue from PDF page '+n;$('resume-page').hidden=false}}catch{}
change(false);
