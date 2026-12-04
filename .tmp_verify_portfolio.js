const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const port = 9900 + Math.floor(Math.random() * 120);
const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vellon-portfolio-verify-'));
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
    if (msg.method === 'Runtime.consoleAPICalled' || msg.method === 'Runtime.exceptionThrown') events.push(msg.method === 'Runtime.exceptionThrown' ? 'exception' : msg.params?.type);
  };
  const send = (method, params={}) => new Promise(resolve => {
    const callId = ++id;
    pending.set(callId, resolve);
    ws.send(JSON.stringify({ id: callId, method, params }));
  });
  const evaluate = async expression => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;
  const screenshot = async file => {
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    fs.writeFileSync(file, Buffer.from(shot.result.data, 'base64'));
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'http://127.0.0.1:4173/' });
  await wait(3600);
  await evaluate(`document.querySelector('.portfolio-slider')?.classList.add('visible'); document.querySelectorAll('.slide-image').forEach(img => { img.loading = 'eager'; if (!img.src.includes('forceload=')) img.src += (img.src.includes('?') ? '&' : '?') + 'forceload=1'; }); true`);
  await wait(1800);
  const sliderClip = await evaluate(`(()=>{const el=document.querySelector('.portfolio-slider'); const r=el.getBoundingClientRect(); return {x:0,y:Math.max(0,r.top+window.scrollY-110),width:1440,height:900,scale:1};})()`);
  const sliderShot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: sliderClip });
  fs.writeFileSync('verify-home-slider.png', Buffer.from(sliderShot.result.data, 'base64'));
  const home = await evaluate(`(()=>{
    document.querySelector('.slider-next').click();
    return {
      slides: document.querySelectorAll('#slider-track .slide').length,
      dots: document.querySelectorAll('.slider-dot').length,
      firstImageLoaded: document.querySelector('.slide-image')?.naturalWidth > 0,
      transformAfterNext: document.getElementById('slider-track').style.transform,
      width: document.documentElement.scrollWidth,
      active: document.querySelector('.page-active')?.id,
      scrollY: window.scrollY,
      sliderRect: document.querySelector('.portfolio-slider').getBoundingClientRect().toJSON(),
      sliderClasses: document.querySelector('.portfolio-slider').className,
      sliderOpacity: getComputedStyle(document.querySelector('.portfolio-slider')).opacity,
      firstImgState: (img=>({complete:img?.complete,naturalWidth:img?.naturalWidth,src:img?.currentSrc||img?.src,rect:img?.getBoundingClientRect().toJSON()}))(document.querySelector('.slide-image'))
    };
  })()`);
  await evaluate(`location.hash='#portfolio'; true`);
  await wait(1100);
  await screenshot('verify-portfolio-page.png');
  const portfolio = await evaluate(`(()=>{
    const imgs=Array.from(document.querySelectorAll('#portfolio-grid img'));
    return {
      active: document.querySelector('.page-active')?.id,
      items: document.querySelectorAll('#portfolio-grid .portfolio-item').length,
      names: Array.from(document.querySelectorAll('#portfolio-grid h3')).map(x=>x.textContent),
      lazyImages: imgs.filter(img=>img.loading==='lazy').length,
      brokenLoadedImages: imgs.filter(img=>img.complete && img.naturalWidth===0).length,
      externalLinks: Array.from(document.querySelectorAll('#portfolio-grid .portfolio-overlay a')).filter(a=>a.target==='_blank').length,
      width: document.documentElement.scrollWidth
    };
  })()`);
  await evaluate(`location.hash='#contact'; true`);
  await wait(1000);
  const quote = await evaluate(`(()=>{
    const select=document.getElementById('siteTypeContact');
    const option=select?.querySelector('option');
    const cs=option?getComputedStyle(option):null;
    return {
      active:document.querySelector('.page-active')?.id,
      optionColor:cs?.color,
      optionBackground:cs?.backgroundColor,
      selectColor:getComputedStyle(select).color,
      checkedRulePresent:Array.from(document.styleSheets).some(sheet=>{try{return Array.from(sheet.cssRules).some(rule=>rule.selectorText&&rule.selectorText.includes('.checkbox-item:has'))}catch(e){return false}})
    };
  })()`);
  console.log(JSON.stringify({home,portfolio,quote,consoleEvents:events},null,2));
  ws.close();
  chrome.kill();
  await wait(400);
  try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {}
})().catch(async err => { console.error(err); chrome.kill(); process.exitCode = 1; });
