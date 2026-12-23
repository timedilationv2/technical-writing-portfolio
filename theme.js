(function(){
 var root=document.documentElement;
 function get(){try{return localStorage.getItem('ak-portfolio-theme')==='light'?'light':'dark'}catch(e){return'dark'}}
 function apply(theme){root.dataset.theme=theme;root.style.colorScheme=theme;document.querySelectorAll('[data-theme-toggle]').forEach(b=>{b.textContent=theme==='dark'?'Light mode':'Dark mode';b.setAttribute('aria-pressed',String(theme==='dark'));b.setAttribute('aria-label',theme==='dark'?'Switch to light mode':'Switch to dark mode')})}
 root.dataset.theme=get();root.style.colorScheme=root.dataset.theme;
 function init(){apply(get());document.querySelectorAll('[data-theme-toggle]').forEach(b=>b.addEventListener('click',()=>{const theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('ak-portfolio-theme',theme)}catch(e){}apply(theme)}))}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
