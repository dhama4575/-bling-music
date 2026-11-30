/* ODIMBU : touche Retour sur chaque page (et geste de balayage depuis le bord gauche) */
(()=>{
const ROOT=['home','explore','beats','cult','lib','me'];
let hist=[],reset=false;
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#nav [data-tab]'))reset=true},true);
function back(){if(hist.length<2)return;hist.pop();const p=hist[hist.length-1];tab=p.tab;cat=p.cat;render()}
function decorate(){
 const v=document.getElementById('view');if(!v)return;
 const f=v.firstElementChild;if(f&&f.tagName==='BUTTON'&&f.classList.contains('ic')&&/Retour|Mes sorties|Toutes les|Annuaire/.test(f.textContent))f.remove();
 const old=document.getElementById('backbar');if(old)old.remove();
 if((ROOT.includes(tab)&&!cat)||hist.length<2)return;
 const t=((v.querySelector('h1,h2')||{}).textContent||'').trim();
 v.insertAdjacentHTML('afterbegin','<div id="backbar"><button data-back2 aria-label="Retour">'+ic('back')+'<span>Retour</span></button><b></b></div>');
 v.querySelector('#backbar b').textContent=t}
const o=window.render;
window.render=async function(){
 const cur={tab,cat:cat||null},top=hist[hist.length-1];
 if(reset){hist=[cur];reset=false}
 else if(!top||top.tab!==cur.tab||top.cat!==cur.cat){hist.push(cur);if(hist.length>40)hist.shift()}
 const x=await o.apply(this,arguments);decorate();return x};
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-back2]'))back()});
let sx=0,sy=0;
document.addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY},{passive:true});
document.addEventListener('touchend',e=>{const t=e.changedTouches[0];if(sx<28&&t.clientX-sx>90&&Math.abs(t.clientY-sy)<60)back()},{passive:true});
})();
