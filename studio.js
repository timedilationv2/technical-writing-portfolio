const $=id=>document.getElementById(id)
const base='https://timedilationv2.github.io/technical-writing-portfolio/'
const reader='reader/index.html#'
const url=i=>new URL(i.links[0].url,base).href
function link(label,href){
 const a=document.createElement('a')
 const isPDF=new URL(href,location.href).pathname.toLowerCase().endsWith('.pdf');a.textContent=label+(isPDF?' →':' ↗');a.href=isPDF?'viewer.html?src='+encodeURIComponent(new URL(href,location.href).href)+'&from=archive':href;const match=href.match(/documents\/(0[2-9])\.pdf$/);if(match)a.href='viewer.html?file='+match[1]+'&from=archive';a.target=isPDF||href.startsWith(reader)?'_self':'_blank';a.rel='noopener noreferrer'
 return a
}
function card(i){
 const el=document.createElement('article')
 el.innerHTML='<small></small><h3></h3><p></p><div></div>'
 const [meta,title,desc,actions]=el.children
 meta.textContent=i.tags.slice(0,2).join(' / ')+(i.pageCount?' · '+i.pageCount+' pp.':'')
 const plant=i.id==='arifwala-plant-systems'
 title.append(link(i.id==='dispatch-api'?'Dispatch API · Troubleshooting':i.title,plant?reader+'home':url(i)))
 desc.textContent=plant?'I organized the 178-page Arifwala proposal into a searchable engineering reference. The specification review flags conflicting cooling-tower quantities and preserves both source values.':i.desc
 if(plant)for(const [name,path] of [['Open reader','home'],['2-page summary','summary/page-1'],['20 drawings','drawings/register'],['99-page field guide','report/full/page-1']])actions.append(link(name,reader+path))
 else for(const l of i.links)actions.append(link(l.label,new URL(l.url,base)))
 return el
}
function theme(dark){
 document.body.classList.toggle('dark',dark);$('theme').textContent=dark?'Light mode':'Dark mode'
 try{localStorage.studioTheme=dark?'dark':'light'}catch{}
}
try{theme(localStorage.studioTheme==='dark')}catch{}
$('theme').onclick=()=>theme(!document.body.classList.contains('dark'))
let page=1
function show(){
 $('sheet').src='reader/report-pages/summary/00'+page+'.webp'
 $('preview').href=reader+'summary/page-'+page
 $('counter').textContent='Page '+page+' / 2'
}
$('next').onclick=$('prev').onclick=()=>{page=3-page;show()};show()
catalog.filter(i=>i.featured!=null).sort((a,b)=>a.featured-b.featured).forEach(i=>$(i.featured?'picks':'feature').append(card(i)))
const fields=i=>[i.title,i.originalTitle,i.type,i.desc,...i.tags].join(' ').toLowerCase()
for(const t of [...new Set(catalog.flatMap(i=>i.tags))].sort())$('tag').add(new Option(t,t))
function library(){
 const rows=catalog.filter(i=>(!$('group').value||i.collection===$('group').value)&&(!$('tag').value||i.tags.includes($('tag').value))&&$('query').value.trim().toLowerCase().split(/\s+/).every(w=>fields(i).includes(w)))
 if($('sort').selectedIndex)rows.sort((a,b)=>a.title.localeCompare(b.title))
 else rows.sort((a,b)=>(a.featured??99)-(b.featured??99))
 $('count').textContent=rows.length+' of '+catalog.length+' samples'
 $('results').replaceChildren(...rows.map(card))
}
for(const name of ['group','tag','query','sort'])$(name).oninput=library
$('view').onclick=()=>{$('view').textContent=$('results').classList.toggle('list')?'Card view':'File index'}
$('reset').onclick=()=>{for(const id of ['query','tag','group'])$(id).value='';$('sort').selectedIndex=0;library()}
library()
const questions=['Which samples show technical editing?','Show me engineering documentation.','How does Dispatch API handle retries?','Which publishing tools are demonstrated?']
for(const q of questions){
 const b=document.createElement('button');b.textContent=q;b.onclick=()=>{$('question').value=q;search()};$('ideas').append(b)
}
const request=()=> 'Use Arsalan Khan | Portfolio MCP if connected. Cite the samples, distinguish independent demos from professional work and identify gaps. '+$('question').value.trim()
function search(){
 const words=($('question').value.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>w.length>2&&!('which samples show does how are the and demonstrated tools handle'.split(' ').includes(w)))
 const ranked=catalog.map(i=>({i,n:words.reduce((s,w)=>s+Number(fields(i).includes(w)),0)})).filter(r=>r.n).sort((a,b)=>b.n-a.n).slice(0,4).map(r=>r.i)
 $('matches').replaceChildren(...ranked.map(card))
 $('status').textContent=ranked.length?'Top keyword matches':'Try a project name, tool or subject.'
 $('ask').hidden=!ranked.length
 $('ask').href='https://chatgpt.com/?q='+encodeURIComponent(request()+'\n'+ranked.map(i=>i.originalTitle+' — '+i.desc+' '+url(i)).join('\n'))
}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(request());$('copy').textContent='Copied'}catch{prompt('Copy this question',request())}}
$('question').oninput=search;$('question').value=questions[0];search()
function route(){
 const dest=location.hash.slice(1)||'home'
 if(dest!=='ai'){
  location.replace(dest==='library'?'directory/index.html':'index.html#'+(dest==='selected'?'samples':dest))
  return
 }
 const main='ai'
 for(const m of document.querySelectorAll('main'))m.hidden=m.id!==main
 for(const a of document.querySelectorAll('nav a'))a.classList.toggle('active',a.hash==='#'+dest)
 if(['selected','about'].includes(dest))$(dest).scrollIntoView()
 else window.scrollTo(0,0)
}
window.onhashchange=route;route()
