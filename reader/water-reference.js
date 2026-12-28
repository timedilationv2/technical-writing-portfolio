(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const records=[...document.querySelectorAll('.work-record')], input=$('water-query'),form=$('water-find');
 const normal=s=>s.toLowerCase().replace(/³/g,'3').replace(/[‐‑–—]/g,'-').replace(/,/g,'').replace(/\s+/g,' ').trim();
 const indexed=records.map(el=>({el,text:normal(el.textContent+' '+el.dataset.tags)}));
 function search(){
  const q=normal(input.value),words=q?q.split(' '):[], visible=new Set();
  for(const r of indexed){const hit=words.every(w=>r.text.includes(w));r.el.hidden=!hit;if(hit)visible.add(r.el.id)}
  document.querySelectorAll('[data-record]').forEach(a=>a.parentElement.hidden=!visible.has(a.dataset.record));
  $('water-result-count').textContent=visible.size+' '+(visible.size===1?'reference record':'reference records');$('no-water-results').hidden=visible.size!==0;
  const u=new URL(location.href);if(q)u.searchParams.set('q',input.value.trim());else u.searchParams.delete('q');
  if(u.href!==location.href)try{history.replaceState(history.state,'',u)}catch{}
 }
 input.value=new URLSearchParams(location.search).get('q')||'';input.addEventListener('input',search);form.addEventListener('submit',e=>{e.preventDefault();search()});search();
 const dialog=$('water-source'),img=$('water-source-image');let origin=null,y=0;
 document.addEventListener('click',e=>{
  const a=e.target.closest('[data-source]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  const page=Number(a.dataset.source);if(!Number.isInteger(page)||page<1||page>178)return;
  e.preventDefault();e.stopPropagation();origin=a;y=scrollY;
  $('water-source-title').textContent='Original PDF page '+page;
  img.src='source-pages/'+String(page).padStart(3,'0')+'.webp';img.alt='GXED proposal PDF page '+page;
  $('water-source-full').href='proposal.html#page='+page;dialog.showModal();dialog.querySelector('.water-source-pan').scrollTop=0;
 },true);
 $('water-source-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{scrollTo({top:y,behavior:'instant'});origin?.focus({preventScroll:true})});
})();
