'use strict';
const $=id=>document.getElementById(id),d=window.ARIFWALA_INDEX,pages=window.PROPOSAL_PAGES;
function node(tag,text){const e=document.createElement(tag);if(text)e.textContent=text;return e}
function anchor(h,t){const a=node('a',t);a.href=h;return a}
const dest=n=>'proposal.html#page='+n;
const register=n=>'drawings.html#drawing-'+n;
function norm(t){return t.toLowerCase().replace(/[\u2010-\u2015]/g,'-').replace(/\s+/g,' ').trim()}
for(const subject of d.subjects){
 const details=node('details'),u=node('ul');
 for(const l of subject.links){const li=node('li');li.append(anchor(l.href,l.title));u.append(li)}
 details.append(node('summary',subject.title),u);$('subject-list').append(details);
}
for(const p of pages.slice(158)){
 const li=node('li');li.append(anchor(dest(p.n),'p. '+p.n+' · '+p.title));$('drawing-list').append(li);
}
const cg=d.chapters.map(c=>({...c,index:norm(c.title+' '+c.text)})),pg=pages.map(p=>({...p,index:norm(p.title+' '+p.text)}));
const form=$('lookup'),term=$('term'),out=$('result-groups');
function search(){
 const query=norm(term.value);out.replaceChildren();$('lookup-results').hidden=!query;$('lookup-results').setAttribute('aria-busy','true');
 if(!query){$('lookup-results').setAttribute('aria-busy','false');return}
 const words=query.split(' '),direct=query.match(/^(?:pdf )?(?:page|p\.?)[ ]*(\d+)$/),decimal=query.match(/^\d+$/);
 const all=s=>words.every(w=>s.includes(w));
 const matches=direct?[]:d.subjects.filter(x=>all(norm(x.title)));
 const chapters=direct?[]:cg.filter(c=>all(c.index));
 const pagesFound=pg.filter(p=>direct?p.n===Number(direct[1]):decimal?p.n===Number(decimal[0])||all(p.index):all(p.index));
 const group=(label,values,make)=>{
  if(!values.length)return;
  const section=node('section'),list=node('ol');section.append(node('h2',label),list);
  for(const value of values){const li=node('li');li.append(...make(value));list.append(li)}
  out.append(section);
 }
 group('Subject index',matches,x=>[node('strong',x.title),...x.links.flatMap(l=>[node('br'),anchor(l.href,l.title)])]);
 group('Edited guide',chapters,c=>[anchor(c.href,c.title)]);
 group('Original proposal',pagesFound,p=>{
  const pos=p.index.indexOf(words[0]);
  const snippet=pos>=0?(pos>35?'…':'')+p.index.slice(Math.max(0,pos-35),pos+75)+(pos+75<p.index.length?'…':''):'';
  const links=[anchor(dest(p.n),'PDF p. '+p.n+' · '+p.title)];
  if(p.n>=159){const drawing=anchor(register(p.n),'Find in drawings');drawing.className='search-drawing-route';drawing.setAttribute('aria-label','Find PDF page '+p.n+' in drawings');links.push(drawing)}
  return [...links,node('span',snippet)];
 });
 $('result-summary').textContent=matches.length||chapters.length||pagesFound.length?[ [matches.length,'index subject'],[chapters.length,'guide chapter'],[pagesFound.length,'source page'] ].map(([n,label])=>n+' '+label+(n===1?'':'s')).join(' · '):'No matches. Try a shorter term, a PDF page number, or a drawing ID.';
 $('lookup-results').setAttribute('aria-busy','false');
}
function submitSearch(){const u=new URL(location.href);if(term.value.trim())u.searchParams.set('q',term.value.trim());else u.searchParams.delete('q');try{history.replaceState(null,'',u)}catch{}search()}
form.addEventListener('submit',e=>{e.preventDefault();submitSearch()});
term.addEventListener('search',()=>{if(!term.value)submitSearch()});
const q=new URLSearchParams(location.search).get('q');if(q){term.value=q;search()}
