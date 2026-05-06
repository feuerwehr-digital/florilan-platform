import https from 'https';
import fs from 'fs';
https.get('https://de.wikipedia.org/wiki/Dienstgrade_der_Feuerwehr_in_Bayern', {
  headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    fs.writeFileSync('wiki_dump.html', data);
    console.log("Wrote wiki_dump.html");
  });
});
