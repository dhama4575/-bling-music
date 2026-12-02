/* ODIMBU DOWNLOAD : boutique de téléchargement légal (musique et vidéo) */
(()=>{
const E=esc,F=n=>Number(n||0).toLocaleString('fr-FR')+' FCFA';
const rpc=async(f,a)=>{const {data,error}=await SB.rpc(f,a);if(error)throw error;return data};
const go=m=>{if(m)toast(m);render()};
const dt=d=>new Date(d).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});
const sz=b=>b==null?'':b>=1048576?(b/1048576).toFixed(1).replace('.',',')+' Mo':Math.max(1,Math.round(b/1024))+' Ko';
const im=u=>u?`<img src="${E(u)}" loading="lazy" alt="" onerror="this.remove()">`:'';
const KD={single:'Single',album:'Album',ep:'EP',clip:'Clip vidéo',film:'Film',documentary:'Documentaire',concert:'Concert filmé',production:'Production audiovisuelle',culture:'Contenu culturel',archive:'Archive musicale et patrimoniale'};
const GP={musique:['single','album','ep'],video:['clip','concert','production'],films:['film','documentary'],culture:['culture','archive']};
const GN={musique:'Musique',video:'Vidéos et concerts',films:'Films et documentaires',culture:'Culture et archives'};
const MN={free:'Gratuit',paid:'Payant',premium:'Réservé Premium',promo_free:'Gratuit pendant une période'};
const SN={draft:'Brouillon',pending:'En validation par l’équipe',approved:'Publié',rejected:'Refusé',suspended:'Suspendu'};
const CT=[['GA','Gabon'],['CM','Cameroun'],['CG','Congo'],['CD','RD Congo'],['CI','Côte d’Ivoire'],['SN','Sénégal'],['NG','Nigeria'],['GH','Ghana'],['BJ','Bénin'],['TG','Togo'],['FR','France'],['BE','Belgique'],['CA','Canada'],['US','États-Unis'],['GB','Royaume-Uni'],['PT','Portugal']];
const MSG={login:'Connecte-toi pour télécharger.',unavailable:'Ce contenu n’est pas disponible.',not_yet:'Ce contenu n’est pas encore disponible.',expired:'La période de disponibilité est terminée.',territory:'Ce contenu n’est pas disponible dans ton pays.',need_premium:'Ce contenu est réservé aux abonnés Premium.'};
const eff=i=>i.download_mode==='free'?['GRATUIT','f']:(i.download_mode==='promo_free'&&new Date(i.promo_until)>Date.now())?['GRATUIT jusqu’au '+new Date(i.promo_until).toLocaleDateString('fr-FR',{day:'numeric',month:'short'}),'f']:i.download_mode==='premium'?['PREMIUM','p']:[F(i.price_fcfa),'b'];
const bdg=i=>{const [t,c]=eff(i);return `<span class="dbg ${c}">${E(t)}</span>`};
document.head.insertAdjacentHTML('beforeend','<style>.dg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:18px 14px;margin-top:10px}.dc{cursor:pointer}.dc .cv{width:100%;aspect-ratio:1;height:auto;border-radius:14px}.dc b{display:block;margin-top:9px;font-weight:500;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dc span.s{display:block;color:var(--m);font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dbg{display:inline-block;margin-top:6px;font-size:11px;font-weight:600;letter-spacing:.04em;padding:3px 9px;border-radius:12px;background:var(--c3);color:#fff}.dbg.f{background:rgba(25,194,90,.16);color:var(--g2)}.dbg.p{background:rgba(255,210,31,.14);color:var(--y)}.dbg.b{background:rgba(255,255,255,.1)}.dhero{display:flex;gap:22px;flex-wrap:wrap;margin:6px 0 14px}.dhero .cv{width:min(260px,70vw);height:auto;aspect-ratio:1;border-radius:18px;flex:none}.dhero.tall .cv{aspect-ratio:2/3}.dhero .di{flex:1;min-width:230px}.dhero h1{font-size:clamp(24px,5vw,34px);font-weight:600;letter-spacing:-.02em;margin:4px 0}.dfile{display:flex;align-items:center;gap:12px;padding:12px 14px;background:var(--c);border:1px solid var(--line);border-radius:14px;margin:8px 0}.dfile .tx{flex:1;min-width:0}.dl-note{color:var(--m);font-size:13px;line-height:1.5}.dform label.m{display:flex;gap:10px;align-items:flex-start;padding:4px 0}.dterr{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:4px 10px}</style>');
const grid=l=>`<div class="dg">${l.map(i=>`<div class="dc" data-dli="${i.id}"><div class="cv">${im(i.cover_url)}</div><b>${E(i.title)}</b><span class="s">${E(i.artist_name||i.seller_name||'')} · ${KD[i.kind]}</span>${bdg(i)}</div>`).join('')}</div>`;

