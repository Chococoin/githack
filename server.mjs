// GitHack - Local dev server with token proxy
// Usage: node server.mjs
// Reads GITHUB_TOKEN from .env and proxies GraphQL requests

import { createServer } from 'http';
import { readFileSync, existsSync } from 'fs';
import { join, extname } from 'path';

// Load token from .env
let GITHUB_TOKEN = process.env.GITHUB_TOKEN || '';
if (!GITHUB_TOKEN && existsSync('.env')) {
  const env = readFileSync('.env', 'utf8');
  const match = env.match(/GITHUB_TOKEN=(.+)/);
  if (match) GITHUB_TOKEN = match[1].trim();
}

if (!GITHUB_TOKEN) {
  console.error('No GITHUB_TOKEN found. Set it in .env');
  process.exit(1);
}

const MIME = {
  '.html': 'text/html', '.js': 'application/javascript', '.mjs': 'application/javascript',
  '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml',
};

const PORT = 3333;
const ROOT = process.cwd();

const server = createServer(async (req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  // Proxy endpoint for GitHub GraphQL
  if (req.method === 'POST' && req.url === '/api/graphql') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      try {
        const ghRes = await fetch('https://api.github.com/graphql', {
          method: 'POST',
          headers: {
            Authorization: `bearer ${GITHUB_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body,
        });
        const data = await ghRes.text();
        res.writeHead(ghRes.status, { 'Content-Type': 'application/json' });
        res.end(data);
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // Token check endpoint
  if (req.method === 'GET' && req.url === '/api/token-status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ hasToken: true, prefix: GITHUB_TOKEN.slice(0, 10) + '...' }));
    return;
  }

  // Static files
  let filePath = join(ROOT, req.url === '/' ? '/graph.html' : req.url);
  if (!existsSync(filePath)) { res.writeHead(404); res.end('Not found'); return; }

  const ext = extname(filePath);
  const mime = MIME[ext] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': mime });
  res.end(readFileSync(filePath));
});

server.listen(PORT, () => {
  console.log(`\n  GitHack server running at http://localhost:${PORT}`);
  console.log(`  Token loaded: ${GITHUB_TOKEN.slice(0, 14)}...`);
  console.log(`  GraphQL proxy: http://localhost:${PORT}/api/graphql\n`);
});
