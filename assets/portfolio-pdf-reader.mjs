import * as pdfjs from './pdfjs/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc = new URL('./pdfjs/pdf.worker.min.mjs', import.meta.url).href;
const fontUrl = new URL('./pdfjs/standard_fonts/', import.meta.url).href;

export function openPDF(container, file, title) {
  let dead=false, doc, observation, resize, timer, zoom=1, records=[], current=1;
  const bar=document.createElement('div'); bar.className='pdf-controls';
  const status=document.createElement('span'); status.className='pdf-status';status.setAttribute('role','status');status.textContent='Loading PDF…';
  const picker=document.createElement('select');picker.setAttribute('aria-label','Jump to PDF page');picker.disabled=true;
  const zoomButton=document.createElement('button');zoomButton.type='button';zoomButton.textContent='Zoom in';zoomButton.disabled=true;zoomButton.setAttribute('aria-pressed','false');
  const full=document.createElement('a');full.textContent='Full PDF ↗';full.href=file;full.target='_blank';full.rel='noopener noreferrer';full.className='pdf-full-fallback';
  bar.append(status,picker,zoomButton,full);
  const scroll=document.createElement('div');scroll.className='pdf-page-scroll';scroll.tabIndex=0;scroll.setAttribute('aria-label',title+' pages');
  const stack=document.createElement('div');stack.className='pdf-page-stack';scroll.append(stack);
  container.append(bar,scroll);
  const task=pdfjs.getDocument({url:new URL(file,location.href).href,standardFontDataUrl:fontUrl,useSystemFonts:true,useWasm:false,isEvalSupported:false,enableXfa:false});
  const showError=(error)=>{if(dead)return;status.textContent='PDF preview unavailable';const p=document.createElement('p');p.className='pdf-reader-error';p.textContent='Use Full PDF to read the document in your device’s PDF viewer.';stack.replaceChildren(p);console.warn('PDF preview:',error)};
  function size(record) {
    const fit=Math.max(200,Math.min(880,scroll.clientWidth-20));
    const w=Math.round(fit*zoom);
    record.sheet.style.width=w+'px';
    record.sheet.style.height=Math.round(w*record.height/record.width)+'px';
    return w;
  }
  function empty(record) {
    if(record.task){record.task.cancel();record.task=null;}
    if(record.canvas){record.canvas.width=0;record.canvas.height=0;record.canvas.remove();record.canvas=null;}
    record.sheet.classList.remove('rendered');delete record.sheet.dataset.rendered;
  }
  async function render(record) {
    if(dead||!record.sheet.isConnected||record.task||record.canvas)return;
    const w=size(record),ratio=Math.min(window.devicePixelRatio||1,1.5,Math.sqrt(2500000/(w*w*record.height/record.width)));
    const v=record.page.getViewport({scale:w/record.width*ratio});
    const canvas=document.createElement('canvas');canvas.width=Math.ceil(v.width);canvas.height=Math.ceil(v.height);
    canvas.style.width='100%';canvas.style.height='100%';canvas.setAttribute('role','img');canvas.setAttribute('aria-label',title+', page '+record.num);
    record.canvas=canvas;record.sheet.append(canvas);
    let renderTask;
    try{
      renderTask=record.page.render({canvas,viewport:v});record.task=renderTask;
      await renderTask.promise;
      if(record.canvas===canvas){record.sheet.classList.add('rendered');record.sheet.dataset.rendered='true';}
    }catch(e){
      if(e?.name!=='RenderingCancelledException'&&!dead){console.warn('Page render failed',record.num,e);record.sheet.querySelector('.pdf-page-placeholder').textContent='Page '+record.num+' could not render. Open full PDF.'; }
      if(record.canvas===canvas){canvas.remove();record.canvas=null;}
    }finally{if(record.task===renderTask)record.task=null}
  }
  function visiblePages(){
    if(dead)return;const bounds=scroll.getBoundingClientRect();let nearest=null,area=-1;
    for(const r of records){const p=r.sheet.getBoundingClientRect();const overlap=Math.min(p.bottom,bounds.bottom)-Math.max(p.top,bounds.top);if(overlap>area&&overlap>0){nearest=r;area=overlap}
      if(p.bottom>bounds.top-bounds.height*2&&p.top<bounds.bottom+bounds.height*2)render(r);
      else if(p.bottom<bounds.top-bounds.height*4||p.top>bounds.bottom+bounds.height*4)empty(r);
    }
    if(records.length&&scroll.scrollHeight-scroll.clientHeight-scroll.scrollTop<3)nearest=records.at(-1);if(nearest&&nearest.num!==current){current=nearest.num;status.textContent='Page '+current+' of '+doc.numPages;picker.value=String(current);}
  }
  let scheduled=false;const onScroll=()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;visiblePages()})};
  scroll.addEventListener('scroll',onScroll,{passive:true});
  function jump(n){const r=records[n-1];if(!r)return;scroll.scrollTop+=r.sheet.getBoundingClientRect().top-scroll.getBoundingClientRect().top-8;current=n;picker.value=String(n);status.textContent='Page '+n+' of '+doc.numPages;visiblePages()}
  picker.addEventListener('change',()=>jump(Number(picker.value)));
  function reflow(){const keep=current;for(const r of records){empty(r);size(r)}jump(keep);}
  zoomButton.addEventListener('click',()=>{zoom=zoom===1?1.55:1;zoomButton.textContent=zoom===1?'Zoom in':'Fit width';zoomButton.setAttribute('aria-pressed',String(zoom!==1));stack.classList.toggle('zoomed',zoom!==1);reflow()});
  task.promise.then(async pdf=>{
    if(dead){pdf.destroy();return;}doc=pdf;
    for(let n=1;n<=pdf.numPages;n++){const option=new Option('Page '+n,n);picker.add(option);}
    // Size placeholders from actual page dimensions before enabling navigation.
    for(let n=1;n<=pdf.numPages;n++){if(dead)return;const page=await pdf.getPage(n);if(dead)return;
      const v=page.getViewport({scale:1}),sheet=document.createElement('section');sheet.className='pdf-page-sheet';sheet.setAttribute('aria-label','Page '+n);sheet.dataset.page=String(n);
      const placeholder=document.createElement('span');placeholder.className='pdf-page-placeholder';placeholder.textContent='Page '+n;sheet.append(placeholder);stack.append(sheet);
      const r={num:n,page,sheet,width:v.width,height:v.height,canvas:null,task:null};records.push(r);size(r);
      if(n===1)render(r);
    }
    status.textContent='Page 1 of '+pdf.numPages;picker.disabled=false;zoomButton.disabled=false;
    observation=new IntersectionObserver(entries=>{for(const item of entries)if(item.isIntersecting){const r=records[Number(item.target.dataset.page)-1];if(r)render(r)}},{root:scroll,rootMargin:'100% 0px'});
    records.forEach(r=>observation.observe(r.sheet));
    let lastWidth=scroll.clientWidth;resize=new ResizeObserver(()=>{if(dead||scroll.clientWidth===lastWidth)return;lastWidth=scroll.clientWidth;clearTimeout(timer);timer=setTimeout(reflow,120)});resize.observe(scroll);
    visiblePages();
  }).catch(showError);
  return ()=>{if(dead)return;dead=true;clearTimeout(timer);observation?.disconnect();resize?.disconnect();scroll.removeEventListener('scroll',onScroll);records.forEach(empty);task.destroy().catch(()=>{});};
}
