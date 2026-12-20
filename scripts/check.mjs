import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const readme=readFileSync('README.md','utf8');
const images=[...readme.matchAll(/(?:src|srcset)="([^"]+)"/g)];
assert.equal(images.length,66);
for(const [,path] of images){
  assert.match(path,/^\.\/assets\/ember\/[\w-]+\.svg$/);
  const svg=readFileSync(path,'utf8');
  assert.match(svg,/^<svg[\s\S]+<\/svg>$/);
  assert.doesNotMatch(svg,/undefined|NaN|<script/i);
}
const links=[...readme.matchAll(/href="([^"]+)"/g)];
assert.ok(links.length>=25);
for(const [,href] of links) assert.ok(['https:', 'mailto:'].includes(new URL(href).protocol));
console.log(images.length,'assets and',links.length,'link targets checked');
