/* De oorspronkelijke lesmotor is de bron van beide onderzoeksroutes. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const release = '20261206-r4';
const demo = path.join(root, '../dobble-demo/workshop');
for (const target of [root, demo]) {
  if (!fs.existsSync(target)) continue;
  const dir = path.join(target, 'basis');
  fs.mkdirSync(dir, {recursive:true});
  for (const file of ['restored.js','restored.css','agent-fit.css','agent-ui.js'])
    if (target !== root) fs.copyFileSync(path.join(root,'basis',file),path.join(dir,file));
  fs.copyFileSync(path.join(root,'storage.js'),path.join(dir,'storage.js'));
  fs.copyFileSync(path.join(root,'workshop.js'),path.join(dir,'lesson.js'));
  fs.copyFileSync(path.join(root,'team.js'),path.join(dir,'team.js'));
  let html = fs.readFileSync(path.join(root,'index.html'),'utf8');
  html = html.replace('<head>', `<head>\n    <base href="../">`)
    .replace('<html lang="nl">', `<html lang="nl" data-release="${release}">`)
    .replace(/    <style>[\s\S]*?<\/style>/, '')
    .replace('<script defer src="./config.js"></script>', `<script defer src="./config.js"></script>\n    <script defer src="./basis/route-config.js?v=${release}"></script>\n    <link rel="stylesheet" href="./basis/restored.css?v=${release}">`)
    .replace('src="./storage.js"','src="./basis/storage.js"')
    .replace('src="./team.js"','src="./basis/team.js"')
    .replace('<script defer src="./workshop.js"></script>', `<script defer src="./basis/restored.js?v=${release}"></script>\n    <script defer src="./basis/lesson.js?v=${release}"></script>`)
    .replace(/<p style="font-size:1.15rem;[\s\S]*?<button id="start" type="button">/, `<p>Speel eerst een rondje. Onderzoek daarna de wiskunde achter de kaarten en leer een agent zoeken met je eigen beloningsregels.</p><p class="start-note">Samen op één laptop. Met hints, een blokkeneditor en Python-stijl voor wie verder wil.</p><button id="start" type="button">`)
    .replace(/Uitgebreide route · extra lestijd|Eerdere leerlingroute/, 'Open jullie onderzoek');
  html=html.replace(/(src|href)="(\.\/[^"?]+\.(?:js|css))"/g,(_,attr,file)=>`${attr}="${file}?v=${release}"`);
  fs.writeFileSync(path.join(dir,'index.html'),html);
  fs.writeFileSync(path.join(dir,'route-config.js'), `globalThis.DOBBLE_SHARED_LAPTOP = true;\n${target===demo?"globalThis.DOBBLE_PROXY = '';\nglobalThis.DOBBLE_BASIS_DEMO = true;\n":''}`);
  if (target === demo) {
    for (const f of ['math.js','math.css','protocol.js','analytics.js','evidence.js','research.js','reference.css','workshop.css'])
      fs.copyFileSync(path.join(root,f),path.join(target,f));
    for (const f of ['index.html','app.js','style.css','tour.js','core.js','trainer.js','symbols.js'])
      fs.copyFileSync(path.join(root,'agent',f),path.join(target,'agent',f));
  }
}
console.log('Oorspronkelijke lesmotor en agent gesynchroniseerd met onderzoek en demo.');
