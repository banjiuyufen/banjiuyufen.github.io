'use strict';
const $ = id => document.getElementById(id);
const menu = $('menu'), nav = $('nav'), lang = $('lang');
const small = matchMedia('(max-width:890px)');
function toggle(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick = () => toggle(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
document.addEventListener('focusin',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')){toggle(false);menu.focus()}
});
small.addEventListener('change',()=>toggle(false));
function current(){
  for(const el of nav.querySelectorAll('a')){
    const page=el.pathname===location.pathname;
    if(page && el.hash===(location.hash||'#overview'))el.setAttribute('aria-current','location');
    else el.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange',current);
current();
let zh=false;
const layers=[...document.querySelectorAll('.layer')];
function focusLayer(key){
  for(const choice of layers){
    const active=choice.dataset.layer===key;
    choice.setAttribute('aria-pressed',String(active));
    $(choice.getAttribute('aria-controls')).hidden=!active;
  }
}
for(const choice of layers){
  choice.onclick=()=>focusLayer(choice.dataset.layer);
}
focusLayer('adjuvant');
const groups=[...document.querySelectorAll('#list .group')];
const rows=[...document.querySelectorAll('#list li')];
function filter(){
  if(!$('filters'))return;
  let n=0;
  for(const el of rows){
    const {topics,lead,status}=el.dataset;
    const ok=($('topic').value==='all'||topics.split(' ').includes($('topic').value))
            && ($('author').value==='all'||lead==='1')
            && ($('status').value==='all'||$('status').value===status);
    el.hidden=!ok;
    if(ok)n++;
  }
  for(const group of groups){
    const visible=group.querySelectorAll('li:not([hidden])').length;
    group.hidden=!visible;
    group.querySelector('.tally').textContent=visible;
  }
  $('count').textContent=zh?'显示 '+n+' / '+rows.length+' 篇':n+' of '+rows.length+' papers';
  $('empty').hidden=n!==0;
}
if($('filters')){
  $('filters').onchange=filter;
  $('filters').onreset=()=>queueMicrotask(filter);
  $('filters').onsubmit=e=>e.preventDefault();
  for(const link of document.querySelectorAll('.group-jump')){
    link.addEventListener('click',()=>{
      $('filters').reset();
      filter();
    });
  }
  function revealGroup(){
    const target=groups.find(group=>'#'+group.id===location.hash);
    if(target?.hidden){
      $('filters').reset();
      filter();
      target.scrollIntoView();
    }
  }
  window.addEventListener('hashchange',revealGroup);
  window.addEventListener('pageshow',()=>{filter();revealGroup()});
}
const enTitle=document.title;
function language(value){
  zh=value==='zh';
  document.documentElement.lang=zh?'zh-CN':'en';
  lang.textContent=zh?'EN':'中文';
  lang.lang=zh?'en':'zh-CN';
  lang.setAttribute('aria-label',zh?'Switch to English':'切换至中文');
  document.title=zh?($('adjuvant-title')?'疫苗佐剂设计研究 | 陈懿':'陈懿 · Yi Chen | 人工智能与疫苗佐剂设计'):enTitle;
  document.querySelectorAll('option').forEach(o=>o.textContent=zh?o.dataset.zh:o.dataset.en);
  document.querySelectorAll('.figure').forEach(f=>f.setAttribute('aria-label',(zh?'查看原图 · ':'View figure · ')+f.closest('article').querySelector('h3').innerText));
  filter();
}
let value='en';
try{value=localStorage.getItem('yi-locale')||'en'}catch{}
language(value);
lang.onclick=()=>{
  const anchor=[...document.querySelectorAll('main>section,.reading>section,#list li:not([hidden]),article')].filter(e=>e.getBoundingClientRect().top<=96&&e.getBoundingClientRect().bottom>96).pop();
  const y=anchor?.getBoundingClientRect().top;
  language(zh?'en':'zh');
  try{localStorage.setItem('yi-locale',zh?'zh':'en')}catch{}
  if(anchor)scrollBy(0,anchor.getBoundingClientRect().top-y);
};
const dialog=document.querySelector('dialog[aria-labelledby=fig-title]'), canvas=dialog.querySelector('.canvas'), image=canvas.querySelector('img');
document.querySelectorAll('[data-figure]').forEach(link=>{
  link.addEventListener('click',e=>{
    if(!dialog.showModal||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    image.src=link.href;
    image.alt=$('fig-title').textContent=link.closest('article').querySelector('h3').innerText;
    canvas.classList.remove('large');
    $('zoom').setAttribute('aria-pressed','false');
    dialog.showModal();
    canvas.scrollTo(0,0);
  });
});
$('zoom').onclick=()=>$('zoom').setAttribute('aria-pressed',String(canvas.classList.toggle('large')));
$('close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
