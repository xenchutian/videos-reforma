// usage: node render.js out.mp4 t0 t1 [fps] [stillTimes...]
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const { spawn } = require('child_process');
const fs = require('fs');
(async () => {
  const [out, a, b, fpsArg, ...stills] = process.argv.slice(2);
  const fps = +(fpsArg || 30), t0 = +a, t1 = +b;
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome',
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
  const page = await browser.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: +(process.env.DSF || 1) });
  page.on('console', m => { if (m.type() === 'error') console.error('PAGE', m.text()); });
  page.on('pageerror', e => console.error('PAGEERR', e.message));
  await page.goto('http://127.0.0.1:8765/' + (process.env.PAGE || 'index.html'));
  await page.waitForFunction('window.ready === true && typeof window.renderAt === "function"', null, { timeout: 60000 });
  const el = await page.$('#wrap');
  if (out === 'stills') {
    for (const s of stills) { await page.evaluate(t => window.renderAt(t), +s);
      await el.screenshot({ path: `stills/f_${s}.jpg`, type: 'jpeg', quality: 92 }); console.log('still', s); }
    await browser.close(); return;
  }
  const tmp = out.replace(/\.mp4$/, '.part.mp4');
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps), tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round((t1 - t0) * fps); const st = Date.now();
  for (let i = 0; i < n; i++) {
    const t = t0 + i / fps;
    await page.evaluate(t => window.renderAt(t), t);
    const buf = await el.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 60 === 0) console.log(`frame ${i}/${n} ${((Date.now() - st) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  const code = await new Promise(r => ff.on('close', r));
  await browser.close();
  if (code === 0) { fs.renameSync(tmp, out); console.log('done', out); } else { console.error('ffmpeg failed', code); process.exit(1); }
})();
