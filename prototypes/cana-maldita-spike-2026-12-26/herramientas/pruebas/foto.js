// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-27
// node foto.js <carpeta del juego> <salida.png> "<query>" ["<js que se ejecuta antes de la foto>"] [ANCHOxALTO] [cheap]
// Abre el juego parado (manual=1), ejecuta el js en la pagina (ve me, foes, state, step(), scene...), dibuja y hace la foto.
// Imprime el valor devuelto por el js y los errores de pagina. Tarda unos 3 s.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [dir, out, q = '', js = '', size = '1280x720', cheap] = process.argv.slice(2); const [w, h] = size.split('x').map(Number);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: w, height: h } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.resolve(dir, 'index.html') + '?manual=1&' + q + (cheap ? '&render=cheap' : ''));
  if (js) { const r = await p.evaluate(js); if (r !== undefined) console.log('js:', JSON.stringify(r)); }
  await p.evaluate('drawFrame()'); await p.screenshot({ path: out }); console.log('errores:', errs.length, errs.slice(0, 4).join(' | ')); await b.close();
})().catch(e => { console.log('FALLO', e.message.slice(0, 600)); process.exit(1); });
