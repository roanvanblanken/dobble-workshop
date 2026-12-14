/* Separate device identities; only confirmed server writes count as saved. */
(()=>{
 const $=id=>document.getElementById(id),KEY='dobble-v36-profile',DRAFT='dobble-v36-draft';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let profile=null,group=null,busy=false,dirty=false,hydrating=false,lastSent='',lastWrite=0,waiting=null,connected=false,changeVersion=0;
 try{profile=JSON.parse(localStorage.getItem(KEY))}catch{}
 const bar=document.createElement('div');bar.id='online-status';bar.innerHTML='<span id="online-label">Nog niet verbonden</span><button id="online-account">Groepscode / herstellen</button>';document.body.append(bar);
 const panel=document.createElement('div');panel.className='online-panel';panel.hidden=true;panel.innerHTML='<div class="online-card" id="online-card"></div>';document.body.append(panel);
 const label=s=>{$('online-label').textContent=s};
 function card(html){$('online-card').innerHTML=html;panel.hidden=false}
 function saveProfile(){localStorage.setItem(KEY,JSON.stringify(profile))}
 async function api(route,method='GET',data){
  const res=await fetch(DOBBLE_PROXY+route,{method,headers:{'Content-Type':'application/json',...(profile?.secret?{Authorization:'Bearer '+profile.secret}:{})},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(90000)});
  let b;try{b=await res.json()}catch{throw Error('De proxy start mogelijk nog op. Probeer opnieuw.')}
  if(!res.ok){const e=Error(b.error||'Verbinding mislukt.');e.status=res.status;throw e}return b;
 }
 function setup(){
  waiting=null;card(`<h2>Maak een groepje of sluit aan</h2><p>Iedereen gebruikt een eigen computer. Eén leerling kiest de groepsgrootte en laat de code leeg. De anderen vullen de groepscode in. De maker heeft het groepsscherm voor de twee gezamenlijke opdrachten.</p><form id="online-join"><label for="online-name">Jouw naam</label><input id="online-name" maxlength="80" required autocomplete="name"><label for="online-code">Groepscode (leeg voor een nieuw groepje)</label><input id="online-code" maxlength="6" autocomplete="off" style="text-transform:uppercase"><label for="online-size">Aantal leerlingen in het nieuwe groepje</label><select id="online-size"><option value="3">3 leerlingen</option><option value="2">2 leerlingen</option><option value="4">4 leerlingen</option></select><p class="online-error" id="online-error" role="alert"></p><button id="online-connect">Beginnen</button></form><details><summary>Werk op een andere computer herstellen</summary><label for="online-recovery">Persoonlijke herstelcode</label><input id="online-recovery" autocomplete="off"><button id="online-recover" class="secondary">Herstellen</button></details>`);
  $('online-code').oninput=()=>{const joining=!!$('online-code').value.trim();$('online-size').disabled=joining;$('online-connect').textContent=joining?'Aansluiten':'Groepje maken'};
  $('online-join').onsubmit=async e=>{
   e.preventDefault();$('online-connect').disabled=true;
   const secret=profile?.secret||Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
   try{const b=await api('/v36/groups','POST',{name:$('online-name').value.trim(),code:$('online-code').value.trim().toUpperCase(),size:Number($('online-size').value),secret});
    profile={secret,code:b.code,id:b.memberId,name:$('online-name').value.trim()};saveProfile();localStorage.removeItem(DRAFT);initialize();apply(b,true);panel.hidden=true;show(informatics);markDirty();
   }catch(e){$('online-error').textContent=e.message;$('online-connect').disabled=false}
  };
  $('online-recover').onclick=async()=>{try{const [code,secret]= $('online-recovery').value.trim().split('.');if(!/^[A-Z0-9]{6}$/.test(code)||!/^\w{64}$/.test(secret))throw Error('Gebruik de volledige persoonlijke herstelcode.');const prior=profile;profile={code,secret};let b;try{b=await api('/v36/groups/'+code)}catch(e){profile=prior;throw e}const own=b.members.find(m=>m.id===b.leader);profile.id=b.memberId; // Own identity is returned by the authenticated read.
    profile.id=b.ownId;profile.name=b.members.find(m=>m.id===profile.id)?.name||own?.name;saveProfile();initialize();apply(b,true);panel.hidden=true;resumeRoute();
   }catch(e){$('online-error').textContent=e.message}};
 }
 function initialize(){
  hydrating=true;let seed=Number.parseInt(profile.secret.slice(0,8),16);const original=Math.random;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  try{maths.reset();setStep1Scenario();resetS1b();resetStep2();resetStep3()}finally{Math.random=original;hydrating=false}
  students=[profile.name];
 }
 function snapshot(){
  const fields={};for(const e of document.querySelectorAll('main input[id],main textarea[id]'))fields[e.id]={value:e.value,checked:e.checked};
  const controls={};for(const e of document.querySelectorAll('main [id]'))if(!e.matches('section,header,main,input,textarea')&&!['only-ai','open-teacher'].includes(e.id))controls[e.id]={hidden:e.hidden,disabled:e.disabled};
  return {marks:marks.export(),fields,controls,placed:bCards.filter(c=>c.placed).map(c=>c.id),screen:document.querySelector('main > section:not([hidden])')?.id||'informatics',ai:aiLesson.snapshot(),followsInformatics,canProgramPython,knowsDobble};
 }
 function restore(s){
  if(!s)return;hydrating=true;
  try{
   followsInformatics=s.followsInformatics;canProgramPython=s.canProgramPython;knowsDobble=s.knowsDobble;
   for(const id of s.placed||[]){const c=bCards.find(c=>c.id===id);if(c&&!c.placed)bPlace(c.group,c)}
   for(const [id,v]of Object.entries(s.fields||{})){const e=$(id);if(e&&e.matches('input,textarea')){e.value=v.value;e.checked=v.checked}}
   for(const [id,v]of Object.entries(s.controls||{})){const e=$(id);if(e&&!e.matches('section,header,main')){e.hidden=v.hidden;if('disabled'in e)e.disabled=!!v.disabled}}
   for(const node of $('choose-symbol').children)node.setAttribute('aria-pressed',String(node.textContent===$('step2-5-answer').value));
   if(!$('step2-5-result').hidden)$('s2-board-5').replaceChildren(s2GroupBox({showOutsider:true,revealB:true,revealC:true,highlightC:true,highlightOutsider:true}));
   marks.restore(s.marks||[]);marks.merge(group?.shared?.marks?.filter(r=>r.key.startsWith('proof-'))||[]);
   if(s.screen==='ai'&&s.ai?.page)aiLesson.restore(s.ai);else if($(s.screen))show($(s.screen));
  }finally{hydrating=false}
 }
 function persist(){if(!profile||hydrating)return;try{localStorage.setItem(DRAFT,JSON.stringify({code:profile.code,id:profile.id,state:snapshot()}))}catch{label('Lokale opslag is vol; houd dit tabblad open.')}}
 function markDirty(){if(hydrating||!profile||!group)return;changeVersion++;dirty=true;persist();label(`${profile.name} · Groep ${profile.code} · Nog niet online opgeslagen`)}
 async function flush(){
  if(!profile||!group||busy||!dirty||(!waiting&&Date.now()-lastWrite<8000))return false;
  const s=snapshot(),sharedMarks=s.marks.filter(r=>r.key.startsWith('proof-'));
  const state={...s,marks:s.marks.filter(r=>!r.key.startsWith('proof-'))};
  const payload={state};if(group.leader===profile.id&&sharedMarks.length&&group.phase!=='math-individual')payload.shared={marks:sharedMarks,screen:s.screen};
  busy=true;lastWrite=Date.now();const before=JSON.stringify(s),sentVersion=changeVersion;label(`${profile.name} · Groep ${profile.code} · Bezig met opslaan…`);
  try{const b=await api('/v36/groups/'+profile.code,'PUT',payload);dirty=changeVersion!==sentVersion;lastSent=before;connected=true;apply(b);if(!dirty)label(`${profile.name} · Groep ${profile.code} · Online opgeslagen`);return true}
  catch(e){connected=false;label('Niet online opgeslagen · '+e.message);if(e.status===410)deleted();else if(e.status===403||e.status===409){try{apply(await api('/v36/groups/'+profile.code))}catch{}}if(waiting)renderWait();return false}
  finally{busy=false}
 }
 function deleted(){group=null;profile=null;localStorage.removeItem(KEY);localStorage.removeItem(DRAFT);setup();$('online-error').textContent='De docent heeft het groepje verwijderd. Begin opnieuw.'}
 function apply(b,initial=false){
  const previous=group?.phase,oldLeader=group?.leader;group=b;connected=true;
  marks.merge(b.shared?.marks?.filter(r=>r.key.startsWith('proof-'))||[]);
  if(initial){let draft;try{draft=JSON.parse(localStorage.getItem(DRAFT))}catch{}restore(draft?.code===profile.code&&draft?.id===profile.id?draft.state:b.own);dirty=!!draft}
  if(b.closed){wait('closed');return}
  const leader=profile.id===b.leader,changed=previous&&(previous!==b.phase||oldLeader!==b.leader);
  if(waiting==='closed'){waiting=null;panel.hidden=true;resumeRoute();return}
  if(changed){
   if(b.phase==='math-team'){
    if(!leader||oldLeader!==b.leader)wait('math-team');
   }else if(b.phase==='ai-individual'){
    const seeProof=leader&&!$('step3-3').hidden&&!waiting;
    panel.hidden=true;waiting=null;
    if(!seeProof&&$('ai').hidden){document.querySelectorAll('dialog[open]').forEach(d=>d.close());aiLesson.enter($('step3-3'));markDirty()}
   }else if(b.phase==='ai-team'){
    if(!leader)wait('ai-team');
    else if(waiting||oldLeader!==b.leader||$('ai').hidden){
     waiting=null;panel.hidden=true;show($('ai'));aiLesson.teamStart();markDirty();
    }
   }
  }
  if(waiting)renderWait();
 }
 function wait(reason){waiting=reason;document.querySelectorAll('dialog[open]').forEach(d=>d.close());renderWait()}
 function renderWait(){
  if(!group)return;const p=group.phase,lead=group.members.find(m=>m.id===group.leader)?.name||'de groepsleider';
  let title='Wachten op je groepje',text='Iedereen rondt eerst het zelfstandige deel af op de eigen computer.';
  if(group.closed){title='Groepje afgesloten';text='Je werk blijft bewaard. De docent kan het groepje weer openen.'}
  else if(p==='math-team'&&waiting==='proof-saved'){
   title='Het bewijs wordt opgeslagen';
   text='Zodra het bewijs is opgeslagen, begint iedereen op de eigen computer met informatica.';
  }
  else if(p==='math-team'||p==='ai-team'){
   title=profile.id===group.leader?'Werk samen op dit scherm':'Ga naar het scherm van '+lead;
   text=p==='math-team'?'Vergelijk jullie eigen antwoorden. Maak daarna samen één bewijs op de computer van '+lead+'. Zodra het bewijs af is, werk je weer op je eigen computer.':'Noem om de beurt je punten per controle en je resultaten. Bespreek de verschillen en speel daarna om de beurt tegen de agent van '+lead+'.';
  }
  else if(p==='ai-individual'&&waiting==='ai-end')text='Kijk straks samen op het scherm van '+lead+'. Wacht tot iedereen de vijf informaticaopdrachten heeft nagekeken. Bedenk alvast hoe je jouw uitkomsten uitlegt.';
  card(`<h2>${esc(title)}</h2><p>${esc(text)}</p>${!group.closed&&p.startsWith('ai')?aiLesson.compactResult():''}<p>Groepscode <code>${esc(group.code)}</code> · ${group.members.length} van ${group.size} aangesloten</p><ul>${group.members.map(m=>`<li>${esc(m.name)} · ${p.startsWith('math')?(m.mathReady?'zelfstandig werk klaar':'nog bezig'):(m.aiReady?'informatica klaar':'nog bezig')}</li>`).join('')}</ul><p id="wait-error" role="status">${connected?'Verbinding actief':'Verbinding onderbroken; we proberen opnieuw'}</p><div class="online-actions">${!group.closed&&profile.id===group.leader&&waiting!=='proof-saved'&&(p==='math-team'||p==='ai-team')?`<button id="online-together">${p==='math-team'?'Samen naar het bewijs':'Samen naar de bespreking'}</button>`:''}${!group.closed&&marks.export().length&&p.endsWith('-team')?'<button id="review-saved" class="secondary">Antwoorden teruglezen</button>':''}${!group.closed&&p.startsWith('ai')?'<button id="review-guide" class="secondary">Uitleg teruglezen</button>':''}${!group.closed&&((p==='math-individual'&&waiting!=='math-team')||(p==='ai-individual'&&waiting!=='math-team'))?'<button id="online-review" class="secondary">Eigen werk bekijken</button>':''}</div>`);
  if($('review-saved'))$('review-saved').onclick=()=>marks.browse(p.startsWith('math'),true);
  if($('review-guide'))$('review-guide').onclick=()=>aiLesson.guide();
  if($('online-together'))$('online-together').onclick=()=>{waiting=null;panel.hidden=true;if(p==='math-team')show($('teamwork'));else{show($('ai'));aiLesson.teamStart()}};
  if($('online-review'))$('online-review').onclick=()=>{waiting=null;panel.hidden=true};
 }
 function resumeRoute(){
  if(group.closed)return wait('closed');
  const p=group.phase;
  if(['math-team','ai-team'].includes(p)&&profile.id!==group.leader)return wait(p);
  if(p==='ai-individual'&&$('ai').hidden)aiLesson.enter($('step3-3'));
  else if(p==='math-team'&&!document.querySelector('main > .s3-screen:not([hidden])'))show($('teamwork'));
  else if(p==='ai-team'&&($('ai').hidden||!['team','conclusion','arena','finish'].includes(aiLesson.snapshot().page))){show($('ai'));aiLesson.teamStart()}
 }
 window.workshopSync={
  leaderName:()=>group?.members.find(m=>m.id===group.leader)?.name,
  names:()=>group?.members.map(m=>m.name)||[],
  canEditProof:()=>group?.leader===profile?.id&&group?.phase==='math-team',
  allow(id){
   if(id==='next'){if(group)$('online-account').click();else show(welcome);return false}
   if(hydrating)return true;if(!group)return !['step3-1','step3-2','step3-3','teamwork','ai'].includes(id);
   if(group.closed){wait('closed');return false}
   if(id==='teamwork'||id.startsWith('step3-')){if(!connected||group.phase==='math-individual'){wait('math-end');markDirty();flush();return false}if(profile.id!==group.leader){wait('math-team');return false}}
   if(id==='ai'&&group.phase==='ai-team'&&profile.id!==group.leader){wait('ai-team');return false}
   if(id==='ai'&&(!connected||group.phase.startsWith('math'))){wait(group.phase==='math-team'&&marks.export().some(r=>r.key==='proof-2')?'proof-saved':'math-end');markDirty();flush();return false}
   return true;
  },
  allowEnd(){if(hydrating)return true;if(!group||!connected||group.phase!=='ai-team'){wait('ai-end');markDirty();flush();return false}if(profile.id!==group.leader){wait('ai-team');return false}return true}
 };
 $('start').addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();if(profile&&group){panel.hidden=true;resumeRoute();if(!group.own?.screen)show(informatics)}else setup()},true);
 $('online-account').onclick=()=>{if(!profile)return setup();card(`<h2>${esc(profile.name)} · Groep ${esc(profile.code)}</h2><p>Deel deze groepscode met je groepsgenoten: <code>${esc(profile.code)}</code></p><p>Bewaar je persoonlijke herstelcode voor een andere computer. Deel deze niet met anderen.</p><small>${esc(profile.code+'.'+profile.secret)}</small><button id="online-back">Terug naar je werk</button><button id="online-new" class="secondary">Andere leerling / nieuw groepje</button>`);$('online-back').onclick=()=>{panel.hidden=true;if(waiting)renderWait()};$('online-new').onclick=async()=>{if(!confirm('Je werk blijft bij je oude groepje. Bewaar eerst je herstelcode. Doorgaan met een andere leerling?'))return;await flush();profile=null;group=null;localStorage.removeItem(KEY);localStorage.removeItem(DRAFT);location.reload()}};
 document.addEventListener('dobble:marked',markDirty);document.addEventListener('input',markDirty);document.addEventListener('change',markDirty);
 document.addEventListener('click',()=>setTimeout(()=>{if(!hydrating&&group&&!panel.hidden&&waiting)return;if(group){persist();const s=JSON.stringify(snapshot());if(s!==lastSent)markDirty()}},50));
 setInterval(async()=>{if(!profile||!group||busy)return;if(dirty){await flush();return}try{apply(await api('/v36/groups/'+profile.code));label(`${profile.name} · Groep ${profile.code} · Online opgeslagen`)}catch(e){connected=false;label('Geen verbinding · '+e.message);if(e.status===410)deleted()}},4000);
 window.addEventListener('beforeunload',e=>{persist();if(dirty){e.preventDefault();e.returnValue=''}});
 (async()=>{if(!profile)return;label('Werk herstellen…');try{const b=await api('/v36/groups/'+profile.code);profile.id=b.ownId;profile.name=b.members.find(m=>m.id===profile.id)?.name;saveProfile();initialize();apply(b,true);resumeRoute();label(`${profile.name} · Groep ${profile.code} · Hersteld`)}catch(e){label(e.message);if(e.status===410)deleted();else setup()}})();
})();
