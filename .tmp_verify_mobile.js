const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const port = 10100 + Math.floor(Math.random() * 100);
const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vellon-mobile-verify-'));
const chrome = spawn(chromePath, [`--remote-debugging-port=${port}`, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', `--user-data-dir=${userDir}`, 'about:blank'], { stdio: 'ignore' });
const wait = ms => new Promise(r => setTimeout(r, ms));
async function target() {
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
  const page = await target();
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map();
  const events = [];
  ws.onmessage = e => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    if (msg.method === 'Runtime.consoleAPICalled' || msg.method === 'Runtime.exceptionThrown') events.push(msg.method);
  };
  const send = (method, params={}) => new Promise(resolve => {
    const callId = ++id;
    pending.set(callId, resolve);
    ws.send(JSON.stringify({ id: callId, method, params }));
  });
  const evaluate = async expression => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 900, deviceScaleFactor: 1, mobile: true });
  await send('Page.navigate', { url: 'http://127.0.0.1:4173/#contact' });
  await wait(3600);
  const metrics = await evaluate(`(()=>{
    const section=document.querySelector('#page-contact .section-dark');
    const select=document.getElementById('siteTypeContact');
    select.focus();
    const rect=section.getBoundingClientRect();
    return {
      active:document.querySelector('.page-active')?.id,
      width:document.documentElement.scrollWidth,
      viewport:window.innerWidth,
      optionColor:getComputedStyle(select.querySelector('option')).color,
      optionBackground:getComputedStyle(select.querySelector('option')).backgroundColor,
      floatingOpacity:getComputedStyle(document.querySelector('.floating-buttons')).opacity,
      clip:{x:0,y:Math.max(0,rect.top+window.scrollY-80),width:390,height:900,scale:1}
    };
  })()`);
  const clip = metrics.clip;
  delete metrics.clip;
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip });
  fs.writeFileSync('verify-mobile-quote.png', Buffer.from(shot.result.data, 'base64'));
  console.log(JSON.stringify({metrics,consoleEvents:events},null,2));
  ws.close();
  chrome.kill();
  await wait(400);
  try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {}
})().catch(async err => { console.error(err); chrome.kill(); process.exitCode = 1; });
