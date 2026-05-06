import fs from 'fs';
const html = fs.readFileSync('wiki_dump.html', 'utf-8');
const tds = html.match(/<td>(.*?)<\/td>/g);
if(tds) {
  const texts = tds.map(t => t.replace(/<.*?>/g, '').trim()).filter(t => t && t.length > 2);
  console.dir(texts, {maxArrayLength: null});
}
