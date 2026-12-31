(() => {
'use strict';
// I's existing app.js owns the calculations, selected band, validation,
// navigation, submission, LINE destination and advertising events.
const el=document.querySelector('.sheet');
const $=s=>el.querySelector(s), all=s=>Array.from(el.querySelectorAll(s));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const examples=[['臺北市','陳*華',50],['高雄市','林*豪',200],['臺中市','黃*婷',80],['新北市','張*偉',150],['桃園市','李*傑',30],['臺南市','吳*玲',120],['新竹市','劉*宇',45],['彰化縣','王*志',60],['屏東縣','楊*雅',90],['苗栗縣','蔡*明',100]];
const icons={
 wallet:'<path d="M19 8V4a1 1 0 0 0-1-1L5 6a2.5 2.5 0 0 0 0 5h15.5v9h-16a2 2 0 0 1-2-2V8.5M21 13h-5a1.5 1.5 0 0 0 0 3h5z"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5M17 3v5M3 11h18M7 15h.1m4.9 0h.1m4.9 0h.1M7 18h.1m4.9 0h.1"/>',
 layers:'<path d="M2 8l10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 right:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',arrow:'<path d="M2 12h19m-7-7 7 7-7 7"/>'
};
function motion(el,frames,duration=370,delay=0) {
 if(!reduced.matches && el.animate) return el.animate(frames,{duration,delay,easing:'cubic-bezier(.2,.8,.18,1)'});
}

 el.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML='<svg viewBox="0 0 24 24">'+icons[i.dataset.icon]+'</svg>');
const range=$('#amount'), art=$('.art'), img=$('.art img');
let paint=()=>{}, prevUpdate=0;
function ripple(cause){
  const level=(range.valueAsNumber-Number(range.min))/(range.max-range.min);
  el.style.setProperty('--ratio',level);
  paint(level,Number($('[data-term][aria-pressed=true]').dataset.term),cause);
}
function refresh(cause){
  // app.js supplies the full monetary strings; the display has separate currency marks.
  const amount=$('#amount-value'), pay=$('#payment');
  range.setAttribute('aria-valuetext',amount.textContent);
  $('#principal').textContent=amount.textContent;
  $('#monthly').textContent=pay.textContent;
  $('#annual').textContent=$('#rate').textContent;
  $('#months').textContent=$('[data-term][aria-pressed=true]').dataset.term+' 期';
  for (const node of [amount,pay]) node.textContent=node.textContent.replace(/^NT\$\s*/,'');
  $('.monthly').classList.toggle('long',pay.textContent.replace(/,/g,'').length>4);
  ripple(cause);
  if(cause!=='init' && performance.now()-prevUpdate>80){
    motion(pay,[{transform:'translateY(-.16em)',opacity:.55},{transform:'none',opacity:1}],300);
    prevUpdate=performance.now();
  }
}
refresh('init');
range.addEventListener('input',()=>refresh('amount'));
range.addEventListener('change',()=>motion($('.thumb'),[{scale:'1.28'},{scale:'.96'},{scale:'1'}],350));
for(const b of all('[data-delta]')) b.onclick=()=>{
  range.value=range.valueAsNumber+Number(b.dataset.delta)*Number(range.step);
  range.dispatchEvent(new Event('input',{bubbles:true}));
  range.dispatchEvent(new Event('change',{bubbles:true}));
};
for(const key of all('[data-term]')) key.addEventListener('click',()=>{
  refresh('term');
  motion(key,[{transform:'translateY(2px) scale(.92)'},{transform:'scale(1.045)',offset:.58},{transform:'none'}],420);
  motion($('.result'),[{filter:'brightness(1.16)'},{filter:'none'}],590);
});
$('.hero').onclick=()=>ripple('tap');
function mount(){
  if(window.mountFalls && img.naturalWidth){
    paint=window.mountFalls(art,img);
    ripple('init');
  }
}
if(img.complete)mount();else img.addEventListener('load',mount,{once:true});
const costs=$('#costs');
$('#detail').onclick=()=>costs.showModal();
costs.addEventListener('click',e=>{if(e.target===costs)costs.close()});

let ticker=0;
let timer;
function updateTicker(){
 clearInterval(timer);
 if(document.hidden||$('#calculator').hidden||reduced.matches)return;
 timer=setInterval(()=>{
   const row=examples[++ticker%examples.length];
   $('.who').textContent=row[0]+'　'+row[1];
   $('.entry strong').textContent=row[2]+' 萬';
   motion($('.entry'),[{opacity:0,translate:'0 65%'},{opacity:1,translate:'none'}],500);
 },5050);
}

document.addEventListener('visibilitychange',updateTicker);
reduced.addEventListener('change',updateTicker);
new MutationObserver(updateTicker).observe($('#calculator'),{attributes:true,attributeFilter:['hidden']});
updateTicker();
const form=$('#lead-form'),submit=$('#next');
$('#apply').addEventListener('click',()=>{
  all('#lead-form > *').forEach((item,i)=>motion(item,[{opacity:.35,translate:'0 13px'},{opacity:1,translate:'none'}],340,24*i));
});
// Keep the form band and the value shown on return consistent without rounding
// a selected exact amount when the applicant leaves the same range selected.
const midpoints=[100000,200000,400000,750000];
all('[data-band]').forEach((button,i)=>button.addEventListener('click',()=>{
  const value=range.valueAsNumber;
  if(i!==[100000,300000,500000,3000000].findIndex(max=>value<=max)){
    range.value=midpoints[i];
    range.dispatchEvent(new Event('input',{bubbles:true}));
  }
  $('#amount-editor').open=true;
  motion(button,[{scale:'.95'},{scale:'1.015'},{scale:1}],315);
}));
const selectedWarning=()=>form.querySelector('[name="warning_account"]:checked');
$('.warning-fieldset').addEventListener('change',()=>{
  if(selectedWarning())$('[data-error-for="warning_account"]').textContent='';
});
form.addEventListener('submit',()=>{
  if(!selectedWarning() && !form.querySelector('input.invalid'))form.querySelector('[name="warning_account"]').focus();
});
new MutationObserver(()=>{
  const pending=submit.disabled && selectedWarning()?.value!=='警示戶';
  form.inert=pending;
  form.setAttribute('aria-busy',String(pending));
  $('#back').disabled=pending;
}).observe(submit,{attributes:true,attributeFilter:['disabled']});
new MutationObserver(()=>{
  if(!$('#success').hidden)motion($('.seal-check'),[{scale:'.55'},{scale:'1.09',offset:.68},{scale:'1'}],580);
}).observe($('#success'),{attributes:true,attributeFilter:['hidden']});
if(location.protocol==='file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)){
  $('#result-label').textContent='本機預覽・尚未實際送出';
  $('#form-caption').textContent='本機預覽，請使用測試資料。';
  const info=$('#copy-line-name-status');
  info.textContent='本機預覽不會複製資料或開啟 LINE。';
  for (const button of all('#line-add-button,#copy-line-name-button')){
    button.addEventListener('click',e=>{
      e.preventDefault();e.stopImmediatePropagation();
      motion(info,[{opacity:.3},{opacity:1}],300);
    },true);
  }
  $('#restart').hidden=false;
  $('#restart').onclick=()=>{
    form.reset();
    $('#line-name-to-send').textContent='';
    $('#success').hidden=true;
    $('#calculator').hidden=false;
    window.scrollTo(0,0);
    range.dispatchEvent(new Event('input'));
  };
}
})();
