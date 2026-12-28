'use strict';
const args=new URLSearchParams(location.search);
const variants=new Map([
 ['field',{file:'Arifwala-Expanded-Technical-Field-Guide.pdf',name:'Expanded Field Guide',pages:99,sub:'Authored technical reference'}],
 ['summary',{file:'Arifwala-Technical-Proposal-Summary.pdf',name:'Technical Proposal Summary',pages:2,sub:'Summary of the May 2018 proposal'}],
 ['short',{file:'Arifwala-Plant-Systems-Print.pdf',name:'Short Portfolio Guide',pages:29,sub:'Abridged print edition'}],
 ['original',{file:'Arifwala-Original-Proposal.pdf',name:'Original GXED Proposal',pages:178,sub:'Unedited engineering source'}]
]);
const edition=variants.get(args.get('edition'))||variants.get('field');
const requested=args.get('page')||'';
const page=/^[0-9]{1,3}$/.test(requested)?Math.min(edition.pages,Math.max(1,Number(requested))):1;
const url=edition.file+'#page='+page;
const el=id=>document.getElementById(id);
el('pdf-title').textContent=edition.name;
el('pdf-description').textContent=edition.pages+' pages · '+edition.sub+(page>1?' · Opens to PDF page '+page:'');
el('pdf-direct').href=url;
el('pdf-download').href=edition.file;
el('pdf-view').title=edition.name+' PDF';
if(navigator.pdfViewerEnabled===false){
 el('pdf-fallback-link').href=url;
 el('pdf-fallback').hidden=false;
}else{
 el('pdf-surface').hidden=false;
 el('pdf-note').hidden=false;
 el('pdf-view').src=url;
}
document.title=edition.name+' PDF · Arifwala Field Guide';
