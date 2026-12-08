const { chromium } = require(process.env.PLAYWRIGHT_PATH || '@playwright/test');
const fs = require('node:fs');
const assert = require('node:assert/strict');
(async () => {
 const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || '/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try {
 const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const errors=[]; page.on('pageerror', e=>errors.push(e.message));
 await page.setContent('<html><body style="background:#0b1820;margin:20px"><main id="host"></main></body></html>');
 await page.evaluate(async source=>{
  const {createLearning}=await import('data:text/javascript;base64,'+btoa(unescape(encodeURIComponent(source))));
  window.state={progress:0,playing:false}; window.calls=[];
  window.send=(progress,playing=false)=>{window.state={progress,playing};learning.update(state)};
  window.learning=createLearning(document.querySelector('#host'),{
   pause(){calls.push('pause');state.playing=false;learning.update(state)},
   play(){calls.push('play');state.playing=true;learning.update(state)},
   setProgress(p){calls.push(['seek',p]);send(p)}, setView(v){calls.push(['view',v])}
  });
 },fs.readFileSync(require('node:path').join(__dirname,'../src/learning.js'),'utf8'));
 await page.locator('[data-role=guided]').check();
 await page.evaluate(()=>{send(.10,true);send(.121,true)});
 assert.equal(await page.locator('[data-role=pause-notice]').isVisible(),true);
 assert.equal(await page.evaluate(()=>calls.filter(c=>c==='pause').length),1);
 await page.locator('[data-action=continue]').click();
 assert.equal(await page.locator('[data-role=pause-notice]').isVisible(),false);
 // Manual navigation must never pause or seek itself, even when it crosses a stop by a tiny amount.
 await page.evaluate(()=>{calls=[];send(.47);send(.49);send(.6)});
 assert.deepEqual(await page.evaluate(()=>calls),[]);
 assert.equal(await page.locator('[data-role=stage]').textContent(),'طویل شدن');
 await page.locator('[data-action=evidence]').click();
 assert.equal(await page.evaluate(()=>state.progress),.72);
 assert.equal(await page.locator('[data-role=observation]').isVisible(),true);
 // Guided crossings pause once, retain exact progress, and tolerate synchronous callbacks.
 await page.evaluate(()=>{send(0);calls=[];send(.46,true);send(.481,true);send(.49,true)});
 assert.equal(await page.evaluate(()=>calls.filter(c=>c==='pause').length),1);
 assert.equal(await page.evaluate(()=>calls.some(c=>Array.isArray(c)&&c[0]==='seek')),false);
 await page.evaluate(()=>{send(.89,true);send(.901,true)});
 assert.equal(await page.evaluate(()=>calls.filter(c=>c==='pause').length),2);
 await page.evaluate(()=>send(.85));
 assert.equal(await page.locator('[data-role=stage]').textContent(),'پایان');
 assert.equal(await page.locator('[data-role=observation]').isVisible(),false);
 await page.locator('[data-role=sequence-details] summary').click();
 await page.locator('[data-base=T]').click();
 assert.match(await page.locator('[data-role=sequence-status]').textContent(),/U به جای T/);
 for(const base of 'GGCCUG') await page.locator(`[data-base=${base}]`).click();
 assert.equal(await page.locator('[data-role=comparison]').isVisible(),true);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.evaluate(()=>send(1));
 await page.locator('[data-action=continue]').click();
 assert.equal(await page.evaluate(()=>state.progress),0);
 await page.evaluate(()=>{learning.dispose();learning.dispose()});
 assert.equal(await page.locator('[data-matilda-learning]').count(),0);
 assert.deepEqual(errors,[]);
 console.log('PASS: guided notice/resume, manual navigation, evidence reflection, stages, complement exercise, replay, mobile, disposal; no page errors');
 } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