/* ---------- Boutique ---------- */
let DK='',DM='',DQ='';
views.download=async v=>{
 let q=SB.from('dl_items').select('id,kind,title,artist_name,seller_name,cover_url,download_mode,price_fcfa,promo_until').eq('status','approved').order('created_at',{ascending:false}).limit(60);
 if(DK)q=q.in('kind',GP[DK]);
 if(DM==='free')q=q.in('download_mode',['free','promo_free']);else if(DM)q=q.eq('download_mode',DM);
 const s=DQ.replace(/[,()%*]/g,' ').trim();if(s)q=q.or(`title.ilike.%${s}%,artist_name.ilike.%${s}%`);
 const {data,error}=await q;if(error)throw error;
 const ch=(a,k,cur,all)=>`<div class="chips"><button data-${k}="" style="${cur?'':'border-color:#fff'}">${all}</button>${Object.entries(a).map(([x,n])=>`<button data-${k}="${x}" style="${cur===x?'border-color:#fff;color:#fff':''}">${n}</button>`).join('')}</div>`;
 v.innerHTML=`<h2>ODIMBU Download</h2><p class="sub">Télécharge légalement des musiques et des vidéos gabonaises, africaines et internationales. Chaque contenu est publié avec l’autorisation de ses ayants droit.</p>
 <div class="seg"><button data-go="dllib">Mes achats</button><button data-go="dlseller">Espace vendeur</button></div><input id="dq" type="search" placeholder="Rechercher un titre ou un artiste" value="${E(DQ)}">
 ${ch(GN,'dkind',DK,'Tout')}${ch({free:'Gratuit',paid:'Payant',premium:'Premium'},'dmode',DM,'Tous les prix')}`+
 ((data||[]).length?grid(data):'<p class="m">Aucun contenu publié pour le moment. Les artistes et professionnels validés peuvent publier depuis « Espace vendeur ».</p>');
 $('#dq').onchange=e=>{DQ=e.target.value;render()}};

