/* Werkelijke CSS-vensters, zonder fullscreen. Kunstmatig gezette antwoordstatus
   dient uitsluitend voor scherminspectie, niet voor inhoudelijke beoordeling. */
const http=require('node:http'),fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
let chromium;try{({chromium}=require('playwright'));}catch{({chromium}=require('../../.tools/ui-review/node_modules/playwright'));}
const root=path.resolve(__dirname,'../..'),out=path.join(__dirname,'../test-results/research-layout');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png'};
(async()=>{
 await fs.mkdir(out,{recursive:true});
 const server=http.createServer(async(req,res)=>{try{let n=decodeURIComponent(new URL(req.url,'http://local').pathname);if(n.endsWith('/'))n+='index.html';const file=path.resolve(root,'.'+n);if(!file.startsWith(root+path.sep)||!/^dobble-(workshop|demo)[/\\]/.test(path.relative(root,file))||!types[path.extname(file)])throw Error();res.writeHead(200,{'Content-Type':types[path.extname(file)]});res.end(await fs.readFile(file));}catch{res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']}),results=[];
 try{
 for(const [w,h] of process.env.LAYOUT_SMOKE?[[1280,630]]:[[1280,630],[1366,600],[1440,760],[1920,940],[2560,1300],[1024,600],[390,844]]){
  const c=await browser.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'}),p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const record=async(label,agent=false)=>{
   const v=await p.evaluate(()=>{const e=document.querySelector('#slide');return {document:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],slide:[e.clientHeight,e.scrollHeight],footer:document.querySelector('.nav').getBoundingClientRect().bottom};});
   results.push({width:w,height:h,label,...v});
   assert(v.document[0]<=w,w+' '+label+' horizontale paginascroll');
   if(w>=1000){assert(v.document[1]<=h,w+' '+label+' verticale paginascroll');assert(v.footer<=h,w+' '+label+' actieknop buiten venster');
    if(!agent&&v.slide[1]>v.slide[0]+2){await p.screenshot({path:path.join(out,'overflow-'+w+'.png')});throw Error(w+'x'+h+' '+label+' binnenpagina '+JSON.stringify(v.slide));}
   }
  };
  await p.goto(origin+'/dobble-demo/workshop/basis/');await p.locator('#start').click();await p.locator('#name-0').fill('Leerling');await p.locator('#name-1').fill('Medespeler');await record('kennismaken');await p.locator('#next').click();
  for(const i of [0,1])await p.locator(`[data-choice="${i}"]`).last().click();await p.locator('#next').click();await p.locator('[data-choice="python"]').last().click();await p.locator('#next').click();await record('oefenrondje');
  if(w===1280)await p.screenshot({path:path.join(out,'oefenrondje.png')});
  await p.evaluate(()=>{const s=DobbleLesson.session;s.research={version:2,drafts:{practiceSeen:true},trainingAttempts:[]};});
  for(const i of [3,4,5,6,7,8,9,10,11,12,13,14,15,16]){
   await p.evaluate(i=>DobbleLesson.go(i),i);
   if(i===7){for(let j=0;j<15;j++){await record('bewijsstap '+j);if(j<14)await p.locator('#next').click();}}
   else if(i===8){await p.locator('[data-ma="trial"][data-i="new"]').click();for(const n of ['Onderzoek kaart A','Controleer de overlap','Je redenering afmaken']){await p.getByRole('button',{name:n,exact:true}).click();await record(n);}}
   else if(i===11){for(const n of ['Groepen','Grens per groep','Totaal bewijzen']){await p.getByRole('button',{name:n,exact:true}).click();await record('bewijs '+n);}}
   else if(i===16){for(const n of ['Metingen vergelijken','Beloningskeuze','Winkans en zoekstappen','Wat is geleerd?']){await p.getByRole('button',{name:n,exact:true}).click();await record(n);}}
   else if(i>=13&&i<=15){
    const a=p.frameLocator('#agent');await a.locator('main').waitFor();await record('agent '+i,true);
    if(i!==13&&w>=1000){const box=await a.locator('main').evaluate(e=>({h:e.clientHeight,scroll:e.scrollHeight}));results.push({width:w,height:h,label:'agent '+i,editor:box});if(box.scroll>box.h+2){await p.screenshot({path:path.join(out,'editor-overflow-'+w+'.png')});throw Error(w+' agent '+i+' '+JSON.stringify(box));}}
    if(i===13){
     for(const mode of ['blocksMode','codeMode']){await a.locator('#'+mode).click();await p.waitForTimeout(60);const box=await a.locator('main').evaluate(e=>({h:e.clientHeight,scroll:e.scrollHeight}));results.push({width:w,height:h,label:mode,editor:box});if(w>=1000&&box.scroll>box.h+2){await p.screenshot({path:path.join(out,'editor-overflow-'+w+'.png')});throw Error(w+' '+mode+' editor '+JSON.stringify(box));}}
    }
   }else await record('pagina '+i);
   if(w===1280&&[5,7,11,12,13,14,16].includes(i))await p.screenshot({path:path.join(out,'pagina-'+i+'.png')});
  }
  assert.deepEqual(errors,[]);await c.close();console.log(w+'x'+h+' schermen gecontroleerd');
 }
 await fs.writeFile(path.join(out,'results.json'),JSON.stringify(results,null,2));
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exit(1)});
