// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-27
const { chromium } = require('playwright'); (async () => { const b = await chromium.launch(), errs = []; const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push(e.message)); const S = require('os').tmpdir(); const w = ms => p.waitForTimeout(ms), sc = () => p.evaluate(() => scene);
  await p.goto(`file://${process.argv[2]}/index.html?render=cheap`); await w(900); await p.keyboard.press('n'); await w(700); const r = [await sc()]; await p.mouse.click(910, 611); await w(300); await p.mouse.click(179, 31); await w(500);
  for (const [k, x, y] of [['2', 520, 300], ['1', 700, 260], ['3', 640, 420], ['4', 480, 430]]) { await p.keyboard.press(k); await w(120); await p.mouse.click(x, y); await w(200); } await p.keyboard.press('Escape'); await w(200); await p.screenshot({ path: S + '/ed1.png' });
  r.push(await p.evaluate(() => Object.keys(localStorage).join())); await p.keyboard.press('p'); await w(1800); r.push(await sc()); await p.screenshot({ path: S + '/ed2.png' }); await p.keyboard.press('t'); await w(600); r.push(await sc()); console.log(JSON.stringify(r), 'errores', errs.length, errs.slice(0, 2)); await b.close(); })();
