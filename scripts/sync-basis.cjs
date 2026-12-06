/* Houd de zelfstandige opmaak en de demokopie gelijk aan de workshopbron. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const basis = path.join(root, 'basis');
const demo = path.join(root, '../dobble-demo/workshop/basis');
const css = fs.readFileSync(path.join(basis, 'basis.css'), 'utf8');
let html = fs.readFileSync(path.join(basis, 'index.html'), 'utf8');
const style = '<style id="basis-styles">\n' + css + '\n</style>';
html = html.includes('id="basis-styles"')
  ? html.replace(/<style id="basis-styles">[\s\S]*?<\/style>/, () => style)
  : html.replace('<link rel="stylesheet" href="basis.css">', () => style);
html = html.replace(/src="basis\.js(?:\?[^"]*)?"/, 'src="basis.js?v=20261206-r3"');
html = html.replace(/<html lang="nl"(?: data-release="[^"]*")?>/, '<html lang="nl" data-release="20261206-r3">');
fs.writeFileSync(path.join(basis, 'index.html'), html);
if (fs.existsSync(demo)) {
  for (const file of ['basis.js', 'layout.js', 'basis.css', 'uitleg-speel.png', 'uitleg-onderzoek.png'])
    fs.copyFileSync(path.join(basis, file), path.join(demo, file));
  const demoHTML = html.replace('src="../storage.js"', 'src="storage.js"')
    .replace('class="brand" href="../"', 'class="brand" href="../../"');
  fs.writeFileSync(path.join(demo, 'index.html'), demoHTML);
}
console.log('Basisopmaak ingebed; leerlingroute en demokopie gesynchroniseerd.');
