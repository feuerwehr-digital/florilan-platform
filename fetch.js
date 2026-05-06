const https = require('https');
https.get('https://de.wikipedia.org/wiki/Dienstgrade_der_Feuerwehr_in_Bayern', {
  headers: { 'User-Agent': 'Mozilla/5.0' }
}, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const matches = data.match(/<span class="mw-headline" id=".*?">(.*?)<\/span>/g);
    if(matches) console.log(matches.join('\n'));
    
    // Also look for specific tables
    const items = data.match(/<td>(Feuerwehr.*?)<\/td>|<td>(Löschmeister.*?)<\/td>|<td>(Brandmeister.*?)<\/td>|<td>(Kreis.*?)<\/td>|<td>(Haupt.*?)<\/td>|<td>(Ober.*?)<\/td>/g);
    if(items) console.log(items.filter((v,i,a)=>a.indexOf(v)===i).join('\n'));
  });
});
