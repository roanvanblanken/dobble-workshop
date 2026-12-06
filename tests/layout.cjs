/* Controle van werkelijk beschikbare CSS-ruimte; geen fullscreen en geen schoolopslag. */
const http=require('node:http'), fs=require('node:fs/promises'), path=require('node:path'), assert=require('node:assert/strict');
let chromium; try {({chromium}=require('playwright'));} catch {({chromium}=require('../../.tools/ui-review/node_modules/playwright'));}
const root=path.resolve(__dirname,'../..'), output=path.join(__dirname,'../test-results/layout');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png'};
(async()=>{
 await fs.mkdir(output,{recursive:true});
 const server=http.createServer(async(req,res)=>{try{let n=decodeURIComponent(new URL(req.url,'http://local').pathname);if(n.endsWith('/'))n+='index.html';const file=path.resolve(root,'.'+n);if(!file.startsWith(root+path.sep)||!/^dobble-(workshop|demo|scoreboard)[/\\]/.test(path.relative(root,file)))throw Error();const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(data);}catch{res.writeHead(404);res.end('Niet gevonden');}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({channel:'chrome',headless:true}), results=[];
 const sizes=process.env.LAYOUT_SMALL?[[1024,600,1],[375,812,1]]:process.env.LAYOUT_SMOKE?[[1280,630,1.5]]:[[1280,630,1.5],[1366,600,1],[1440,760,1],[1920,940,1],[2560,1300,1],[1024,600,1],[375,812,1]];
 try{
 for(const [width,height,scale] of sizes){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:scale,reducedMotion:'reduce'}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(10000);
  const url=origin+'/dobble-workshop/basis/?test=1&ronde=layout';await page.goto(url);await page.locator('#name-0').waitFor();
  const entry=await page.evaluate(()=>JSON.parse(localStorage.getItem(WorkshopStorage.key)));
  async function seed(step,edition=2,done=false){
   const next=structuredClone(entry),s=next.session,c=s.compact;
   s.names=['Bert','Ernie','Noor','Sam'];s.informatics=[null,null,null,null];s.page=step===6?17:step;s.furthest=s.page;s.progress=Math.round(step/6*100);s.submittedAt=step===6?new Date().toISOString():null;
   c.step=step;c.matchRound=3;c.groups={0:'0',1:'0',2:'1',3:'1',4:'2',5:'2'};c.groupChecked=done;c.formulaChecked=done;c.formula={groups:'3',perGroup:'2',total:'13',extra:'Twee kaarten in dezelfde groep delen hun groepssymbool al.'};c.discussed={groups:done,formula:done,agent:done};c.exit=s.names.map(()=>({math:'Ik tel de groepen en het aantal kaarten per groep.',ai:'De agent leert een voorkeur voor vaste zoekmanieren.',feedback:''}));
   if(edition===1){delete c.edition;delete c.formula.total;}
   if(step===4&&done||step===6)s.runs=[0,1].map(i=>({id:'model-'+i,params:{rules:[{id:'quick',points:i?6:2}]},evaluation:{rate:i?.62:.59,wins:i?217:206,avgSteps:2.37}}));
   await page.evaluate(next=>localStorage.setItem(WorkshopStorage.key,JSON.stringify(next)),next);await page.reload();await page.locator('#task h1').waitFor();
  }
  async function check(name){
   const report=await page.evaluate(()=>{
    const root=document.documentElement;
    const body=document.querySelector('.task-body').getBoundingClientRect();
    const visible=[...document.querySelectorAll('#task input,#task textarea,#task select,#task .screen-page p,#task .screen-page h2,#task .screen-page .dobble-card,.navigation button,.top button,#guide .role')].filter(el=>el.getClientRects().length&&!el.closest('dialog:not([open])'));
    const outside=visible.filter(el=>{const r=el.getBoundingClientRect();return r.top<-.5||r.bottom>innerHeight+.5||r.left<-.5||r.right>innerWidth+.5;}).map(el=>({tag:el.tagName,id:el.id,cls:el.className,text:el.textContent.slice(0,60),box:JSON.stringify(el.getBoundingClientRect())}));
    const overlaps=visible.filter(el=>el.closest('.screen-page')).filter(el=>{const r=el.getBoundingClientRect();return r.top<body.top-1||r.bottom>body.bottom+1;}).map(el=>el.id||el.className||el.tagName);
    return {width:innerWidth,height:innerHeight,pageHeight:root.scrollHeight,pageWidth:root.scrollWidth,outside,overlaps,bodyHeight:body.height,font:parseFloat(getComputedStyle(document.querySelector('.lead')||document.body).fontSize)};
   });
   results.push({name,width,height,...report});
   if(report.pageHeight>report.height+1||report.pageWidth>report.width+1||report.outside.length||report.overlaps.length){await page.screenshot({path:path.join(output,`${width}x${height}-${name}-failure.png`),fullPage:true});throw Error(name+' '+JSON.stringify(report));}
  }
  for(const [step,edition,done] of [[0,2,false],[1,2,false],[2,2,false],[2,2,true],[3,2,false],[3,2,true],[3,1,false],[4,2,false],[4,2,true],[5,2,false],[6,2,true]]){
   await seed(step,edition,done);await check(`stage${step}-e${edition}-${done}`);
   if(width===1280&&[0,1,2,3,4,5].includes(step))await page.screenshot({path:path.join(output,`laptop-stage${step}-e${edition}-${done}.png`)});
   const tabs=await page.locator('.part-tab').count();
   for(let i=1;i<tabs;i++){await page.locator('.part-tab').nth(i).click();await check(`stage${step}-e${edition}-${done}-part${i}`);if(width===1280&&step===3)await page.screenshot({path:path.join(output,`laptop-telverband-e${edition}-part${i}.png`)});}
   if([0,3,4,5].includes(step)&&await page.locator('#layout-hints').count()){
    await page.locator('#layout-hints').click();const labels=await page.locator('.context-dialog[open] > .context-content > button:not(#reset-trial)').allTextContents();await page.keyboard.press('Escape');
    for(const label of labels){await page.locator('#layout-hints').click();await page.getByRole('button',{name:label,exact:true}).click();assert(await page.locator('dialog[open]').evaluate(d=>d.scrollHeight<=d.clientHeight+1),`Hulpvenster ${label} moet passen op ${width}x${height}`);await page.keyboard.press('Escape');}
   }
  }
  await seed(3,2,false);await page.locator('#groups').fill('2');await page.locator('.part-tab').last().click();await page.locator('#check-formula').click();await check('telverband-foutmelding');
  await page.locator('#layout-hints').click();await page.getByRole('button',{name:'Denk aan de spelregel',exact:true}).click();
  assert(await page.locator('dialog[open]').evaluate(d=>d.scrollHeight<=d.clientHeight+1),'Hintvenster moet zonder scrollen passen');await page.keyboard.press('Escape');
  await page.locator('#help').click();assert(await page.locator('#instructions').evaluate(d=>d.scrollHeight<=d.clientHeight+1),'Instructie moet zonder scrollen passen');await page.keyboard.press('Escape');
  if(width===1280){await page.setViewportSize({width:1920,height:940});await page.waitForTimeout(200);assert.equal(await page.locator('#groups').inputValue(),'2');await check('venster-vergroten');await page.setViewportSize({width,height});await page.waitForTimeout(200);assert.equal(await page.locator('#groups').inputValue(),'2');await check('venster-terug-naar-laptop');}
  assert.deepEqual(errors,[],'Browserfouten');console.log(`${width}x${height}: alle schermen en deelstappen passen`);await context.close();
 }
 }finally{await fs.writeFile(path.join(output,'report.json'),JSON.stringify(results,null,2));await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exit(1)});
