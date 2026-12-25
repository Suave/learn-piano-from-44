const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});p.setDefaultTimeout(2300);p.on('pageerror',e=>console.error(e));
await require('./open-book.cjs')(p);
await p.tap('#navBtn');await p.tap('button[data-id="6"]');await p.tap('#modes button:nth-child(3)');await p.tap('#speed');await p.locator('#info .sp').last().tap();await p.tap('#apply');await p.tap('#play');
await p.waitForFunction(()=>running&&pos===0);await p.tap('#k62');await p.waitForTimeout(60);console.log('real time rhythm',await p.innerText('#message'));assert.equal(await p.evaluate(()=>marks[0]),'correct');
await p.waitForFunction(()=>pos>=1);await p.waitForTimeout(203);await p.tap('#k59');console.log('late',await p.innerText('#message'));await p.tap('#play');await p.tap('#navBtn');await p.tap('button[data-id="26"]');await p.tap('#modes button:nth-child(2)');await p.tap('#k53');console.log('touch',await p.innerText('#title'),await p.innerText('#message'));assert.equal(await p.evaluate(()=>pos),1);
await p.tap('#tip');await p.tap('#locate');await p.tap('#guide');assert(await p.isVisible('dialog'));await p.tap('#close');console.log('touch dialogs ok')
}finally{await b.close()}})()