/* ---------- Fiche de téléchargement ---------- */
let DI=null;
views.dlitem=async v=>{
 if(!DI){tab='download';return render()}
 const [it,fl,ac,pf]=await Promise.all([SB.from('dl_items').select('*').eq('id',DI).single(),SB.from('dl_files').select('*').eq('item_id',DI).order('created_at'),SB.rpc('dl_access',{p_item:DI}),
  user?SB.from('profiles').select('country').eq('id',user.id).maybeSingle():{data:null}]);
 if(it.error)throw it.error;const i=it.data,files=fl.data||[],a=ac.data,tall=['film','documentary'].includes(i.kind);
 const ter=(i.territories||[]).length?i.territories.map(c=>(CT.find(x=>x[0]===c)||[c,c])[1]).join(', '):'Monde entier';
 const per=i.available_from||i.available_until?[i.available_from?'à partir du '+dt(i.available_from):'',i.available_until?'jusqu’au '+dt(i.available_until):''].filter(Boolean).join(' ') :'Sans limite de durée';
 let act='';
 if(a==='ok')act=files.map(f=>`<div class="dfile"><div class="tx"><b>${E(f.label)}</b><span>${sz(f.size_bytes)}</span></div><button class="btn" style="width:auto;margin:0;padding:10px 18px" data-dlget="${f.id}">Télécharger</button></div>`).join('')||'<p class="m">Aucun fichier disponible.</p>';
 else if(a==='need_purchase')act=`<button class="btn" data-dlbuy="${i.id}|${i.price_fcfa}">Acheter · ${F(i.price_fcfa)}</button><p class="dl-note">Paiement avec ton portefeuille. Le téléchargement est débloqué dès que le paiement est confirmé.</p>`;
 else if(a==='need_premium')act='<button class="btn" data-go="premium">Passer à Premium</button><p class="dl-note">Ce contenu est réservé aux abonnés Premium.</p>';
 else if(a==='need_country')act=`<p class="m">Ce contenu est limité à certains pays. Indique ton pays pour vérifier ton accès.</p><select id="dco"><option value="">Mon pays</option>${CT.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join('')}</select><button class="btn s" data-dlcountry>Enregistrer mon pays</button>`;
 else if(a==='login')act='<button class="btn" data-login>Se connecter pour télécharger</button>';
 else act=`<p class="m">${E(MSG[a]||'Accès impossible.')}</p>`;
 v.innerHTML=`<div class="dhero ${tall?'tall':''}"><div class="cv">${im(i.cover_url)}</div><div class="di"><span class="m" style="font-size:12px;letter-spacing:.1em">${E(KD[i.kind].toUpperCase())}</span><h1>${E(i.title)}</h1><p class="m" style="padding:0">${E(i.artist_name||i.seller_name)}</p>${bdg(i)}
  ${i.description?`<p class="dl-note" style="color:#cfcfd6;margin-top:12px;white-space:pre-wrap">${E(i.description)}</p>`:''}
  <p class="dl-note" style="margin-top:12px">Disponibilité : ${E(per)}<br>Territoires : ${E(ter)}<br>${i.download_count} téléchargement(s)</p></div></div>
 <h2>Télécharger</h2>${act}
 <h2>Formats</h2>${files.map(f=>`<p class="m" style="padding:3px 0">${E(f.label)}${f.size_bytes?' · '+sz(f.size_bytes):''}</p>`).join('')||'<p class="m">Aucun format.</p>'}
 <details style="margin-top:18px"><summary class="m" style="cursor:pointer">Conditions d’utilisation</summary><p class="dl-note" style="white-space:pre-wrap;margin-top:8px">${E(i.conditions)}</p></details>
 <p class="dl-note" style="margin-top:14px">Contenu mis à disposition par ${E(i.seller_name)}, qui garantit détenir les droits ou une autorisation valable. Les fichiers sont protégés : le lien de téléchargement est temporaire et personnel.</p><button class="btn s" data-report="dl_item|${i.id}" style="margin-top:12px">Signaler ce contenu</button>`;
 v.onclick=async e=>{const b=e.target.closest('[data-dlget],[data-dlbuy],[data-dlcountry]');if(!b)return;const d=b.dataset;
  try{if(d.dlget){const f=files.find(x=>x.id===d.dlget),path=await rpc('dl_begin',{p_file:d.dlget});const {data,error}=await SB.storage.from('downloads').createSignedUrl(path,300,{download:true});if(error)throw error;window.location.href=data.signedUrl;toast('Téléchargement lancé')}
   else if(d.dlbuy){const [id,p]=d.dlbuy.split('|');if(!confirm('Acheter ce contenu pour '+F(p)+' avec ton portefeuille ?'))return;await rpc('buy_download',{p_item:id});go('Achat confirmé : tu peux télécharger')}
   else if('dlcountry' in d){const c=$('#dco').value;if(!c)return toast('Choisis ton pays');const r=await SB.from('profiles').update({country:c}).eq('id',user.id);if(r.error)throw r.error;go('Pays enregistré')}
  }catch(x){toast(x.message)}}};

