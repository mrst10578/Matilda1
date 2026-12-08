const {chromium}=require(process.env.PLAYWRIGHT_PATH || '@playwright/test');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || '/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try {
 const page=await browser.newPage({viewport:{width:1440,height:1100}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(process.env.REVIEW_URL || 'file:///tmp/matilda-v2-integration.B9XNfc/dist-standalone/index.html');
 await page.locator('#progress:enabled').waitFor();
 const read=()=>page.evaluate(()=>({value:document.querySelector('#progress').value,stage:document.querySelector('#stage-title').textContent,learning:document.querySelector('[data-role=stage]').textContent}));
 const box=await page.locator('#progress').boundingBox();
 await page.mouse.click(box.x+box.width*.6,box.y+box.height/2);
 const pointer=await read();
 await page.locator('#progress').focus();await page.keyboard.press('End');
 const keyboard=await read();
 await page.locator('[data-role=guided]').check();
 await page.locator('[data-progress]').nth(1).click();
 const navigation=await read();
 console.log(JSON.stringify({pointer,keyboard,navigation,errors},null,2));
 assert.equal(navigation.learning,'طویل شدن');
 assert.deepEqual(errors,[]);
 if(process.env.EXPECT_FIXED){assert.ok(+pointer.value>500 && +pointer.value<700);assert.equal(keyboard.value,'1000')}
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
