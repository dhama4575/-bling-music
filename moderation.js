/* ODIMBU : signalements, modération et permissions des administrateurs */
(()=>{
const E=esc,F=n=>n==null?'—':Number(n).toLocaleString('fr-FR')+' FCFA';
const rpc=async(f,a)=>{const {data,error}=await SB.rpc(f,a);if(error)throw error;return data};
const go=m=>{if(m)toast(m);render()};
const RS={droits:'Atteinte aux droits d’auteur',contenu_illegal:'Contenu illégal',inapproprie:'Contenu inapproprié ou choquant',spam:'Spam ou publicité abusive',fraude:'Fraude ou usurpation',autre:'Autre'};
const TL={post:'Publication',comment:'Commentaire',track:'Titre',artist:'Artiste',beat:'Instrumentale',pro:'Professionnel',dl_item:'Contenu Download',concert:'Concert'};
const PV={post:['posts','body'],comment:['post_comments','body'],dl_item:['dl_items','title'],beat:['beats','title'],track:['tracks','title'],artist:['artists','name'],pro:['pro_profiles','name'],concert:['concerts','title']};
const HIDE=['post','comment','dl_item','beat'];

/* Permissions de l'administrateur (appliquées aussi par le serveur) */
window.PERMS=undefined;
const r0=window.render;
window.render=async function(){if(!user)window.PERMS=undefined;else if(profile?.role==='admin'&&window.PERMS===undefined){try{window.PERMS=await rpc('my_perms')}catch(e){window.PERMS=null}}return r0.apply(this,arguments)};

/* Fenêtre de signalement */
function dialog(type,id){const o=document.createElement('div');o.id='rpd';o.style.cssText='position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.72);display:grid;place-items:center;padding:20px';
 o.innerHTML=`<div class="tile" style="max-width:420px;width:100%;cursor:default;background:var(--c)"><b style="font-size:17px">Signaler ce contenu</b><span style="white-space:normal;margin:6px 0 10px">Ton signalement est examiné par l’équipe ODIMBU. Merci de n’en faire que pour de bonnes raisons.</span><select id="rpr">${Object.entries(RS).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select><textarea id="rpt" rows="3" maxlength="500" placeholder="Précise si besoin (facultatif)"></textarea><div class="seg"><button data-rpc>Annuler</button><button class="on" data-rps>Envoyer</button></div></div>`;
 document.body.appendChild(o);
 o.onclick=async e=>{if(e.target===o||e.target.closest('[data-rpc]'))return o.remove();
  if(e.target.closest('[data-rps]')){try{await rpc('report_content',{p_type:type,p_id:id,p_reason:$('#rpr').value,p_details:$('#rpt').value});o.remove();toast('Signalement envoyé, merci')}catch(x){toast(x.message)}}}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-report]');if(!b)return;if(!user)return toast('Connecte-toi pour signaler un contenu');const [t,id]=b.dataset.report.split('|');dialog(t,id)});

/* ---------- Signalements à traiter (modération) ---------- */
views.reports=async v=>{
 if(!isMod()){v.innerHTML='<p class="m">Accès réservé à la modération.</p>';return}
 const {data,error}=await SB.from('content_reports').select('*').eq('status','open').order('created_at');if(error)throw error;
 const gr={};(data||[]).forEach(r=>{const k=r.target_type+'|'+r.target_id;(gr[k]=gr[k]||[]).push(r)});
 const pv={};await Promise.all(Object.keys(PV).map(async t=>{const ids=Object.keys(gr).filter(k=>k.startsWith(t+'|')).map(k=>k.split('|')[1]);if(!ids.length)return;
  try{const [tb,col]=PV[t];((await SB.from(tb).select('id,'+col).in('id',ids)).data||[]).forEach(x=>pv[t+'|'+x.id]=x[col])}catch(e){}}));
 v.innerHTML=`<h2>Signalements à traiter (${Object.keys(gr).length})</h2><p class="sub">Chaque contenu signalé apparaît une seule fois, avec les motifs des utilisateurs.</p>`+(Object.entries(gr).map(([k,rs])=>{const [t,id]=k.split('|');
  const link=t==='dl_item'?`<button class="ic" data-dli="${id}">Voir</button>`:t==='artist'?`<button class="ic" data-artist="own:${id}">Voir</button>`:t==='beat'?`<button class="ic" data-beat="${id}">Voir</button>`:t==='pro'?`<button class="ic" data-pro="${id}">Voir</button>`:'';
  return `<div class="tile" style="margin:10px 0;cursor:default"><b>${TL[t]} · ${rs.length} signalement(s)</b><span style="white-space:normal;color:#ddd;margin:6px 0">${E((pv[k]||'(contenu introuvable ou déjà supprimé)').toString().slice(0,200))}</span>
   <span style="white-space:normal">${[...new Set(rs.map(r=>RS[r.reason]))].join(' · ')}${rs.some(r=>r.details)?' — « '+E(rs.find(r=>r.details).details)+' »':''}</span>${link}
   <div class="seg" style="margin-top:8px">${HIDE.includes(t)?`<button data-rsv="${k}|hide">${t==='dl_item'?'Suspendre':'Masquer'}</button>`:''}<button data-rsv="${k}|dismiss">Ignorer</button></div>${HIDE.includes(t)?'':'<span style="white-space:normal;font-size:12px;margin-top:6px">Ce type de contenu se traite depuis son espace de modération, puis le signalement peut être ignoré.</span>'}</div>`}).join('')||'<p class="m">Aucun signalement en attente.</p>');
 v.onclick=async e=>{const b=e.target.closest('[data-rsv]');if(!b)return;const [t,id,a]=b.dataset.rsv.split('|');let n=null;if(a==='hide'){n=prompt('Raison (visible par le propriétaire du contenu) :');if(!n)return}
  try{await rpc('resolve_reports',{p_type:t,p_id:id,p_action:a,p_note:n});go('Signalement traité')}catch(x){toast(x.message)}}};

/* ---------- Permissions des administrateurs ---------- */
views.perms=async v=>{
 if(!window.PERMS?.principal){v.innerHTML='<h2>Permissions</h2><p class="m">Réservé à l’administrateur principal.</p>';return}
 const {data,error}=await SB.rpc('list_admins');if(error)throw error;
 v.innerHTML=`<h2>Permissions des administrateurs</h2><p class="sub">Un administrateur restreint garde l’accès à la modération et au contenu, mais pas aux opérations sensibles que tu ne lui accordes pas. Les restrictions sont appliquées par le serveur. Toutes les modifications sont enregistrées dans le journal d’activités.</p>`+
 ((data||[]).map(a=>{const me=a.id===user.id;return `<div class="tile pc" data-uid="${a.id}" style="margin:10px 0;cursor:default"><b>${E(a.display_name||a.email)}${me?' (toi)':''}</b><span>${E(a.email)} · ${a.restricted?'Accès restreint':'Accès complet'}</span>
  ${me?'':`<label class="m"><input type="checkbox" data-pm="finance" style="width:auto" ${a.finance?'checked':''}> Finances : portefeuilles, retraits, commissions, transactions</label><label class="m"><input type="checkbox" data-pm="users" style="width:auto" ${a.users?'checked':''}> Comptes : liste des utilisateurs et changement de rôle</label><label class="m"><input type="checkbox" data-pm="subscriptions" style="width:auto" ${a.subscriptions?'checked':''}> Abonnements : plans et tarifs</label>
  <div class="seg"><button data-pms="${a.id}">Enregistrer</button><button data-pmc="${a.id}">Accès complet</button></div>`}</div>`}).join('')||'<p class="m">Aucun administrateur.</p>')+'<p class="m" style="font-size:12px">Pour restreindre quelqu’un, il doit d’abord avoir le rôle administrateur (Pilotage, Comptes).</p>';
 v.onclick=async e=>{const b=e.target.closest('[data-pms],[data-pmc]');if(!b)return;
  try{if(b.dataset.pmc){await rpc('clear_admin_perms',{p_user:b.dataset.pmc});return go('Accès complet rétabli')}
   const c=b.closest('.pc'),g=k=>c.querySelector(`[data-pm="${k}"]`).checked;
   await rpc('set_admin_perms',{p_user:b.dataset.pms,p_finance:g('finance'),p_users:g('users'),p_subs:g('subscriptions'),p_content:true});go('Permissions enregistrées')}catch(x){toast(x.message)}}};
})();