/* ---------- Mes achats et téléchargements ---------- */
function receipt(p){const w=window.open('','_blank');if(!w)return toast('Autorise l’ouverture de la fenêtre pour afficher le reçu');
 w.document.write(`<html><head><meta charset="utf-8"><title>Reçu ODIMBU</title><style>body{font:15px/1.6 -apple-system,Segoe UI,sans-serif;max-width:560px;margin:30px auto;padding:0 18px;color:#111}h1{font-size:22px;margin:0}table{width:100%;border-collapse:collapse;margin:18px 0}td{padding:8px 0;border-bottom:1px solid #ddd}td:last-child{text-align:right}small{color:#666}</style></head><body><h1>ODIMBU</h1><small>La musique à portée de main</small><h2>Reçu d’achat</h2><table><tr><td>Référence</td><td>${E(p.id)}</td></tr><tr><td>Date</td><td>${E(new Date(p.created_at).toLocaleString('fr-FR'))}</td></tr><tr><td>Contenu</td><td>${E(p.dl_items?.title||'')}</td></tr><tr><td>Vendeur</td><td>${E(p.dl_items?.seller_name||'')}</td></tr><tr><td><b>Montant payé</b></td><td><b>${E(F(p.price_fcfa))}</b></td></tr></table><small>Ce reçu atteste d’un achat sur la plateforme ODIMBU. Il ne constitue pas une facture fiscale.</small><script>setTimeout(()=>print(),400)<\/script></body></html>`);w.document.close()}
views.dllib=async v=>{
 if(!user){v.innerHTML='<h2>Mes achats</h2>'+needLogin('Connecte-toi pour retrouver tes achats et tes téléchargements.');return}
 const [pu,dw]=await Promise.all([SB.from('dl_purchases').select('id,price_fcfa,created_at,item_id,dl_items(title,cover_url,seller_name,kind)').eq('user_id',user.id).order('created_at',{ascending:false}),
  SB.from('dl_downloads').select('id,created_at,mode,item_id,dl_items(title)').eq('user_id',user.id).order('created_at',{ascending:false}).limit(30)]);
 window.__dlp=pu.data||[];
 v.innerHTML=`<h2>Mes achats</h2>`+((pu.data||[]).map((p,k)=>`<div class="row"><div class="cv" data-dli="${p.item_id}" style="cursor:pointer">${im(p.dl_items?.cover_url)}</div><div class="tx" data-dli="${p.item_id}" style="cursor:pointer"><b>${E(p.dl_items?.title)}</b><span>${E(p.dl_items?.seller_name||'')} · ${F(p.price_fcfa)} · ${dt(p.created_at)}</span></div><button class="ic" data-dlrec="${k}">Reçu</button></div>`).join('')||'<p class="m">Aucun achat pour le moment.</p>')+
 `<h2>Historique des téléchargements</h2>`+((dw.data||[]).map(d=>`<div class="row" data-dli="${d.item_id}" style="cursor:pointer"><div class="tx"><b>${E(d.dl_items?.title||'Contenu')}</b><span>${new Date(d.created_at).toLocaleString('fr-FR')} · ${{free:'gratuit',paid:'acheté',premium:'Premium',promo_free:'période gratuite'}[d.mode]||''}</span></div></div>`).join('')||'<p class="m">Aucun téléchargement.</p>')+'<button class="btn s" data-go="download">Parcourir ODIMBU Download</button>';
 v.onclick=e=>{const b=e.target.closest('[data-dlrec]');if(b)receipt(window.__dlp[+b.dataset.dlrec])}};

