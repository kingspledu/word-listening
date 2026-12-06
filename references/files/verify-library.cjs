const fs=require('fs'),cp=require('child_process'),vm=require('vm'),assert=require('assert');
const {chromium}=require('../../blog-prompt-check/node_modules/playwright');
(async()=>{
const file='myweirdschool0203.html',lib=JSON.parse(fs.readFileSync('listening-library.json','utf8')),html=fs.readFileSync(file,'utf8');
assert.deepStrictEqual(JSON.parse(html.match(/id="libraryData">([\s\S]*?)<\/script>/)[1]),lib);
const chapters=lib.books.flatMap(b=>b.chapters),expected=[];
for(const c of chapters){const old=cp.execFileSync('git',['show',c.sourceCommit+':'+file],{encoding:'utf8'});const raw=old.match(/const tests\s*=\s*(\[[\s\S]*?\]);\s*const toast/)[1];assert.equal(JSON.stringify(c.tests),JSON.stringify(vm.runInNewContext(raw)),c.title);assert.equal(c.tests.length,4);c.tests.forEach((t,i)=>{assert.equal(t.test,i+1);assert.equal(t.items.length,5);t.items.forEach(([en,ko])=>{assert(en);assert(/[가-힣]/.test(ko));expected.push(en)})});}
const browser=await chromium.launch({headless:true});const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>{window.spoken=[];Object.defineProperty(window,'speechSynthesis',{value:{cancel(){},getVoices(){return[{lang:'en-US',name:'Test'}]},speak(u){window.spoken.push(u.text)}}});Object.defineProperty(window,'SpeechSynthesisUtterance',{value:function(text){this.text=text}})});
await page.goto('file:///'+process.cwd().replace(/\\/g,'/')+'/'+file);
assert.equal(await page.locator('.book-card').count(),5);assert.equal(await page.locator('.chapter-card').count(),33);assert.equal(await page.locator('.unit-card').count(),132);assert.equal(await page.locator('.word-button').count(),660);assert.equal(await page.locator('details[open]').count(),0);assert.equal(await page.locator('.word-button:visible').count(),0);
await page.locator('.book-head').first().click();assert.equal(await page.locator('.chapter-head:visible').count(),6);assert.equal(await page.locator('.word-button:visible').count(),0);
await page.locator('.chapter-head').first().click();assert.equal(await page.locator('.unit-head:visible').count(),4);assert.equal(await page.locator('.word-button:visible').count(),0);
await page.locator('.unit-head').first().click();assert.equal(await page.locator('.word-button:visible').count(),5);
// Exercise every real button's speech handler in DOM order.
await page.locator('.word-button').evaluateAll(buttons=>buttons.forEach(b=>b.click()));assert.deepStrictEqual(await page.evaluate(()=>window.spoken),expected);
for(const viewport of [{width:1440,height:1000},{width:390,height:844}]){await page.setViewportSize(viewport);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:'_work/library-'+viewport.width+'.png',fullPage:true});}
await page.locator('.book-head').first().click();assert.equal(await page.locator('.chapter-head:visible').count(),0);assert.equal(await page.locator('.word-button:visible').count(),0);
// Native details supports keyboard activation.
await page.locator('.book-head').first().focus();await page.keyboard.press('Enter');assert(await page.locator('.chapter-head').first().isVisible());assert.deepStrictEqual(errors,[]);
await browser.close();console.log('PASS: 33 source sets match Git history exactly; 660 Korean labels and ordered TTS routes; all folds initially closed; 3-level mouse/keyboard interaction; mobile and desktop width.');
})().catch(e=>{console.error(e);process.exitCode=1});
