/**
 * Prints /resume/ to public/resume.pdf with the Chrome or Chromium on this
 * computer. Run `npm run resume:pdf` after changing src/data/resume.ts.
 * Set CHROME to the browser's path if it isn't found.
 */
import { spawn, spawnSync } from 'node:child_process';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';

const chrome = [
  process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p));
if (!chrome) throw new Error('Chrome not found. Set the CHROME environment variable to its path.');

if (spawnSync('npm run build', { stdio: 'inherit', shell: true }).status !== 0) process.exit(1);

const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = createServer((req, res) => {
  let file = join('dist', decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
});
server.listen(0, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${server.address().port}/resume/`;
  const args = ['--headless', '--no-pdf-header-footer', '--virtual-time-budget=4000', '--print-to-pdf=public/resume.pdf'];
  if (process.getuid?.() === 0) args.push('--no-sandbox');
  spawn(chrome, [...args, url], { stdio: 'ignore' }).on('exit', (code) => {
    server.close();
    if (code) process.exit(code);
    console.log('Wrote public/resume.pdf');
  });
});
