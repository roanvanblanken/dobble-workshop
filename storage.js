// Alleen het eigen sessiebewijs gaat naar de browser. De schoolkey blijft bij de proxy.
window.WorkshopStorage = (() => {
  const url = new URL(location.href);
  const round = /^[a-z0-9-]{1,48}$/.test(url.searchParams.get('ronde') || '') ? url.searchParams.get('ronde') : 'standaard';
  const key = 'dobble-workshop.v1.' + location.pathname.replace(/index\.html$/, '') + '.' + round;
  const proxy = (globalThis.DOBBLE_PROXY || '').replace(/\/$/, '');
  const hex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  let entry, timer, working = false, activeSync, suspended = false, conflict = false, localOK = true, lastSent = 0, status, onRemote;
  let failures = 0;
  let urgent=false,paused=false;

  function persist() {
    try { localStorage.setItem(key, JSON.stringify(entry)); localOK = true; }
    catch { localOK = false; }
  }
  function show(state, label, detail) {
    status(state, localOK ? label : 'Lokale opslag vol', localOK ? detail : 'De browser kan deze kopie niet bewaren. Download jullie antwoorden als back-up. ' + detail);
  }
  function describe() {
    if (conflict) return show('error', 'Versieconflict', 'Een ander tabblad heeft dezelfde sessie gewijzigd. Download zo nodig jullie eigen versie en laad dan de opgeslagen versie.');
    if (!proxy) return show('local', 'Lokaal opgeslagen', 'Jullie werk staat in deze browser. Download de JSON en geef het bestand aan de docent om het in te leveren.');
    if (!entry.dirty) return show('saved', 'Gesynchroniseerd', 'De schoolopslag heeft jullie laatste wijzigingen bevestigd.');
    show('local', 'Lokaal bewaard', 'Jullie wijzigingen staan op dit apparaat. Zodra de verbinding beschikbaar is, sturen we ze naar de schoolopslag.');
  }
  function schedule(delay = 1800) {
    clearTimeout(timer);
    if(entry?.session.participant && entry.session.page===0 && !entry.session.participant.groupId)return;
    if (proxy && entry?.dirty && !conflict && !suspended) timer = setTimeout(sync, delay);
  }
  function change(session, immediate = false) {
    if (!entry || paused) return;
    if(immediate)urgent=true;
    entry.session = session;
    entry.changeId = crypto.randomUUID();
    entry.dirty = true;
    persist();
    describe();
    schedule(immediate ? 0 : Math.max(1800, lastSent + 45000 - Date.now()));
  }
  function authHeaders() { return {Authorization:'Bearer ' + entry.token, 'Content-Type':'application/json'}; }
  function sync() {
    if (!proxy || !entry?.dirty || working || conflict || suspended) return activeSync;
    activeSync=sendChanges();
    return activeSync;
  }
  async function sendChanges() {
    working = true;
    urgent=false;
    const changeId = entry.changeId;
    lastSent = Date.now();
    show('syncing', 'Bezig met opslaan', 'Jullie werk wordt naar de schoolopslag verstuurd.');
    try {
      const response = await fetch(proxy + '/sessions/' + entry.session.id, {
        method:'PUT', headers:authHeaders(), redirect:'error', credentials:'omit', signal:AbortSignal.timeout(20000),
        body:JSON.stringify({session:entry.session, revision:entry.revision, changeId})
      });
      if (response.status === 409) { conflict = true; describe(); return; }
      if (!response.ok) throw new Error(String(response.status));
      const result = await response.json();
      if (!Number.isSafeInteger(result.revision)) throw new Error('response');
      entry.revision = result.revision;
      entry.dirty = changeId !== entry.changeId;
      failures = 0;
      persist();
      describe();
      schedule(entry.session.submittedAt || urgent ? 0 : 45000);
    } catch (err) {
      failures++;
      const detail = err.message === '422' ? 'De proxy kon dit bestand niet accepteren. Download het voor de docent.' :
        'De schoolopslag heeft nog geen ontvangst bevestigd. Jullie kunnen verder werken. We proberen het opnieuw.';
      show('error', 'Wacht op synchronisatie', detail);
      schedule(Math.min(180000, 15000 * failures));
    } finally { working = false; activeSync = undefined; }
  }
  async function flush(){
    if(!proxy)throw Error('Groepjes verbinden vraagt om de online workshop.');
    clearTimeout(timer);
    await activeSync;
    for(let attempt=0;entry?.dirty && !conflict && attempt<3;attempt++)await sync();
    if(entry?.dirty || conflict)throw Error('Je werk is nog niet ontvangen. Probeer opnieuw zodra de verbinding terug is.');
  }
  function adopt(remote){
    entry.session=remote.session;entry.revision=remote.revision;entry.dirty=false;conflict=false;
    persist();describe();onRemote(entry.session);
  }
  async function load(){
    const response=await fetch(proxy+'/sessions/'+entry.session.id,{headers:authHeaders(),credentials:'omit',redirect:'error',signal:AbortSignal.timeout(90000)});
    if(!response.ok)throw Error('De opgeslagen workshop kon niet worden opgehaald. Probeer het opnieuw.');
    adopt(await response.json());
  }
  async function groupRequest(path,method='GET',body){
    if(method!=='GET' || !entry.revision)await flush();
    const response=await fetch(proxy+path,{method,headers:authHeaders(),credentials:'omit',redirect:'error',signal:AbortSignal.timeout(90000),
      ...(body?{body:JSON.stringify({...body,revision:entry.revision})}:{})});
    const result=await response.json();
    if(!response.ok)throw Error(result.error||'De groepsactie is niet gelukt. Probeer het opnieuw.');
    return result;
  }
  async function discard() {
    suspended=true;
    clearTimeout(timer);
    try {
      // A delayed autosave must settle before deleting this revision.
      await activeSync;
      if(entry?.session.submittedAt && (!proxy || entry.dirty)){
        throw Error('Bewaar deze afronding totdat de inzending is ontvangen, of download jullie antwoorden via Jullie voortgang.');
      }
      if(proxy && entry && !entry.session.submittedAt){
        const response=await fetch(proxy+'/sessions/'+entry.session.id,{
          method:'DELETE',headers:authHeaders(),redirect:'error',credentials:'omit',signal:AbortSignal.timeout(90000),
          body:JSON.stringify({confirm:entry.session.id,revision:entry.revision})
        });
        if(!response.ok){
          const result=await response.json().catch(()=>({}));
          throw Error(result.error || 'Wissen is niet gelukt. Controleer de verbinding en probeer het opnieuw. Jullie werk is nog bewaard.');
        }
      }
      clearTimeout(timer);
      localStorage.removeItem(key);
      entry=undefined;
    } catch(error) {
      suspended=false;
      schedule();
      throw Error(error instanceof TypeError || error.name==='TimeoutError'?
        'Geen verbinding met de opslag. Probeer het opnieuw of kies Bewaren en afsluiten.':error.message);
    }
  }
  async function retry() {
    if (!conflict) return sync();
    try {
      const response = await fetch(proxy + '/sessions/' + entry.session.id, {headers:authHeaders(),redirect:'error',credentials:'omit',signal:AbortSignal.timeout(15000)});
      if (!response.ok) throw new Error();
      const remote = await response.json();
      entry.revision = remote.revision;
      entry.session = remote.session;
      entry.dirty = false;
      conflict = false;
      persist(); describe(); onRemote(entry.session);
    } catch { show('error','Ophalen mislukt','Probeer het opnieuw wanneer de verbinding terug is.'); }
  }
  async function start(create, statusCallback, remoteCallback) {
    status = statusCallback; onRemote = remoteCallback;
    try { entry = JSON.parse(localStorage.getItem(key)); } catch {}
    if (!entry?.session?.id || !entry.token) {
      const token = hex(crypto.getRandomValues(new Uint8Array(32)));
      const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
      entry = {token,revision:0,dirty:false,session:create(hex(new Uint8Array(hash)).slice(0,32),round)};
      change(entry.session);
    } else { describe(); schedule(); }
    return entry.session;
  }
  addEventListener('online', () => schedule(100));
  addEventListener('storage', event => {
    if (event.key !== key || !entry) return;
    if (!event.newValue) {clearTimeout(timer);entry=undefined;location.reload();return}
    const other = JSON.parse(event.newValue);
    if (other.session?.id !== entry.session.id) { clearTimeout(timer);entry=undefined;location.reload();return; }
    clearTimeout(timer);
    entry = other; describe(); onRemote(entry.session); schedule();
  });
  function download(session) {
    const objectURL = URL.createObjectURL(new Blob([JSON.stringify(session,null,2)], {type:'application/json'}));
    const link = Object.assign(document.createElement('a'),{href:objectURL,download:'dobble-' + session.workshopId + '-' + session.id.slice(0,8) + '.json'});
    link.click(); setTimeout(() => URL.revokeObjectURL(objectURL),2000);
  }
  return {start,change,retry,discard,download,proxy,round,flush,load,adopt,groupRequest,pause(value){paused=value},get conflict(){return conflict},get dirty(){return entry?.dirty},
    hasExisting(){try{return Boolean(localStorage.getItem(key))}catch{return false}},
    clear(){clearTimeout(timer);localStorage.removeItem(key)}};
})();
