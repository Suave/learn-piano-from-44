require('node:fs').mkdirSync('tmp',{recursive:true});
const {chromium}=require('playwright-core'),sharp=require('sharp');
(async()=>{let b=await chromium.launch({channel:'chrome',headless:true});try{let p=await b.newPage();p.on('pageerror',e=>console.error(e));p.on('console',e=>console.log(e.text().slice(0,140)));await p.goto('file://'+require('path').resolve(__dirname,'../dist/series/thompson/1/index.html'));await p.evaluate(()=>document.fonts.ready);for(let [a,h,i] of [[1440,900,0],[390,844,8],[1024,768,13],[1280,800,19],[375,800,15]]){
await p.setViewportSize({width:a,height:h});await p.evaluate(k=>load(k),i);await p.waitForTimeout(150);console.log(a,await p.evaluate(()=>[document.body.scrollHeight,document.body.scrollWidth]));await sharp(await p.screenshot({fullPage:true})).resize({width:Math.min(a,1150)}).png().toFile('tmp/thompson-'+a+'.png')
}}finally{await b.close()}})()
