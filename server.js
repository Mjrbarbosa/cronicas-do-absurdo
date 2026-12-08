const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = 3000;
const ROOT = __dirname;
const RANKING_FILE = path.join(ROOT, 'ranking.json');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function readRanking() {
  try {
    if (!fs.existsSync(RANKING_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(RANKING_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function writeRanking(list) {
  try {
    fs.writeFileSync(RANKING_FILE, JSON.stringify(list, null, 2), 'utf8');
  } catch (e) {
    // noop
  }
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  // API de Ranking compartilhado na rede Wi-Fi
  if (urlPath === '/api/ranking') {
    if (req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(readRanking()));
      return;
    }
    if (req.method === 'POST') {
      let body = '';
      req.on('data', chunk => {
        body += chunk;
        if (body.length > 100000) req.destroy();
      });
      req.on('end', () => {
        try {
          const incoming = JSON.parse(body || '{}');
          if (!incoming.familyName) {
            res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ error: 'familyName obrigatório' }));
            return;
          }
          const list = readRanking();
          const key = String(incoming.familyName).trim().toLowerCase();
          const idx = list.findIndex(item => String(item.familyName).trim().toLowerCase() === key);
          const entry = {
            familyName: String(incoming.familyName).trim(),
            deaths: Number(incoming.deaths) || 0,
            ordinaryFamilySize: Number(incoming.ordinaryFamilySize) || 0,
            maxGeneration: Number(incoming.maxGeneration) || 1,
            totalMembers: Number(incoming.totalMembers) || 1,
            lastDeathCause: incoming.lastDeathCause || '',
            updatedAt: new Date().toLocaleString('pt-BR')
          };
          if (idx >= 0) {
            list[idx] = {
              familyName: entry.familyName,
              deaths: Math.max(list[idx].deaths || 0, entry.deaths),
              ordinaryFamilySize: Math.max(list[idx].ordinaryFamilySize || 0, entry.ordinaryFamilySize),
              maxGeneration: Math.max(list[idx].maxGeneration || 1, entry.maxGeneration),
              totalMembers: Math.max(list[idx].totalMembers || 1, entry.totalMembers),
              lastDeathCause: entry.lastDeathCause || list[idx].lastDeathCause || '',
              updatedAt: entry.updatedAt
            };
          } else {
            list.push(entry);
          }
          writeRanking(list);
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify(list));
        } catch (e) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'JSON inválido' }));
        }
      });
      return;
    }
  }

  const relPath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const fullPath = path.normalize(path.join(ROOT, relPath));

  if (!fullPath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Acesso negado');
    return;
  }

  fs.readFile(fullPath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Arquivo não encontrado');
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor rodando localmente em: http://localhost:${PORT}`);
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`Link na rede Wi-Fi (${name}): http://${net.address}:${PORT}`);
      }
    }
  }
});
