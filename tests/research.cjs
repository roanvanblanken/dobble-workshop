/* Browserproeven voor de herstelde route. Persona's zijn fictieve scenario's,
   geen proefpersonen. Machine-uitvoertijd is geen gemeten leerlingwerktijd. */
const http=require('node:http'),fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
let chromium;try{({chromium}=require('playwright'));}catch{({chromium}=require('../../.tools/ui-review/node_modules/playwright'));}
const root=path.resolve(__dirname,'../..'),out=path.join(__dirname,'../test-results/research');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png'};
const personas=[
 ['WA1','Noor','Rekent vlot, geen programmeerervaring','fout getal'],
 ['WA2','Sam','Langzame lezer, heeft één denkstap tegelijk nodig','hints'],
 ['WA3','Ilyas','Begint meteen te klikken en gokt','fout groeperen'],
 ['WA4','Eva','Onzeker, werkt op een kleine laptop','herladen'],
 ['WA5','Mila','Stil in de groep, gebruikt toetsenbord','toetsenbord'],
 ['IN1','Daan','Ervaren met Python en wil zelf code schrijven','code'],
 ['IN2','Sofia','Beginnende programmeur, verwart punten en winkans','blokken en code'],
 ['IN3','Luca','Ongeduldig, wisselt tijdens een training van scherm','onderbreken'],
 ['IN4','Bo','Precies, wil één variabele tegelijk wijzigen','eerlijk vergelijken'],
 ['IN5','Jay','Weinig domeinkennis, soms alleen een telefoon','mobiel'],
];
(async()=>{
 await fs.mkdir(out,{recursive:true});
 const server=http.createServer(async(req,res)=>{try{
   let n=decodeURIComponent(new URL(req.url,'http://local').pathname);if(n.endsWith('/'))n+='index.html';
   const file=path.resolve(root,'.'+n);if(!file.startsWith(root+path.sep)||!/^dobble-(workshop|demo|scoreboard)[/\\]/.test(path.relative(root,file))||!types[path.extname(file)])throw Error();
   res.writeHead(200,{'Content-Type':types[path.extname(file)],'Cache-Control':'no-store'});res.end(await fs.readFile(file));
 }catch{res.writeHead(404);res.end('Niet gevonden');}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const proxyRun=Boolean(process.env.RESEARCH_PROXY);let proxy,proxyURL;const rows=new Map();
 if(proxyRun){const {createProxy}=await import('../../dobble-proxy/server.mjs');proxy=createProxy({storage:{get:async k=>structuredClone(rows.get(k)||null),put:async(k,v)=>rows.set(k,structuredClone(v)),remove:async k=>rows.delete(k),list:async prefix=>[...rows].filter(([k])=>k.startsWith(prefix)).map(([key,value])=>({key,value:structuredClone(value)}))},teacherToken:'t'.repeat(32),adminUsername:'testdocent',adminPassword:'lokaal-test-wachtwoord',studentOrigins:[origin],teacherOrigins:[origin]});await new Promise(r=>proxy.listen(0,'127.0.0.1',r));proxyURL='http://127.0.0.1:'+proxy.address().port;}
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']});
 const results=[];
 try{
 for(const [id,name,profile,scenario] of process.env.RESEARCH_ONLY?personas.filter(p=>p[0]===process.env.RESEARCH_ONLY):(process.env.RESEARCH_SMOKE||proxyRun)?personas.slice(0,1):personas){
  const context=await browser.newContext({viewport:scenario==='mobiel'?{width:390,height:844}:{width:1280,height:630},deviceScaleFactor:1,reducedMotion:'reduce'}),p=await context.newPage();
  p.setDefaultTimeout(15000);const errors=[],requests=[],checks=[];let trainMs=0;
  p.on('pageerror',e=>errors.push(e.message));context.on('request',r=>{if(!r.url().startsWith(origin))requests.push(r.url());});
  const check=(v,label)=>{assert(v,id+': '+label);checks.push(label);};
  const go=async i=>{await p.evaluate(i=>DobbleLesson.go(i),i);await p.waitForTimeout(70);};
  const state=()=>p.evaluate(()=>structuredClone(DobbleLesson.session));
  const fit=async(label)=>{const s=await p.locator('#slide').evaluate(e=>({h:e.clientHeight,scroll:e.scrollHeight}));if(s.scroll>s.h+2){await p.screenshot({path:path.join(out,'overflow.png')});console.log(label,JSON.stringify(s));}if(scenario!=='mobiel')check(s.scroll<=s.h+2,label+' past op laptop');check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'geen horizontale paginascroll');};
  try{
   if(proxyRun)await p.route('**/basis/route-config.js*',r=>r.fulfill({contentType:'text/javascript',body:'globalThis.DOBBLE_SHARED_LAPTOP=true;globalThis.DOBBLE_PROXY='+JSON.stringify(proxyURL)+';'}));
   await p.goto(origin+(proxyRun?'/dobble-workshop/basis/?ronde=onderzoek-test&test=1':'/dobble-demo/workshop/basis/'));await p.locator('#start').click();
   await p.locator('#next').click();check((await p.locator('#notice').innerText()).includes('naam'),'lege namen geven instructie');
   await p.locator('#name-0').fill(name);await p.locator('#name-1').fill('Medespeler');await p.locator('#next').click();
   for(const i of [0,1])await p.locator(`[data-choice="${i}"]`).nth(id.startsWith('IN')?0:1).click();await p.locator('#next').click();
   await p.locator('[data-choice="python"]').nth(id==='IN1'?0:1).click();await p.locator('#next').click();
   for(let round=0;round<3;round++){
    const match=await p.locator('.practice-card').evaluateAll(cards=>{
      const a=[...cards[0].querySelectorAll('[data-symbol]')].map(e=>e.dataset.symbol);return [...cards[1].querySelectorAll('[data-symbol]')].find(e=>a.includes(e.dataset.symbol)).dataset.symbol;
    });
    if(round===0){const wrong=await p.locator('.practice-card').last().locator(`[data-symbol]:not([data-symbol="${match}"])`).first().getAttribute('data-symbol');await p.locator(`.practice-card button:enabled[data-symbol="${wrong}"]`).click();check((await p.locator('.practice-note').innerText()).includes('niet op beide'),'verkeerde match geeft gerichte hulp');}
    await p.locator(`.practice-card button:enabled[data-symbol="${match}"]`).click();await p.locator('#practice-next').click();
   }
   check(await p.getByRole('heading',{name:'Wat maakt Dobble bijzonder?'}).isVisible(),'oefenrondje gevolgd door oorspronkelijke onderzoeksvraag');await fit('onderzoeksvraag');
   await p.locator('#next').click();await p.locator('[data-ma="startAnswer"][data-i="3"]').click();await p.locator('#next').click();await p.locator('#next').click();
   check(Object.keys((await state()).math.sort).length===0,'geen vooraf ingevulde groepantwoorden');
   if(scenario==='hints'){await p.locator('[data-ma="hint"]').click();check((await p.locator('.hinttext').innerText()).includes('startkaart'),'inhoudelijke hint bereikbaar');}
   if(scenario==='fout groeperen'){await p.locator('[data-ma="pick"][data-i="0"]').click();await p.locator('[data-ma="bucket"][data-i="2"]').click();await p.locator('#next').click();check(!(await state()).math.passed[0],'verkeerde groepering wordt niet goedgekeurd');}
   for(const [i,g] of [[0,0],[1,0],[2,1],[3,2]]){await p.locator(`[data-ma="pick"][data-i="${i}"]`).click();await p.locator(`[data-ma="bucket"][data-i="${g}"]`).click();}
   await p.locator('[data-answer="whyGroup"]').fill('Elke kaart deelt precies één symbool met de startkaart en hoort daarom in precies één groep.');
   await p.locator('#next').click();check((await state()).math.passed[0],'groepering en uitleg vastgelegd');await p.locator('#next').click();await p.locator('#next').click();
   for(let step=0;step<14;step++)await p.locator('#next').click();check((await state()).math.demoSeen,'alle vijftien originele bewijsstappen doorlopen');await fit('bewijsanimatie');await p.locator('#next').click();
   await p.locator('[data-ma="trial"][data-i="new"]').click();
   await p.getByRole('button',{name:'Controleer de overlap',exact:true}).click();
   await p.locator('[data-answer="trialRule_new"]').selectOption('2');await p.locator('[data-answer="trialCard_new"]').selectOption('out');await p.locator('[data-answer="trialOverlap_new"]').selectOption('0');
   await p.locator('[data-ma="trialCheck"]').click();check((await state()).math.trialChecks.new,'tegenvoorbeeld met twee nieuwe symbolen gecontroleerd');await fit('kaart A');
   await p.getByRole('button',{name:'Je redenering afmaken',exact:true}).click();
   for(const [key,v] of Object.entries({groupSymbols:3,outsideStart:1,groupOverlap:1,availableSymbols:2,limit:2}))await p.locator(`[data-answer="${key}"]`).fill(String(v));
   await p.locator('#next').click();check((await state()).math.passed[1],'groepsgrens met buitenstaander afgeleid');await p.locator('#next').click();
   if(scenario==='fout getal'){await p.locator('[data-answer="miniTotal"]').fill('6');await p.locator('#next').click();check((await p.locator('[data-math-feedback]').innerText()).includes('startkaart'),'gerichte feedback op telredenering');}
   await p.locator('[data-answer="miniTotal"]').fill('7');await p.locator('#next').click();await p.locator('#next').click();await p.locator('#next').click();
   for(const [label,answers] of [['Groepen',{groups:'S'}],['Grens per groep',{perGroup:'S-1'}],['Totaal bewijzen',{formula:'N ≤ S*(S-1)+1',example:'57'}]]){await p.getByRole('button',{name:label,exact:true}).click();for(const [key,v] of Object.entries(answers))await p.locator(`[data-answer="${key}"]`).fill(v);}
   for(const [label,key,v] of [['Groepen','proofGroups','Elk symbool van de startkaart bepaalt één groep.'],['Grens per groep','proofPerGroup','De buitenstaander heeft S min één symbolen over en ieder groepslid moet een verschillend symbool delen.'],['Totaal bewijzen','proofTotal','Er zijn S groepen van maximaal S min één kaarten plus de losse startkaart.']]){await p.getByRole('button',{name:label,exact:true}).click();await p.locator(`[data-answer="${key}"]`).fill(v);}
   await p.locator('#next').click();check((await state()).math.passed[3],'algemene formule en drie bewijsdelen opgeslagen');await fit('algemeen bewijs');await p.locator('#next').click();
   check((await p.locator('#slide').innerText()).includes('Reinforcement learning'),'RL-intro vóór de editor');check(await p.locator('pre code').isVisible(),'beloningscode uitgelegd');await fit('RL-intro');
   await p.locator('#group-open').click();check(await p.getByRole('heading',{name:'Samen onderzoeken'}).isVisible(),'samenwerken in popup');await p.keyboard.press('Escape');
   if(scenario==='herladen'){await p.reload();await p.locator('#help-open').waitFor();check((await state()).math.passed.every(Boolean),'wiskunde hersteld na herladen');}
   await p.getByRole('button',{name:'Bouw en test je agent',exact:true}).click();const agent=p.frameLocator('#agent');await agent.locator('#blocksMode').waitFor();
   await agent.locator('#codeMode').click();check((await agent.locator('#rulesCode').inputValue()).includes('punten += 3'),'echte startcode aanwezig');
   if(scenario==='code'){await agent.locator('#rulesCode').fill('if onbekend:\n    punten += 3');await agent.locator('#applyCode').click();check((await agent.locator('#codeStatus').innerText()).length>0,'ongeldige code geeft uitleg');await agent.locator('#rulesCode').fill('if win:\n    punten += 3\nif lose:\n    punten -= 3');}
   await agent.locator('#blocksMode').click();check(await agent.locator('.rule').count()===2,'blokken en code behouden dezelfde regels');
   await p.getByRole('button',{name:'Trainen',exact:true}).click();await agent.locator('#games').fill(id==='WA1'?'3000':'300');await agent.locator('#prediction').fill('Een bonus voor snel vinden kan leiden tot minder zoekstappen; een hogere winkans is niet gegarandeerd.');
   if(scenario==='onderbreken'){
    await agent.locator('#games').fill('100000');await agent.locator('#trainBtn').click();await p.waitForFunction(()=>DobbleLesson.session.research.trainingAttempts.at(-1)?.status==='running');
    await agent.locator('#stopBtn').click();check((await state()).research.trainingAttempts.at(-1).status==='cancelled','gestopte training telt niet als voltooid');await agent.locator('#games').fill('300');
   }
   let before=Date.now();await agent.locator('#trainBtn').click();await p.waitForFunction(()=>DobbleLesson.session.runs.length===1,{},{timeout:45000});trainMs+=Date.now()-before;
   await p.getByRole('button',{name:'Ontwerpen',exact:true}).click();await agent.locator('#addCondition').selectOption('quick');await agent.locator('#addRule').click();await agent.locator('.rule input[type="number"]').last().fill('2');
   await p.getByRole('button',{name:'Trainen',exact:true}).click();before=Date.now();await agent.locator('#trainBtn').click();await p.waitForFunction(()=>DobbleLesson.session.runs.length===2,{},{timeout:45000});trainMs+=Date.now()-before;
   const s=await state();check(s.runs.every(r=>r.evaluation.n>0&&Number.isFinite(r.evaluation.avgSteps)),'twee echte trainingen met afzonderlijke evaluatie en zoekstappen');check(s.runs[0].params.seed===s.runs[1].params.seed&&s.runs[0].params.k===s.runs[1].params.k,'spel en seed gelijk in vergelijking');check(s.runs[1].params.rules.length===s.runs[0].params.rules.length+1,'alleen een extra beloningsregel gewijzigd');
   if(id==='WA1'){
    let bounds=await agent.locator('main').evaluate(e=>({h:e.clientHeight,scroll:e.scrollHeight}));await p.screenshot({path:path.join(out,'training-result.png')});check(bounds.scroll<=bounds.h+2,'echte trainingsresultaten passen op laptop');
    for(let i=0;i<3;i++){await agent.locator(`[data-result-tab="${i}"]`).click();const b=await agent.locator(`[data-result-view="${i}"]`).evaluate(e=>({h:e.clientHeight,scroll:e.scrollHeight}));await p.screenshot({path:path.join(out,'result-tab-'+i+'.png')});check(b.scroll<=b.h+2,'trainingsweergave '+i+' past op laptop '+JSON.stringify(b));}
    await p.getByRole('button',{name:'Spelen',exact:true}).click();await agent.locator('#startGame').click();await agent.locator('#pauseGame:not([disabled])').waitFor();await agent.locator('#pauseGame').click();check((await agent.locator('#pauseGame').innerText())==='Hervat','spelen tegen eigen agent en pauzeren');
    bounds=await agent.locator('main').evaluate(e=>({h:e.clientHeight,scroll:e.scrollHeight}));check(bounds.scroll<=bounds.h+2,'echt spel met kaarten past op laptop');await p.screenshot({path:path.join(out,'eigen-agent-spelen.png')});
   }
   await p.getByRole('button',{name:'Terugkijken',exact:true}).click();check(await p.locator('.comparison table').isVisible(),'beide trainingen vergelijkbaar in terugblik');await fit('vergelijking');
   for(const [label,i] of [['Beloningskeuze',0],['Winkans en zoekstappen',3],['Wat is geleerd?',6]]){await p.getByRole('button',{name:label,exact:true}).click();await p.locator('#reflect-'+i).fill('De agent leert een voorkeur voor vaste zoektactieken. Ik vergelijk de winkans en de gemeten zoekstappen van beide trainingen.');await fit('reflectievraag');}
   if(scenario==='toetsenbord'){await p.locator('#help-open').focus();await p.keyboard.press('Enter');check(await p.getByRole('heading',{name:'Wat doen we hier?'}).isVisible(),'hulp opent met toetsenbord');await p.keyboard.press('Escape');}
   await p.locator('#next').click();
   if(!await p.locator('#submit-dialog').evaluate(e=>e.open)){console.log('SUBMIT BLOCK',id,JSON.stringify(await state()));await p.screenshot({path:path.join(out,'submit-block.png')});}
   await p.locator('#confirm-submit').click();await p.getByRole('heading',{name:/Jullie workshop is (afgerond|ingeleverd)/}).waitFor();
   const final=await state(),{validateSession}=await import('../../dobble-proxy/validate.mjs');validateSession(final,final.id);check(true,'oorspronkelijke sessiestructuur en inzending geaccepteerd door proxyvalidatie');
   check(final.submittedAt,'inzending afgerond na originele opdrachten');
   if(proxyRun){await p.evaluate(()=>WorkshopStorage.flush());check(!(await p.evaluate(()=>WorkshopStorage.dirty)),'schoolopslag bevestigt inzending');check(rows.size>0,'echte lokale proxy heeft gegevens bewaard');}
   else check(!requests.length,'demo maakt geen externe API-verzoeken');check(!errors.length,'geen JavaScript-fouten');
   if(id==='WA1'&&!proxyRun){await p.goto(origin+'/dobble-demo/docent/');await p.locator('#load-my-demo').click();check((await p.locator('body').innerText()).includes(name),'eigen antwoorden bereikbaar in demo-scoreboard');}
   results.push({id,name,profile,scenario,checks,trainingMilliseconds:trainMs});console.log(id+' '+checks.length+' controles, trainingen '+trainMs+' ms');
  }finally{await context.close();}
 }
 await fs.writeFile(path.join(out,proxyRun?'proxy-results.json':process.env.RESEARCH_SMOKE?'smoke-results.json':'results.json'),JSON.stringify({date:'2026-12-06',method:'Fictieve persona-scenario’s met echte browserhandelingen; geen leerlingonderzoek of leerlingtijdmeting.',results},null,2));
 }finally{await browser.close();if(proxy){proxy.closeAllConnections();await new Promise(r=>proxy.close(r));}await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exit(1)});
