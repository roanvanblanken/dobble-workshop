window.WorkshopTeam=(()=>{
  const h=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  function create({store,getSession,onChange}){
    let group=null,available=[],busy=false,checking=false,error='',signature='';
    const participant=()=>getSession()?.participant;
    const mine=()=>group?.members.find(member=>member.isYou);
    const locked=()=>Boolean(participant()?.groupId && (busy || !group || (mine()?.ready && !(group.phase==='together' && group.isLeader))));
    function communicate(){store.pause(locked());onChange()}
    function setGroup(next){
      group=next;const nextSignature=JSON.stringify(next);
      if(nextSignature!==signature){signature=nextSignature;communicate()}
    }
    async function poll(){
      const p=participant();
      if(!p?.groupId || checking || busy || document.hidden || document.querySelector('#lesson').hidden)return;
      if(group?.phase==='together' && (!group.isLeader || getSession().names.length>1))return;
      checking=true;
      try{
        const result=await store.groupRequest('/groups/'+p.groupId);
        error='';
        if(result.group.phase==='together' && result.group.isLeader && getSession().names.length===1){
          busy=true;store.pause(true);group=result.group;
          await store.load();busy=false;
          signature='';setGroup(result.group);
        }else setGroup(result.group);
      }catch(cause){error=cause.message;if(locked())communicate()}
      finally{checking=false;busy=false;store.pause(locked())}
    }
    setInterval(poll,3000);
    addEventListener('online',poll);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});
    function setup(session){
      const p=session.participant;
      if(p.groupId)return '<div class="team-confirm"><h3>'+h(group?.label||'Jouw groepje')+'</h3><p>'+h((group?.members||[]).map(member=>member.name).join(' · '))+'</p><p>Je werkt eerst op je eigen scherm.</p></div>';
      const controls='<div class="team-choice" role="group" aria-label="Een groepje kiezen"><button type="button" data-team-choice="create" aria-pressed="'+(p.choice==='create')+'">Nieuw groepje maken</button><button type="button" data-team-choice="join" aria-pressed="'+(p.choice==='join')+'">Groepje kiezen</button></div>';
      if(p.choice==='join')return controls+'<div class="field"><label for="join-group">Welk groepje wil je joinen?</label><select id="join-group" data-team-select><option value="">Kies je groepje</option>'+available.map(item=>'<option value="'+item.id+'" '+(p.selectedGroup===item.id?'selected':'')+'>'+h(item.label+' · '+item.members.map(member=>member.name).join(', '))+'</option>').join('')+'</select></div><button type="button" class="quiet" data-team-refresh>Groepjes vernieuwen</button><p class="small">Gebruik dezelfde naam als de naam die de maker voor jou heeft ingevuld.</p>';
      return controls+'<div class="group-size"><span>Hoe groot is je groepje?</span>'+[2,3,4].map(size=>'<button type="button" data-team-size="'+size+'" aria-pressed="'+(p.roster.length===size)+'">'+size+'</button>').join('')+'</div><div class="name-grid">'+p.roster.slice(1).map((name,index)=>'<div class="field"><label for="roster-'+index+'">Naam groepsgenoot '+(index+1)+'</label><input id="roster-'+index+'" data-roster="'+(index+1)+'" maxlength="48" autocomplete="off" value="'+h(name)+'"></div>').join('')+'</div><p class="small">Alleen jij maakt het groepje aan. Je groepsgenoten kiezen het daarna op hun eigen scherm.</p>';
    }
    async function refreshList(){
      available=(await store.groupRequest('/groups?round='+encodeURIComponent(store.round))).groups;
    }
    async function enroll(){
      const session=getSession(),p=participant();
      if(p.groupId)return;
      if(!session.names[0]?.trim())throw Error('Vul eerst jouw naam in.');
      if(p.choice==='create' && p.roster.slice(1).some(name=>!name.trim()))throw Error('Vul ook de namen van je groepsgenoten in.');
      if(p.choice==='join' && !p.selectedGroup)throw Error('Kies het groepje waar je bij hoort.');
      busy=true;
      try{
        const result=await store.groupRequest(p.choice==='create'?'/groups':'/groups/'+p.selectedGroup+'/join','POST',{names:[session.names[0],...p.roster.slice(1)]});
        group=result.group;signature=JSON.stringify(group);store.adopt(result);
      }finally{busy=false;store.pause(locked())}
    }
    async function ready(){
      busy=true;communicate();
      // The last checked answer is flushed before the server marks this pupil ready.
      store.pause(false);
      try{
        const result=await store.groupRequest('/groups/'+participant().groupId+'/ready','POST',{});
        group=result.group;
        if(group.phase==='together' && group.isLeader)await store.load();
        busy=false;signature='';setGroup(group);
      }catch(cause){busy=false;store.pause(false);error=cause.message;communicate();throw cause}
    }
    function waiting(){
      if(!group)return '<div class="welcome team-wait"><h2 tabindex="-1">Je groepje ophalen</h2><p>Even kijken wie er al klaar is…</p>'+(error?'<p role="alert">'+h(error)+'</p><button type="button" data-team-poll>Opnieuw proberen</button>':'')+'</div>';
      const together=group.phase==='together';
      return '<div class="welcome team-wait"><h2 tabindex="-1">'+(together?'Ga verder op het scherm van '+h(group.leaderName):'Help de rest van je groepje')+'</h2><p>'+(together?'Vanaf hier maken jullie de opdrachten samen. Laat het scherm van '+h(group.leaderName)+' aanstaan. Je eigen antwoorden zijn bewaard.':'Jij bent klaar met het zelfstandige deel. Help je groepsgenoten en wacht tot iedereen bij dit onderdeel is.')+'</p><ul class="team-members">'+group.members.map(member=>'<li><strong>'+h(member.name)+(member.isYou?' (jij)':'')+'</strong><span class="'+(member.ready?'ready':'')+'">'+(member.ready?'Klaar voor samen':member.joined?'Nog zelfstandig bezig':'Nog niet aangemeld')+'</span></li>').join('')+'</ul>'+(error?'<p role="alert">'+h(error)+'</p>':'')+'</div>';
    }
    return {setup,waiting,locked,poll,refreshList,enroll,ready,get group(){return group},get busy(){return busy},get isReady(){return Boolean(mine()?.ready)},get active(){return group?.phase==='together'},get isLeader(){return Boolean(group?.isLeader)}};
  }
  return {create};
})();
