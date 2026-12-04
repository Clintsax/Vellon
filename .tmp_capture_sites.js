const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const sites = [
  { key: 'winnersmedicare', url: 'https://winnersmedicare.com/' }
];

const port = 9800 + Math.floor(Math.random() * 120);
const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vellon-site-shots-'));
const chrome = spawn(chromePath, [
  `--remote-debugging-port=${port}`, '--headless=new', '--disable-gpu', '--hide-scrollbars',
  '--no-first-run', '--ignore-certificate-errors', `--user-data-dir=${userDir}`, 'about:blank'
], { stdio: 'ignore' });
const wait = ms => new Promise(r => setTimeout(r, ms));
async function getTarget() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find(t => t.type === 'page');
      if (page) return page;
    } catch {}
    await wait(100);
  }
  throw new Error('Chrome target unavailable');
}
(async()=>{
  const page = await getTarget();
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map();
  ws.onmessage = e => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  };
  const send = (method, params={}) => new Promise(resolve => {
    const callId = ++id;
    pending.set(callId, resolve);
    ws.send(JSON.stringify({ id: callId, method, params }));
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  for (const site of sites) {
    await send('Page.navigate', { url: site.url });
    await wait(13500);
    if (site.close) {
      await send('Runtime.evaluate', { expression: `document.querySelector('${site.close}')?.click()` });
      await wait(700);
    }
    if (site.key === 'xiomin') {
      await send('Runtime.evaluate', { expression: `document.querySelector('.typewriter') && (document.querySelector('.typewriter').textContent = 'earn real returns.')` });
      await wait(250);
    }
    if (site.key === 'heartafrika') {
      await send('Runtime.evaluate', { expression: `document.querySelectorAll('[data-aos]').forEach(el => { el.style.opacity = '1'; el.style.transform = 'none'; el.style.visibility = 'visible'; })` });
      await wait(500);
    }
    if (site.key === 'winnersmedicare') {
      await send('Runtime.evaluate', { expression: `(() => { const slide = document.querySelector('a[x-show="i === 0"]'); if (slide) { slide.style.display = 'block'; slide.style.opacity = '1'; slide.style.visibility = 'visible'; } document.querySelectorAll('a[x-show="i === 0"] img').forEach(img => { img.style.opacity = '1'; img.style.visibility = 'visible'; }); })()` });
      await wait(1200);
    }
    const evalRes = await send('Runtime.evaluate', { expression: '({title:document.title,url:location.href,text:document.body?.innerText?.slice(0,160)})', returnByValue: true });
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    if (shot.result?.data) fs.writeFileSync(`.tmp_shots/${site.key}.png`, Buffer.from(shot.result.data, 'base64'));
    console.log(site.key, JSON.stringify(evalRes.result?.result?.value));
  }
  ws.close();
  chrome.kill();
  await wait(400);
  try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {}
})().catch(async err => { console.error(err); chrome.kill(); process.exitCode = 1; });
