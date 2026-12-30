// Liefert die Boßel-App im lokalen Netz aus. Start: node server.js
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PORT = Number(process.env.PORT) || 8080;
const DIR = path.join(__dirname, 'docs');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

http.createServer((req, res) => {
  const name = req.url.split('?')[0].slice(1) || 'index.html';
  // Nur Dateien direkt aus docs/, keine Unterordner
  if (!/^[\w-]+\.\w+$/.test(name)) { res.writeHead(404); return res.end(); }
  fs.readFile(path.join(DIR, name), (err, data) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(name)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}).listen(PORT, '0.0.0.0', () => {
  console.log('\nBoßel-App läuft. Am Handy (gleiches WLAN) öffnen:\n');
  for (const list of Object.values(os.networkInterfaces()))
    for (const a of list) if (a.family === 'IPv4' && !a.internal) console.log(`  http://${a.address}:${PORT}`);
  console.log('\nBeenden mit Ctrl+C\n');
}).on('error', e => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} ist belegt. Läuft die App schon?` : e.message);
  process.exit(1);
});