/* ---------- Espace vendeur ---------- */
let DE=null;
views.dlseller=async v=>{
 if(!user){v.innerHTML='<h2>Espace vendeur</h2>'+needLogin('Connecte-toi pour publier des contenus.');return}
 const sl=(await SB.rpc('dl_seller')).data||[];
 if(!sl.length){v.innerHTML='<h2>Espace vendeur Download</h2><p class="m">Réservé aux artistes, beatmakers et professionnels validés. Crée ton profil depuis « Studio artiste », « Espace beatmaker » ou « Espace professionnel ».</p>';return}
 const [st,it]=await Promise.all([SB.rpc('my_dl_stats'),SB.from('dl_items').select('*,dl_files(*)').eq('seller_user_id',user.id).order('created_at',{ascending:false})]);
 const items=it.data||[],S=st.data||[],tot=S.reduce((a,x)=>({d:a.d+Number(x.downloads),s:a.s+Number(x.sales),r:a.r+Number(x.revenue)}),{d:0,s:0,r:0});
 const e=items.find(x=>x.id===DE)||{},ed=!!e.id,dv=x=>x?new Date(x).toISOString().slice(0,10):'';
 const T0=e.territories||[];
 v.innerHTML=`<h2>Espace vendeur Download</h2><p class="sub">Vendeur : ${E(sl[0].name)}. Tu fixes les prix, les territoires et la durée. Chaque contenu est validé par l’équipe ODIMBU avant publication.</p>
 <div class="tl"><div class="tile" style="cursor:default"><b>${tot.d}</b><span>téléchargements</span></div><div class="tile" style="cursor:default"><b>${tot.s}</b><span>ventes</span></div><div class="tile" style="cursor:default"><b>${F(tot.r)}</b><span>ta part des ventes</span></div></div>
 <h2>${ed?'Modifier le contenu':'Nouveau contenu'}</h2><div class="dform"><select id="fk">${Object.entries(KD).map(([k,n])=>`<option value="${k}" ${e.kind===k?'selected':''}>${n}</option>`).join('')}</select><input id="ft" placeholder="Titre" value="${E(e.title)}"><input id="fa" placeholder="Artiste ou producteur" value="${E(e.artist_name||sl[0].name)}"><textarea id="fd" rows="3" placeholder="Description">${E(e.description)}</textarea>
 <p class="m">Pochette ou affiche</p><input id="fc" type="file" accept="image/*">
 <select id="fm"><option value="free" ${e.download_mode==='free'?'selected':''}>Téléchargement gratuit</option><option value="paid" ${e.download_mode==='paid'?'selected':''}>Téléchargement payant</option><option value="premium" ${e.download_mode==='premium'?'selected':''}>Réservé aux abonnés Premium</option><option value="promo_free" ${e.download_mode==='promo_free'?'selected':''}>Gratuit pendant une période, puis payant</option></select>
 <input id="fp" type="number" min="100" placeholder="Prix en FCFA (payant, ou après la période gratuite)" value="${e.price_fcfa||''}"><p class="m">Fin de la période gratuite (si applicable)</p><input id="fpu" type="date" value="${dv(e.promo_until)}">
 <p class="m">Disponible du / au (facultatif)</p><input id="faf" type="date" value="${dv(e.available_from)}"><input id="fau" type="date" value="${dv(e.available_until)}">
 <p class="m">Territoires autorisés (rien de coché = monde entier)</p><div class="dterr">${CT.map(c=>`<label class="m"><input type="checkbox" data-ter="${c[0]}" style="width:auto" ${T0.includes(c[0])?'checked':''}> ${c[1]}</label>`).join('')}</div>
 <textarea id="fcd" rows="4" placeholder="Conditions d’utilisation (usage personnel, interdiction de revente, etc.)">${E(e.conditions)}</textarea>
 <textarea id="fn" rows="2" placeholder="Référence de ton autorisation (contrat, licence, accord des ayants droit)">${E(e.authorization_note)}</textarea>
 <label class="m"><input id="fr" type="checkbox" style="width:auto" ${e.rights_confirmed?'checked':''}> Je confirme détenir les droits sur ce contenu, ou une autorisation valable de ses ayants droit</label>
 <button class="btn" data-dsave>${ed?'Enregistrer les modifications':'Créer le contenu'}</button>${ed?'<button class="btn s" data-dnew>Annuler la modification</button>':''}<p class="m" id="dmsg" style="font-size:12px"></p></div>
 <h2>Mes contenus</h2>${items.map(x=>{const stx=S.find(s=>s.item_id===x.id)||{},edit=['draft','rejected'].includes(x.status);return `<div class="tile" style="margin:10px 0;cursor:default"><b>${E(x.title)}</b><span style="white-space:normal">${KD[x.kind]} · ${MN[x.download_mode]}${x.price_fcfa?' · '+F(x.price_fcfa):''} · ${SN[x.status]} · ${stx.downloads||0} téléchargement(s) · ${stx.sales||0} vente(s)</span>${x.review_note?`<span style="white-space:normal;color:var(--y)">Message de l’équipe : ${E(x.review_note)}</span>`:''}
  ${(x.dl_files||[]).map(f=>`<div class="row"><div class="tx"><b>${E(f.label)}</b><span>${sz(f.size_bytes)}</span></div>${edit?`<button class="ic" data-dfdel="${f.id}">Retirer</button>`:''}</div>`).join('')}
  ${edit?`<select data-fl="${x.id}"><option>MP3</option><option>WAV</option><option>FLAC</option><option>MP4 (vidéo)</option><option>Autre format</option></select><input type="file" data-ff="${x.id}"><button class="btn s" data-dfadd="${x.id}">Ajouter ce fichier</button><div class="seg"><button data-dedit="${x.id}">Modifier</button><button data-dsub="${x.id}">Soumettre pour validation</button></div>`:''}
  ${x.status==='approved'?`<button class="btn s" data-dli="${x.id}" style="margin-top:8px">Voir la fiche publique</button>`:''}</div>`}).join('')||'<p class="m">Aucun contenu pour le moment.</p>'}
 <p class="dl-note">Taille maximale d’un fichier : selon la configuration de ton espace de stockage (50 Mo par défaut). Les fichiers sont privés : personne ne peut les télécharger sans y avoir droit.</p>`;
 v.onclick=async ev=>{const b=ev.target.closest('[data-dsave],[data-dnew],[data-dedit],[data-dsub],[data-dfadd],[data-dfdel]');if(!b)return;const d=b.dataset,m=$('#dmsg');
  try{b.disabled=true;
   if('dnew' in d){DE=null;return render()}
   if(d.dedit){DE=d.dedit;return render()}
   if(d.dsub){await rpc('submit_dl_item',{p_item:d.dsub});DE=null;return go('Envoyé à l’équipe pour validation')}
   if(d.dfdel){const pth=await rpc('delete_dl_file',{p_file:d.dfdel});await SB.storage.from('downloads').remove([pth]);return go('Fichier retiré')}
   if(d.dfadd){const inp=v.querySelector(`[data-ff="${d.dfadd}"]`),f=inp.files[0];if(!f)return toast('Choisis un fichier');toast('Envoi en cours…');
    const path=`${user.id}/${d.dfadd}/${Date.now()}-${safe(f.name)}`,u=await SB.storage.from('downloads').upload(path,f,{contentType:f.type||mimeOf(f)});if(u.error)throw u.error;
    await rpc('add_dl_file',{p_item:d.dfadd,p_label:v.querySelector(`[data-fl="${d.dfadd}"]`).value,p_path:path,p_size:f.size,p_mime:f.type||null});return go('Fichier ajouté')}
   if('dsave' in d){const pu=$('#fpu').value,af=$('#faf').value,au=$('#fau').value,cf=$('#fc').files[0];let cover=null;
    if(cf){const u=await SB.storage.from('covers').upload(`dl/${user.id}/${Date.now()}-${safe(cf.name)}`,cf);if(u.error)throw u.error;cover=SB.storage.from('covers').getPublicUrl(u.data.path).data.publicUrl}
    const p={kind:$('#fk').value,title:$('#ft').value,artist_name:$('#fa').value,description:$('#fd').value,cover_url:cover,download_mode:$('#fm').value,price_fcfa:$('#fp').value||null,
     promo_until:pu?new Date(pu+'T23:59:59').toISOString():null,available_from:af?new Date(af+'T00:00:00').toISOString():null,available_until:au?new Date(au+'T23:59:59').toISOString():null,
     territories:[...v.querySelectorAll('[data-ter]:checked')].map(x=>x.dataset.ter),conditions:$('#fcd').value,authorization_note:$('#fn').value,rights_confirmed:$('#fr').checked};
    if(ed){await rpc('update_dl_item',{p_id:DE,p});DE=null;return go('Contenu enregistré')}
    const id=await rpc('create_dl_item',{p});DE=id;return go('Contenu créé : ajoute maintenant tes fichiers puis soumets-le')}
  }catch(x){if(m)m.textContent='Erreur : '+x.message;toast(x.message);b.disabled=false}}};

