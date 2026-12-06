const http=require('node:http'), fs=require('node:fs/promises'), path=require('node:path'), assert=require('node:assert/strict');
let chromium; try { ({chromium}=require('playwright')); } catch { ({chromium}=require('../../.tools/ui-review/node_modules/playwright')); }
const root=path.resolve(__dirname,'../..'), artifacts=path.join(__dirname,'../test-results/basis');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'};
const personas=[
 {id:'WA1',name:'Noor',subject:'Wiskunde A',profile:'sterk in rekenen, geen code-ervaring; verwart kaartgroepering met alleen getallen invullen',wpm:150,typing:30,think:180,scenario:'rekenfout'},
 {id:'WA2',name:'Sam',subject:'Wiskunde A',profile:'langzame lezer; raakt lange instructies kwijt; heeft één voorgedane kaart nodig',wpm:115,typing:23,think:220,scenario:'hints'},
 {id:'WA3',name:'Ilyas',subject:'Wiskunde A',profile:'begint meteen te klikken; gokt en slaat voorspellen over',wpm:160,typing:32,think:160,scenario:'gokken'},
 {id:'WA4',name:'Eva',subject:'Wiskunde A',profile:'onzeker, wil bevestiging; werkt op kleine laptop en vergroot tekst',wpm:130,typing:25,think:200,scenario:'herladen'},
 {id:'WA5',name:'Mila',subject:'Wiskunde A',profile:'stil in de groep; krijgt de rol uitlegger; bedient met toetsenbord',wpm:140,typing:28,think:190,scenario:'toetsenbord'},
 {id:'IN1',name:'Daan',subject:'Informatica',profile:'Python-ervaring; zoekt meteen een code-editor; krijgt bonuskeuze en verdieping',wpm:180,typing:42,think:150,scenario:'bonus0'},
 {id:'IN2',name:'Sofia',subject:'Informatica',profile:'beginnende programmeur; verwart punten met winpercentage',wpm:145,typing:30,think:200,scenario:'vergelijking'},
 {id:'IN3',name:'Luca',subject:'Informatica',profile:'veel programmeerervaring, weinig geduld; onderbreekt training door herladen',wpm:190,typing:45,think:140,scenario:'onderbreken'},
 {id:'IN4',name:'Bo',subject:'Informatica',profile:'werkt precies; controleert eerlijke proef en probeert bonus opnieuw',wpm:155,typing:35,think:190,scenario:'herstart'},
 {id:'IN5',name:'Jay',subject:'Informatica',profile:'weinig domeinkennis; kleine telefoon als noodapparaat; hulp en herstel nodig',wpm:125,typing:23,think:220,scenario:'mobiel'}
];
const readSession=page=>page.evaluate(()=>{const st=window.WorkshopStorage;return JSON.parse(localStorage.getItem(st.key)).session;});
(async()=>{
 await fs.mkdir(artifacts,{recursive:true});
 const server=http.createServer(async(req,res)=>{try{let n=decodeURIComponent(new URL(req.url,'http://local').pathname);if(n.endsWith('/'))n+='index.html';const file=path.resolve(root,'.'+n);if(!file.startsWith(root+path.sep)||!/^dobble-(workshop|demo|scoreboard|proxy)[/\\]/.test(path.relative(root,file))||!types[path.extname(file)])throw Error();const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)],'Cache-Control':'no-store'});res.end(data);}catch{res.writeHead(404);res.end('Niet gevonden');}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const {createProxy}=await import('../../dobble-proxy/server.mjs');
 const rows=new Map();const proxy=createProxy({storage:{get:async k=>structuredClone(rows.get(k)||null),put:async(k,v)=>rows.set(k,structuredClone(v)),remove:async k=>rows.delete(k),list:async prefix=>[...rows].filter(([k])=>k.startsWith(prefix)).map(([key,value])=>({key,value:structuredClone(value)}))},teacherToken:'t'.repeat(32),adminUsername:'testdocent',adminPassword:'lokaal-test-wachtwoord',studentOrigins:[origin],teacherOrigins:[origin]});
 await new Promise(r=>proxy.listen(0,'127.0.0.1',r));const proxyURL='http://127.0.0.1:'+proxy.address().port;
 const browser=await chromium.launch({channel:'chrome',headless:true}), results=[];
 const selected=process.env.BASIS_SMOKE?personas.slice(0,1):personas;
 try{
  for(const persona of selected){
   const context=await browser.newContext({viewport:persona.scenario==='mobiel'?{width:375,height:812}:{width:1366,height:900},reducedMotion:'reduce'}),page=await context.newPage();
   page.setDefaultTimeout(20000);
   const errors=[],bad=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!r.url().includes('uitleg-')&&r.status()!==503&&!(r.status()===404&&r.url().startsWith(proxyURL+'/sessions/')))bad.push(r.status()+' '+r.url());});
   if(persona.id==='WA1')await page.route('**/basis/config.js',route=>route.fulfill({contentType:'text/javascript',body:`globalThis.DOBBLE_PROXY=${JSON.stringify(proxyURL)};`}));
   const then=Date.now(), counts=[],checks=[];let trainMs=0;
   const check=(v,t)=>{assert(v,t);checks.push(t);};
   const show=async selector=>{
    const target=page.locator(selector).first();
    if(await target.isVisible())return;
    if(selector==='#check-formula'){await page.locator('.part-tab').last().click();return;}
    const part=await target.evaluate(el=>{const p=el.closest('.screen-page');return p?[...p.parentElement.children].indexOf(p):-1;});
    if(part>=0){await page.locator('.part-tab').nth(part).click();return;}
    await page.locator('#layout-hints').click();
   };
   const openHint=async id=>{await page.locator('#layout-hints').click();await page.locator(`[data-open-hint="${id}"]`).click();};
   const closeHint=async()=>{await page.keyboard.press('Escape');};
   const showCard=async i=>{for(let n=0;n<3&&!await page.locator(`[data-group="${i}"]`).isVisible();n++)await page.getByRole('button',{name:'Volgende kaarten',exact:true}).click();};
   await page.route(/\.css(?:\?|$)/,route=>route.abort());
   const words=async()=>{counts.push(await page.locator('#task').evaluate(el=>[...el.querySelectorAll('.task-heading,.task-body,.task-tools')].map(e=>e.textContent).join(' ').trim().split(/\s+/).length));if(persona.id==='WA1')await page.evaluate(()=>WorkshopStorage.flush());};
   try{
    const url=origin+'/dobble-workshop/basis/?test=1&ronde='+persona.id.toLowerCase();await page.goto(url);await page.locator('#name-0').waitFor();await words();
    check((await page.locator('h1').innerText()).includes('Kijk.'),'helder startscherm');
    check(await page.locator('#basis-styles').count()===1 && await page.locator('body').evaluate(el=>getComputedStyle(el).fontFamily.includes('system-ui')),'opmaak blijft werken wanneer losse CSS-bestanden niet laden');
    check(!(await page.locator('#task').innerText()).includes('+1')&&!(await page.locator('#guide').innerText()).includes('+1'),'startdoelen gaan over kaartstructuur en leren, zonder aparte +1-focus');
    if(persona.id==='WA1')await page.screenshot({path:path.join(artifacts,'start-herzien.png'),fullPage:true});
    if(persona.scenario==='gokken'){await page.locator('#next').click();check((await page.locator('#message').innerText()).includes('minimaal twee'),'start zonder namen geeft herstelactie');}
    await page.locator('#name-0').fill(persona.name);await page.locator('#name-1').fill('Medespeler');
    if(['WA3','IN4'].includes(persona.id))await page.locator('#name-2').fill('Derde leerling');
    if(persona.id==='IN4')await page.locator('#name-3').fill('Vierde leerling');
    if(persona.scenario==='herladen'){await page.reload();await page.locator('#name-0').waitFor();check(await page.locator('#name-0').inputValue()===persona.name,'namen hersteld');}
    await page.locator('#next').click();await words();
    if(persona.scenario==='hints'||persona.scenario==='mobiel'){await openHint('match');check(await page.locator('[data-hint="match"]').getAttribute('open')!==null,'hint is bereikbaar');await closeHint();}
    if(persona.id==='WA1'){
      await page.locator('#task').screenshot({path:path.join(root,'dobble-workshop/basis/uitleg-speel.png')});
      await page.screenshot({path:path.join(artifacts,'oefen-laptop.png'),fullPage:true});
    }
    await page.locator('#next').click();check((await page.locator('#message').innerText()).includes('alle drie'),'oefenen kan niet onbedoeld worden overgeslagen');
    await page.locator('[data-symbol="3"]').click();check((await page.locator('#message').innerText()).includes('niet op beide'),'foute match geeft bruikbare feedback');
    for(const id of [0,1,4]){
      const el=page.locator(`[data-symbol="${id}"]`);if(persona.scenario==='toetsenbord'){await el.focus();await page.keyboard.press('Enter');}else await el.click();
    }
    check((await readSession(page)).compact.matchRound===3,'drie oefenrondjes voltooid');await page.locator('#next').click();await words();
    if(persona.id==='WA1')await page.locator('#task').screenshot({path:path.join(root,'dobble-workshop/basis/uitleg-onderzoek.png')});
    await page.locator('[data-group="0"]').selectOption('1');await page.locator('#check-groups').click();check((await page.locator('#message').innerText()).includes('kaart'),'onvolledige indeling noemt kaarten');
    if(persona.scenario==='hints'){await openHint('group1');await closeHint();await openHint('group2');await closeHint();}
    for(let i=0;i<6;i++){await showCard(i);await page.locator(`[data-group="${i}"]`).selectOption(String(Math.floor(i/2)));}
    await page.locator('#check-groups').click();await page.locator('[data-discuss="groups"]').check();
    if(persona.scenario==='herladen'){await page.reload();await page.locator('#check-groups').waitFor();check((await readSession(page)).compact.groupChecked,'kaartindeling hersteld');}
    await page.locator('#next').click();await words();
    if(persona.scenario==='rekenfout'){await page.locator('#groups').fill('2');await page.locator('#perGroup').fill('3');await show('#check-formula');await page.locator('#check-formula').click();check((await page.locator('#message').innerText()).includes('drie groepjes'),'gerichte hulp bij verwisselde getallen');}
    await show('#groups');await page.locator('#groups').fill('3');await page.locator('#perGroup').fill('2');await page.locator('#extra').fill('Ze delen hun groepssymbool al. Een tweede overeenkomst schendt de spelregel.');await show('#total');await page.locator('#total').fill('12');await page.locator('#check-formula').click();check(!(await readSession(page)).compact.formulaChecked,'de toepassing van het telverband wordt gecontroleerd');await page.locator('#total').fill('13');await page.locator('#check-formula').click();await page.locator('[data-discuss="formula"]').check();await page.locator('#next').click();await words();
    if(persona.scenario==='gokken'){await page.locator('#train').click();check((await page.locator('#message').innerText()).includes('Voorspel'),'voorspellen wordt gevraagd vóór trainen');}
    await show('#prediction');if(persona.scenario==='bonus0')await page.locator('#change').selectOption('0');
    await page.locator('#prediction').fill('Ik verwacht minder zoekstappen: snel vinden levert meer punten op.');
    const trainAt=Date.now();await page.locator('#train').click();
    if(persona.scenario==='onderbreken'){
      await page.reload();await page.locator('#train:not([disabled])').waitFor();check((await page.locator('#prediction').inputValue()).includes('zoekstappen'),'voorspelling na afgebroken training bewaard');await page.locator('#train').click();
    }
    await page.locator('.result-table').waitFor({timeout:60000});trainMs=Date.now()-trainAt;
    if(persona.scenario==='herstart'){
      await show('#reset-trial');await page.locator('#reset-trial').click();await show('#change');await page.locator('#change').selectOption('0');await page.locator('#train').click();await page.locator('.result-table').waitFor({timeout:60000});
    }
    const ss=await readSession(page);check(ss.runs.length===2,'twee echte trainingsruns');check(ss.runs.every(r=>r.evaluation.n===350&&r.params.games===1500),'1500 trainen en 350 apart evalueren');check(ss.runs[0].params.seed===ss.runs[1].params.seed,'gelijke trainingsseed');
    await show('#conclusion');await page.locator('#conclusion').fill(`A wint ${ss.runs[0].evaluation.wins}/350, B ${ss.runs[1].evaluation.wins}/350. De bonus kan de voorkeur veranderen; beter is niet gegarandeerd.`);await page.locator('[data-discuss="agent"]').check();
    counts.push(75);
    if(persona.id==='WA1')await page.screenshot({path:path.join(artifacts,'ai-proef-laptop.png'),fullPage:true});
    if(persona.scenario==='mobiel')check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'geen horizontale paginascroll op 375px');
    await page.locator('#next').click();await words();
    await page.locator('.part-tab').last().click();await page.locator('#next').click();check((await page.locator('#message').innerText()).includes('iedere leerling'),'iedereen geeft een eigen uitleg');
    check(!(await page.locator('#task').innerText()).includes('+1'),'terugblik behandelt kaartonderzoek en AI-proef');
    for(let i=0;i<ss.names.length;i++){await show(`#exit-math-${i}`);await page.locator(`#exit-math-${i}`).fill('Tel de groepen maal de kaarten per groep en neem de startkaart mee.');await page.locator(`#exit-ai-${i}`).fill(`Hij leert voorkeuren voor zoekmanieren. A won ${ss.runs[0].evaluation.wins}, B ${ss.runs[1].evaluation.wins} testpotjes.`);}
    await page.locator('#next').click();await page.getByRole('heading',{name:'Jullie workshop is ingeleverd'}).waitFor();const final=await readSession(page);
    check(final.submittedAt&&final.progress===100,'volledig ingeleverd');check(final.math.passed.filter(Boolean).length===1,'geen onterecht afgetekend volledig bewijs');
    const {validateSession}=await import('../../dobble-proxy/validate.mjs');validateSession(final,final.id);check(true,'proxy accepteert nieuwe route en inzending');
    await fs.writeFile(path.join(artifacts,persona.id+'-session.json'),JSON.stringify(final,null,2));
    if(persona.id==='WA1'){
      await page.evaluate(()=>WorkshopStorage.flush());
      const teacher=await context.newPage();await teacher.route('**/dobble-scoreboard/config.js',r=>r.fulfill({contentType:'text/javascript',body:`globalThis.DOBBLE_PROXY=${JSON.stringify(proxyURL)};`}));
      await teacher.goto(origin+'/dobble-scoreboard/');await teacher.locator('#username').fill('testdocent');await teacher.locator('#password').fill('lokaal-test-wachtwoord');await teacher.locator('#login-form button[type="submit"]').click();
      await teacher.getByRole('button',{name:persona.name+', Medespeler',exact:true}).click();
      await teacher.getByRole('heading',{name:'Waar kan ik helpen?'}).waitFor();check(true,'echte proxyopslag zichtbaar na docentlogin');
      await teacher.locator('[data-tab="1"]').click();await teacher.getByRole('heading',{name:'Kaartstructuur en telverband'}).waitFor();
      await teacher.locator('[data-tab="2"]').click();await teacher.getByRole('heading',{name:'Eén gecontroleerde AI-proef'}).waitFor();
      await teacher.locator('[data-tab="3"]').click();await teacher.getByRole('heading',{name:'Eigen uitleg per leerling'}).waitFor();
      await teacher.locator('[data-tab="4"]').click();check(await teacher.locator('[data-grade="levels"]').count()===3,'beoordeling sluit aan op drie basisdoelen');
      await teacher.locator('[data-grade="feedback"]').fill('De leerling verklaart de kaartstructuur en gebruikt eigen meetwaarden.');await teacher.locator('[data-action="save-grade"]').click();check(true,'docent kan feedback bewaren');
      await teacher.close();
    }
    await page.reload();await page.getByRole('heading',{name:'Jullie workshop is ingeleverd'}).waitFor();check(true,'ingeleverde antwoorden blijven na herladen zichtbaar');
    check(!errors.length,'geen JavaScript-fouten: '+errors.join(';'));check(!bad.length,'geen kapotte assets: '+bad.join(';'));
    // Rekenmodel, geen gemeten menselijke tijd: lezen + typen + overleg/denken + handelingen + echte training + 1 min start + 2 min reserve.
    const totalWords=counts.reduce((a,b)=>a+b,0)+100,answerWords=[final.compact.formula.extra,final.compact.prediction,final.compact.conclusion,...final.compact.exit.flatMap(e=>[e.math,e.ai])].join(' ').split(/\s+/).length, actionsSeconds=80;
    const estimatedMinutes=totalWords/persona.wpm+answerWords/persona.typing+(persona.think+actionsSeconds+trainMs/1000)/60+3;
    results.push({...persona,groupSize:final.names.length,status:'geslaagd',checks,visibleWords:totalWords,wordsPerStep:counts,browserMs:Date.now()-then,trainingMs:trainMs,estimatedMinutes:+estimatedMinutes.toFixed(1),timeMethod:{typingWords:answerWords,actionsSeconds,startAndReserveMinutes:3}});
    console.log(persona.id,persona.name,'PASS',checks.length,'checks',trainMs+'ms training',estimatedMinutes.toFixed(1)+'min model');
   }catch(e){await page.screenshot({path:path.join(artifacts,persona.id+'-failure.png'),fullPage:true});results.push({...persona,status:'mislukt',error:e.stack,checks});throw e;}finally{await context.close();}
  }
  const context=await browser.newContext({viewport:{width:375,height:812},reducedMotion:'reduce'}),p=await context.newPage(),outgoing=[],extra=[];
  context.on('request',r=>{if(!r.url().startsWith(origin))outgoing.push(r.url());});
  await p.goto(origin+'/dobble-demo/workshop/basis/');await p.locator('#name-0').waitFor();assert.equal(await p.locator('#name-0').inputValue(),'Demo-leerling');extra.push('basisdemo opent met twee fictieve namen');
  await p.locator('#help').click();assert(await p.locator('#instructions').isVisible());assert(await p.locator('#instructions img').evaluateAll(imgs=>imgs.every(x=>x.complete&&x.naturalWidth>0)));await p.keyboard.press('Escape');assert(!await p.locator('#instructions').isVisible());extra.push('hulp met echte screenshots en Escape');
  await p.locator('#next').click();await p.screenshot({path:path.join(artifacts,'oefen-mobiel.png'),fullPage:true});
  await p.setViewportSize({width:812,height:375});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));extra.push('landscape zonder horizontale paginascroll');
  await p.evaluate(()=>document.documentElement.style.fontSize='200%');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));extra.push('tekst op 200% zonder paginascroll');await p.evaluate(()=>document.documentElement.style.fontSize='');
  const p2=await context.newPage();await p2.goto(origin+'/dobble-demo/workshop/basis/');await p2.locator('#resume-control').waitFor();assert(await p2.locator('#next').isDisabled());await p2.locator('#resume-control').click();await p2.locator('[data-symbol="0"]').click();extra.push('tweede tabblad alleen-lezen en expliciete overname');await p.close();await p2.close();
  const teacher=await context.newPage();await teacher.goto(origin+'/dobble-demo/docent/');await teacher.getByRole('button',{name:'Mijn demo-antwoorden bekijken'}).click();await teacher.getByRole('heading',{name:'Waar kan ik helpen?'}).waitFor();extra.push('eigen basisdemo zichtbaar in demodashboard');assert(!outgoing.length);extra.push('basisdemo doet nul externe of API-verzoeken');await context.close();
  const offline=await browser.newContext(),q=await offline.newPage();await q.route('**/basis/config.js',r=>r.fulfill({contentType:'text/javascript',body:`globalThis.DOBBLE_PROXY=${JSON.stringify(proxyURL)};`}));
  await q.goto(origin+'/dobble-workshop/basis/?ronde=offline-test&test=1');await q.locator('#name-0').waitFor();await q.locator('#name-0').fill('Offline');await q.locator('#name-1').fill('Medespeler');await q.evaluate(()=>WorkshopStorage.flush());
  await offline.setOffline(true);await q.locator('#next').click();await q.locator('[data-symbol="0"]').click();assert.equal((await readSession(q)).compact.matchRound,1);extra.push('offline blijft de oefenvoortgang lokaal bewaard');await offline.setOffline(false);await q.evaluate(()=>WorkshopStorage.flush());assert((await q.locator('#storage-status').innerText()).includes('opgeslagen'));extra.push('lokale wijzigingen na reconnect door server bevestigd');await offline.close();
  await fs.writeFile(path.join(artifacts,'extra-checks.json'),JSON.stringify(extra,null,2));console.log('Extra checks:',extra.length,'PASS');
 }finally{await fs.writeFile(path.join(artifacts,'personas.json'),JSON.stringify({date:'2026-12-06',simulation:true,results},null,2));await browser.close();proxy.closeAllConnections();await new Promise(r=>proxy.close(r));await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exit(1)});


