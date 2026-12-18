import fs from 'node:fs';
import { extname } from 'node:path';

const types = { '.webp': 'image/webp', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg' };
const entries = {};
const text = name => fs.readFileSync('dist/' + name, 'utf8');
for (const dir of ['models','textures']) {
  for (const file of fs.readdirSync('dist/' + dir,{recursive:true})) {
    const key = dir + '/' + file.replaceAll('\\','/');
    if (!fs.statSync('dist/' + key).isFile()) continue;
    const type = types[extname(key)];
    if (!type) throw new Error('Unknown asset format ' + key);
    entries[key] = [type, fs.readFileSync('dist/' + key).toString('base64')];
  }
}
const doc = text('index.html');
const jsTag = doc.match(/<script type="module"[^>]* src="([^"]+)"><\/script>/);
const cssTag = doc.match(/<link rel="stylesheet"[^>]* href="([^"]+)">/);
const license = '\n' + text('LICENSE.txt') + '\n' + text('THREE-LICENSE.txt') + '\n';
const packed = doc.replace(jsTag[0], '').replace(cssTag[0], () => '<style>' + text(cssTag[1]) + '</style>')
  .replace('</body>', () => '<!--' + license + '-->\n<script type="application/json" id="paper-assets">' + JSON.stringify(entries)
     + '</script>\n<script type="module">' + text(jsTag[1]).replace(/<\/script>/gi,'<\\/script>') + '</script>\n</body>');
fs.writeFileSync('dist/Papertrails.html', packed);
console.log('Offline copy ready with ' + Object.keys(entries).length + ' assets.');

