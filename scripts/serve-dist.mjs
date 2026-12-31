/**
 * Minimal production-like static server for the built site.
 * Applies the rules in public/_headers so tests check real security and
 * caching headers. Not meant for public hosting.
 *
 * Usage: node scripts/serve-dist.mjs [port]
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const distDir = path.join(root, 'dist');
const headersFile = path.join(root, 'public', '_headers');
const port = Number(process.argv[2] || process.env.PORT || 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function parseHeaders() {
  const rules = [];
  if (!fs.existsSync(headersFile)) return rules;
  let current = null;
  for (const line of fs.readFileSync(headersFile, 'utf8').split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      current = { pattern: line.trim(), headers: {} };
      rules.push(current);
      continue;
    }
    const idx = line.indexOf(':');
    if (current && idx > 0) {
      current.headers[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
    }
  }
  return rules;
}

const RULES = parseHeaders();

function headerMatches(pattern, urlPath) {
  if (pattern === '/*') return true;
  if (pattern.endsWith('*')) return urlPath.startsWith(pattern.slice(0, -1));
  return pattern === urlPath;
}

function headersFor(urlPath) {
  const out = {};
  for (const rule of RULES) {
    if (headerMatches(rule.pattern, urlPath)) Object.assign(out, rule.headers);
  }
  return out;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  let urlPath = decodeURIComponent(url.pathname);
  if (urlPath.endsWith('/')) urlPath += 'index.html';

  let filePath = path.join(distDir, urlPath);
  if (!filePath.startsWith(distDir)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    const ext = path.extname(urlPath);
    if (!ext) {
      filePath = path.join(distDir, 'index.html');
    } else {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }
  }

  const type = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
  const headers = {
    ...headersFor(urlPath === '/index.html' || urlPath === '/' ? '/index.html' : urlPath),
    'Content-Type': type,
  };
  // Also apply /* headers to index.html
  Object.assign(headers, headersFor('/*'), headers);
  res.writeHead(200, headers);
  fs.createReadStream(filePath).pipe(res);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Serving dist at http://127.0.0.1:${port}/`);
});