/* ---------- Validation par l'équipe ---------- */
views.dladmin=async v=>{
 if(!isMod()){v.innerHTML='<p class="m">Accès réservé à l’équipe ODIMBU.</p>';return}
 const {data,error}=await SB.from('dl_items').select('*,dl_files(*)').in('status',['pending','approved','suspended']).order('created_at',{ascending:false}).limit(80);if(error)throw error;
 const g=s=>(data||[]).filter(x=>x.status===s);
 const card=x=>`<div class="tile" style="margin:10px 0;cursor:default"><b>${E(x.title)}</b><span style="white-space:normal">${KD[x.kind]} · ${E(x.seller_name)} · ${MN[x.download_mode]}${x.price_fcfa?' · '+F(x.price_fcfa):''}</span>
  <span style="white-space:normal;color:#ddd;margin-top:6px">Droits confirmés : oui · Autorisation : ${E(x.authorization_note)}</span><span style="white-space:normal;margin-top:4px">Territoires : ${(x.territories||[]).join(', ')||'monde entier'} · Conditions : ${E((x.conditions||'').slice(0,160))}</span>
  ${(x.dl_files||[]).map(f=>`<div class="row"><div class="tx"><b>${E(f.label)}</b><span>${sz(f.size_bytes)}</span></div><button class="ic" data-dchk="${E(f.path)}">Vérifier</button></div>`).join('')}
  <div class="seg" style="margin-top:8px">${x.status!=='approved'?`<button data-drv="${x.id}|approved">Valider</button>`:''}${x.status!=='rejected'?`<button data-drv="${x.id}|rejected">Refuser</button>`:''}${x.status==='approved'?`<button data-drv="${x.id}|suspended">Suspendre</button>`:''}</div></div>`;
 v.innerHTML=`<h2>Contenus Download</h2><h2>À valider (${g('pending').length})</h2>${g('pending').map(card).join('')||'<p class="m">Aucun contenu en attente.</p>'}<h2>Publiés (${g('approved').length})</h2>${g('approved').map(card).join('')}<h2>Suspendus (${g('suspended').length})</h2>${g('suspended').map(card).join('')}`;
 v.onclick=async e=>{const b=e.target.closest('[data-drv],[data-dchk]');if(!b)return;
  try{if(b.dataset.dchk){const {data,error}=await SB.storage.from('downloads').createSignedUrl(b.dataset.dchk,300);if(error)throw error;return void window.open(data.signedUrl,'_blank')}
   const [id,dec]=b.dataset.drv.split('|');let note=null;if(dec!=='approved'){note=prompt(dec==='rejected'?'Raison du refus (visible par le vendeur) :':'Raison de la suspension :');if(!note)return}
   await rpc('review_dl_item',{p_item:id,p_decision:dec,p_note:note});go('Décision enregistrée')}catch(x){toast(x.message)}}};

/* ---------- Points d'entrée : Explorer et Bibliothèque ---------- */
const door=`<div class="mc" style="margin:4px 0 14px"><button class="mrow" data-go="download">${ic('download')}<span class="ml"><b>ODIMBU Download</b><small>Télécharger musiques et vidéos, gratuits ou payants</small></span>${ic('chevron')}</button></div>`;
const oe=views.explore;views.explore=async v=>{await oe(v);try{v.insertAdjacentHTML('afterbegin',door)}catch(e){}};
const ol=views.lib;if(ol)views.lib=async v=>{await ol(v);try{v.insertAdjacentHTML('afterbegin','<div class="mc" style="margin:4px 0 14px"><button class="mrow" data-go="dllib">'+ic('package')+'<span class="ml"><b>Mes achats et téléchargements</b><small>Contenus ODIMBU Download et reçus</small></span>'+ic('chevron')+'</button></div>')}catch(e){}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-dli]');if(b){DI=b.dataset.dli;tab='dlitem';cat=null;render()}
 const k=e.target.closest('[data-dkind]');if(k){DK=k.dataset.dkind;tab='download';render()}const m=e.target.closest('[data-dmode]');if(m){DM=m.dataset.dmode;tab='download';render()}});
})();
