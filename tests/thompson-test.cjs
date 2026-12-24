const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{let b=await chromium.launch({channel:'chrome',headless:true});try{
let p=await b.newPage({viewport:{width:1280,height:800}});let errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,180))});
await p.addInitScript(()=>{window.input={state:'connected',name:'Test keyboard'};Object.defineProperty(navigator,'requestMIDIAccess',{value:async()=>({inputs:new Map([[1,input]])})})});
await p.goto('file://'+require('path').resolve(__dirname,'../dist/series/thompson/1/index.html'));await p.evaluate(()=>document.fonts.ready);await p.click('#play');await p.waitForTimeout(1200);console.log('audio',await p.evaluate(()=>[bank.map(b=>b?.duration),ac.state,pos,running,voices.size]));assert(await p.evaluate(()=>bank.length===7&&running&&pos>=1&&bank.every(Boolean)));await p.click('#play');await p.click('#midi');await p.click('#modes button:nth-child(2)');await p.evaluate(()=>input.onmidimessage({data:[144,59,100]}));assert.equal(await p.evaluate(()=>pos),0);await p.evaluate(()=>input.onmidimessage({data:[144,60,100]}));assert.equal(await p.evaluate(()=>pos),4);
await p.click('#k60');await p.keyboard.press('g');await p.click('#k60');assert.equal(await p.evaluate(()=>complete),true);
await p.reload();assert.equal(await p.innerText('#progress'),'已完成 1 / 27');
console.log(await p.evaluate(async()=>{
 await audioInit();
 let result=[];
 for(let j=0;j<27;j++){
  load(j);setMode(1);let expected=events.filter(isNote);if(events.at(-1).t+events.at(-1).d!==end)throw Error('length');
  if(!document.querySelector('.note.current')||!$('art').src.startsWith('data:image'))throw Error('image or staff');
  for(let n of expected){if(n.t!==pos)throw Error('position'+j);if(+$('keys').querySelector('.target').dataset.m!==n.m)throw Error('target '+j);hit(n.m)}
  if(!complete)throw Error('incomplete '+j);
  for(let partName of ['L','R']){
  if(!$('handLabel').hidden){$('part').value=partName;$('part').onchange();if(events.some(n=>n.m&&n.h!==partName))throw Error('part');for(let n of events.filter(isNote))hit(n.m);if(pos!==end)throw Error('end')}
  }
  load(j);setMode(2);await play();if(pos!==-meter)throw Error('lead');
  for(let n of events.filter(isNote)){origin=ac.currentTime-n.t*spd();update();hit(n.m)}
  origin=ac.currentTime-(end+.002)*spd();update();if(!complete)throw Error('rhythm '+j);
  result.push(expected.length);
  await new Promise(r=>setTimeout(r,2))
 }
 return [result,$('progress').textContent]
}));
await p.reload();assert.equal(await p.innerText('#progress'),'已完成 27 / 27');await p.evaluate(()=>load(2));await p.click('#loop');await p.click('#info button:nth-child(3)');await p.click('#modes button:nth-child(2)');await p.click('#k60');await p.click('#k60');assert.equal(await p.evaluate(()=>pos),0);
await p.click('#tip');await p.click('#locate');await p.click('#speed');await p.click('#info button.sp');await p.click('#apply');assert.equal(await p.evaluate(()=>state.bpm),48);await p.selectOption('#hint',{label:'挑战'});assert.equal(await p.locator('.key.target').count(),0);
await p.click('#import');
const xml='<score-partwise><part id="test"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes><note><pitch><step>C</step><octave>4</octave></pitch><duration>4</duration></note></measure></part></score-partwise>';
await p.setInputFiles('#file',{name:'single.xml',mimeType:'application/xml',buffer:Buffer.from(xml)});await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>score.count),1);await p.reload();assert.equal(await p.evaluate(()=>score.count),1);
await p.click('#import');await p.click('#restore');assert.equal(await p.evaluate(()=>score.count),4);await p.selectOption('#hint',{label:'入门'});
console.log('import, hint, speed, midi, loop, progress OK');
for(let a of [320,360,375,390,420,480,481,600,700,701,768,820,1024,1280,1440]){
 await p.setViewportSize({width:a,height:800});let over=await p.evaluate(()=>{
 let problems=[];for(let n of [0,8,12,13,15,18,20,26]){
 load(n);if(document.body.scrollWidth>innerWidth)problems.push([n,document.body.scrollWidth]);
 for(let id of ['modes','hint','loop','keys','play','next'])if($(id).getBoundingClientRect().right>innerWidth+1)problems.push([n,id])
 }return problems
 });if(over.length)console.log(a,over)
}
console.log('errors',errors);assert.equal(errors.length,0)
}finally{await b.close()}})()
