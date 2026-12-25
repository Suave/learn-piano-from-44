'use strict';
const {icons,art,sound,tick,storageKey,firstSample,lessons,stages,publisher,book}=@DATA@;
const second=book==='2',stageOf=i=>stages.findLastIndex(([start])=>i>=start);
const $=id=>document.getElementById(id),pad=n=>String(n).padStart(2,'0'),hands={L:'左手',R:'右手'},finger=['','拇指','食指','中指','无名指','小指'];
const pitch=second?[48,50,52,53,55,57,59,60,62,64,65,67,69,71,72]:[53,55,57,59,60,62,64,65,67];
const dur={0.5:'八分',1:'四分',2:'二分',3:'附点二分',4:'全'};
const whiteKeys=second?'ZXCVBNMQWERTYUI':'ASDFGHJKL',blackKeys='SDGHJ23567';
const shortcuts=new Map();
const tones=n=>n?.m?[n,...(n.extra||[])]:[];
const natural=m=>m===66?65:m===58||m===70?m+1:m;
const letter=m=>'C D EF G A B'[natural(m)%12];
const nameOf=m=>letter(m)+(natural(m)===m?'':m===66?'♯':'♭');
const solfege=m=>['Do','Re','Mi','Fa','Sol','La','Si']['CDEFGAB'.indexOf(letter(m))];
let beatStep=1;
let state={i:0,hint:0,done:{},custom:{},mode:0,vol:.76,bpm:72,met:true},storage=true;
try{Object.assign(state,JSON.parse(localStorage.getItem(storageKey))||{})}catch{storage=false}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{storage=false;$('caption').textContent='当前浏览器无法保存进度，本次练习仍可继续。'}}
const pending=new Map();
let {i,mode,hint}=state,part='',loop=0,anchor=0,score,events,meter,end,pos=0,page=-1,per=4,running=false,ac,master,bank=[],ready,voices=new Set(),timer,origin,scheduled,stamp=0,feedback=0,notifyTimer,feedbackTimer,marks={},startAt=0,complete=false,allowDone=false;
const which=t=>Math.min(score.count-1,Math.floor(Math.max(0,t)/meter)),cur=t=>events.find(n=>n.t<=t&&t<n.t+n.d),isNote=n=>n&&n.m&&!n.cont,spd=()=>60/state.bpm,lo=()=>loop===2?anchor*meter:0,hi=()=>loop===2?lo()+meter:end;
const doneKey=()=>i+(state.custom[i]?'-xml':'');
function hydrate(root=document){root.querySelectorAll('i[i]').forEach(e=>e.innerHTML=icons[e.getAttribute('i')])}
function notify(s){clearTimeout(notifyTimer);$('notice').hidden=false;$('notice').textContent=s;notifyTimer=setTimeout(()=>$('notice').hidden=true,2700)}
function dialog(title,html){$('heading').textContent=title;$('info').innerHTML=html;hydrate($('info'));$('modal').showModal()}
const closeModal=()=>$('modal').close();
$('close').onclick=closeModal;$('modal').onclick=e=>{if(e.target===$('modal')){let r=e.target.getBoundingClientRect();if(e.clientX<r.x||e.clientY<r.y||e.clientX>r.right||e.clientY>r.bottom)closeModal()}};
const thumbnails=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting){
  target.src=target.dataset.src;thumbnails.unobserve(target)
 }
});
function nav(scroll=false){
 thumbnails.disconnect();
 let html='',total=0;
 lessons.forEach(([name],j)=>{
 const s=stageOf(j),key=j+(state.custom[j]?'-xml':''),done=state.done[key];
 if(done)total++;
 if(j===0||stageOf(j-1)!==s){
 const group=lessons.map((_,k)=>k).filter(k=>stageOf(k)===s);
 html+='<div class="stage">第'+ '一二三四五'[s]+'阶段　'+stages[s][1]+'<span>'+group.filter(k=>state.done[k+(state.custom[k]?'-xml':'')]).length+' / '+group.length+'</span></div>'
 }
 html+='<button title="'+name+'" data-id="'+j+'" class="lesson '+(i===j?'active':'')+'" aria-current="'+(i===j?'step':'false')+'"><small>'+pad(j+1)+'</small><img alt="" decoding="async" fetchpriority="low" data-src="'+art[j]+'"><strong>'+name+'</strong>'+(done?icons['circle-check']:'<span class="ring"></span>')+'</button>'
 });
 $('list').innerHTML=html;
 $('list').querySelectorAll('img').forEach(img=>thumbnails.observe(img));
 $('progress').textContent='已完成 '+total+' / '+lessons.length;$('fill').style.width=total/lessons.length*100+'%';
 if(scroll){let a=$('list').querySelector('.active');if(a.offsetTop<$('list').scrollTop+140||a.offsetTop+75>$('list').scrollTop+$('list').clientHeight+110)$('list').scrollTop=Math.max(0,a.offsetTop-$('list').offsetTop-85)}
}
function showNav(yes){if(yes&&running){stop();paint()}document.body.classList.toggle('open',yes);$('veil').hidden=!yes;if(yes)nav(true)}
$('navBtn').onclick=()=>showNav(true);$('hideNav').onclick=$('veil').onclick=()=>showNav(false);
$('list').onclick=e=>{let b=e.target.closest('button');if(b)load(+b.dataset.id)};
function load(j){
 stop();showNav(false);i=state.i=j;part='';loop=0;anchor=0;score=state.custom[i]||lessons[i][3];meter=score.meter;end=meter*score.count;
 beatStep=score.ev.some(n=>n.d===.5) ? .5 : 1;
 $('title').textContent=lessons[i][0];$('focus').textContent=lessons[i][1];$('source').textContent=(state.custom[i]?'已导入乐谱':'课前基础练习')+'　·　'+meter+'/4 拍';$('art').src=art[i];$('stage').textContent=stages[stageOf(i)][1];$('number').textContent='第 '+pad(i+1)+' 课';$('prev').disabled=!i;$('next').disabled=i===lessons.length-1;
 $('part').value='';$('handLabel').hidden=new Set(score.ev.flatMap(tones).map(n=>n.h)).size<2;
 keyboard();$('hint').selectedIndex=hint;nav(true);setMode(mode);save()
}
function setMode(m){
 stop();mode=state.mode=m;marks={};complete=false;pos=lo();page=-1;feedback=0;allowDone=true;
 events=score.ev.map(n=>{
  if(!part||!n.m)return n;
  const [first,...extra]=tones(n).filter(note=>note.h===part);
  return first?{...n,...first,extra}:{t:n.t,d:n.d,h:part,m:0}
 });
 if(mode===1){pos=nextNote(pos);if(pos>=hi()){loop=0;pos=nextNote(0)}}
 [...$('modes').children].forEach((b,j)=>{b.classList.toggle('on',m===j);b.setAttribute('aria-pressed',j===m)});
 $('caption').textContent=storage?['点音符试听或定位，空格键播放或暂停。金色圆点标记中央 C。',second?shortcutHint():'按对琴键后自动前进。可用屏幕、MIDI 或电脑键盘 A S D F G H J K L。','按播放后先数一小节。跟着拍点弹，休止时不按键。'][m]:'当前浏览器无法保存进度。';
 save();paint()
}
$('prev').onclick=()=>load(i-1);$('next').onclick=()=>load(i+1);
[...$('modes').children].forEach((b,j)=>b.onclick=()=>setMode(j));
$('part').onchange=()=>{part=$('part').value;loop=0;setMode(mode)};
$('hint').onchange=()=>{hint=state.hint=$('hint').selectedIndex;page=-1;save();paint()};
// Draw a grand staff with SMuFL Bravura glyphs. Each white key is half a staff space.
const glyph=(x,y,c,size=40)=>'<text font-family="music" font-size="'+size+'" x="'+x+'" y="'+y+'">&#x'+c+';</text>';
const line=(x,y,X,Y,w=1)=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" fill="none" stroke="currentColor" stroke-width="'+w+'"/>';
const label=(x,y,s,color='#6d8078',size=12)=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" text-anchor="middle" font-weight="550">'+s+'</text>';
const onStaff=(n,h)=>tones(n).filter(p=>(p.staff||p.h)===h);
const noteY=(m,h)=>(h==='L'?106:80)-(pitch.indexOf(natural(m))-pitch.indexOf(60))*5;
function draw(){
 const w=$('sheet').clientWidth,signature=score.key==='G'||score.key==='F';
 const dense=events.some(n=>n.d<1||n.sign||n.extra?.length);
 per=w<430?(dense||meter===4&&events.some(n=>n.d===1)?1:2):w<(dense?800:655)?2:4;
 page=Math.floor(which(pos<0?startAt:pos)/per)*per;
 const bars=Math.min(score.count-page,per),start=signature?96:77;
 const bw=Math.max(dense?184:128,Math.min(dense?232:188,w/1.16/bars)),W=start+bw*bars+5;
 let s='<svg viewBox="0 0 '+W+' 188" fill="#22302c" style="color:#34423f" role="group">';
 for(const y of [30,116]){
  for(let j=0;j<5;j++)s+=line(17,y+10*j,W-5,y+10*j,.82);
  s+=glyph(23,y+(y===30?30:10),y===30?'e050':'e062');
  if(signature)s+=score.key==='G'?glyph(55,y+(y===30?0:10),'e262'):glyph(55,y+(y===30?20:30),'e260');
  s+=glyph(start-20,y+10,'e08'+meter)+glyph(start-20,y+30,'e084');
 }
 s+=line(17,30,17,156,1.4)+glyph(0,156,'e000',126);
 for(let j=0;j<bars;j++){
  const b=page+j,x=start+bw*j,r=x+bw;
  s+=label(x+7,17,b+1,'#91988e',10)+line(r,30,r,156,b===score.count-1?3:1);
  if(b===score.count-1)s+=line(r-5,30,r-5,156);
  const group=events.filter(n=>which(n.t)===b);
  const space=d=>dense?Math.sqrt(d):d;
  const unit=(bw-28)/group.reduce((v,n)=>v+space(n.d),0);
  for(const h of ['L','R']){
   const y=h==='L'?136:50;
   if(!group.some(n=>onStaff(n,h).length)&&(group.some(n=>n.m)||h!==(part||group[0]?.h))){
    s+=glyph(x+bw/2-6,y-10,'e4e3');continue
   }
   let cursor=x+14;
   for(const [index,n] of group.entries()){
    const d=n.d,gw=unit*space(d),u=cursor+gw/2,dx=d===4?9:6;
    cursor+=gw;
    const notes=onStaff(n,h),hand=notes[0]?.h||h,interactive=notes.length||!n.m;
    if(interactive)s+='<g class="note '+hand+'" data-t="'+n.t+'" tabindex="0" role="button" aria-label="第'+(b+1)+'小节第'+(n.t%meter+1)+'拍"><rect class="band" x="'+(u-gw/2)+'" y="'+(y-36)+'" width="'+gw+'" height="74" rx="8" fill="transparent"/><g class="sym">';
    else s+='<g fill="#88918a">';
    if(!notes.length){
     s+=glyph(u-dx,y-(d===4?10:0),d===4?'e4e3':d===.5?'e4e6':d===1?'e4e5':'e4e4');
     if(d===3)s+='<circle cx="'+(u+12)+'" cy="'+(y-5)+'" r="1.75"/>';
    }else{
     const ys=notes.map(p=>noteY(p.m,h)),yy=ys[0];
     if(ys.some(v=>h==='R'?v>=80:v<=106))s+=line(u-dx-4,h==='R'?80:106,u+dx+4,h==='R'?80:106,1.3);
     for(const [k,p] of notes.entries()){
      if(p.sign)s+=glyph(u-19,ys[k],{'#':'e262',b:'e260',n:'e261'}[p.sign],34);
      s+=glyph(u-dx,ys[k],d===4?'e0a2':d<=1?'e0a4':'e0a3');
      if(d===3)s+='<circle cx="'+(u+12)+'" cy="'+(ys[k]%10===y%10?ys[k]-5:ys[k])+'" r="1.75"/>';
     }
     if(d!==4){
      // Pairs of eighth notes share a horizontal beam and a stem direction.
      const first=n.t%1===0,pair=d===.5?onStaff(group[index+(first?1:-1)],h):[];
      const heights=ys.concat(pair.map(p=>noteY(p.m,h)));
      const side=Math.min(...heights)+Math.max(...heights)>2*y?1:-1;
      const stemX=u+side*5.7,stemY=side===1?Math.max(...ys):Math.min(...ys);
      const tip=side===1?Math.min(...heights)-31:Math.max(...heights)+31;
      s+='<rect x="'+(stemX-.6)+'" y="'+Math.min(stemY,tip)+'" width="1.2" height="'+Math.abs(tip-stemY)+'"/>';
      if(pair.length&&first)s+='<rect x="'+(stemX-.6)+'" y="'+(tip-(side===1?0:4))+'" width="'+(gw+1.2)+'" height="4"/>';
     }
     if(!n.cont&&(hint!==2||hand!==h)){
      const fingers=hint===2?'':notes.map(p=>p.f).join('·');
      s+=label(u,h==='R'?17:180,(hand===h?'':'左 ')+fingers,hand==='R'?'#ce602e':'#197c9b',notes.length>1?11:13);
     }
     if(n.accent)s+='<path d="M'+(u-6)+' '+(h==='R'?26:163)+'l12 3 -12 3" stroke="currentColor" fill="none" stroke-width="1.6"/>';
     if(n.tie||n.cont){
      const dir=h==='R'?1:-1;
      for(const z of [1,-1])if(z===1?n.tie:n.cont){
       const other=events[events.indexOf(n)+z],to=which(other.t)===b?z*(d+other.d)*unit/4:(z===1?r-u:x-u);
       const a=u+z*4,c=u+to;
       s+='<path d="M'+a+' '+(yy+dir*7)+' Q'+((a+c)/2)+' '+(yy+dir*13)+' '+c+' '+(yy+dir*11)+'" stroke="currentColor" stroke-width="1.5" fill="none"/>'
      }
     }
    }
    s+=interactive?'</g></g>':'</g>';
   }
  }
 }
 $('sheet').innerHTML=s+'</svg>'
}
function handView(h,n){
 let reverse=h==='L',active=tones(n).filter(p=>p.h===h).map(p=>p.f);
 let p='<svg viewBox="0 0 134 123" aria-hidden="true"><g '+(reverse?'transform="translate(134 0) scale(-1 1)"':'')+'>';
 let fingers=[[17,62],[42,23],[65,13],[88,21],[111,39]];
 p+='<path d="M40 111Q31 104 23 89L8 65Q3 56 11 51Q19 46 26 55L32 64V24Q32 12 42 12Q52 12 52 24V48L55 14Q55 3 65 3Q75 3 75 14V48L78 21Q78 10 88 10Q98 10 98 21V56L101 39Q101 28 111 28Q121 28 121 39V75Q121 99 106 111Q73 124 40 111Z" fill="currentColor" fill-opacity=".075" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>';
 for(const f of active){let [x,y]=fingers[f-1];p+='<circle cx="'+x+'" cy="'+y+'" r="11" fill="currentColor"/>'}
 p+='</g>';fingers.forEach(([x,y],j)=>p+=label(reverse?134-x:x,y+4,j+1,active.includes(j+1)?'white':'currentColor',13));
 return p+'</svg><span>'+hands[h]+'</span>'
}
function keyboard(){
 const used=score.ev.flatMap(tones).map(p=>natural(p.m));
 const low=Math.min(53,...used),high=Math.max(67,...used);
 const white=pitch.filter(m=>m>=low&&m<=high);
 shortcuts.clear();
 $('keys').replaceChildren();
 $('keys').style.setProperty('--black-width',(57/white.length)+'%');
 let black=0;
 for(let m=pitch[0];m<=pitch.at(-1);m++){
  const k=pitch.indexOf(m),key=k<0?(second?blackKeys[black++]:''):whiteKeys[k];
  if(m<white[0]||m>white.at(-1))continue;
  const b=document.createElement('button');
  b.className='key'+(k<0?' black':'');b.dataset.m=m;b.id='k'+m;
  if(key){shortcuts.set(key,m);b.title='电脑键盘 '+key}
  b.innerHTML='<b></b>';
  if(k<0)b.style.left=(white.filter(p=>p<m).length/white.length*100)+'%';
  else b.innerHTML+='<span>'+nameOf(m)+'</span><small>'+solfege(m)+'</small>';
  b.setAttribute('aria-label',(k<0?'黑键 '+m:nameOf(m)+(Math.floor(m/12)-1))+(key?' · '+key:''));
  $('keys').append(b)
 }
}
function shortcutHint(){
 const keys=[...shortcuts];
 const whites=keys.filter(([,m])=>pitch.includes(m)).map(([key])=>key);
 const blacks=keys.filter(([,m])=>!pitch.includes(m)&&events.some(n=>tones(n).some(p=>p.m===m)));
 const mapping=blacks.map(([key,m])=>nameOf(m)+(Math.floor(m/12)-1)+' 用 '+key);
 const help=events.some(n=>n.extra?.length)?'和弦可逐个按齐。':'';
 return '白键从左到右 '+whites.join(' ')+'，Q 是中央 C。'+(mapping.length?mapping.join('，')+'。':'')+help
}
function describe(n){
 const notes=tones(n);
 if(notes.length===1){
  const sol=(n.m===66?'升':n.m===58||n.m===70?'降':'')+solfege(n.m);
  return hands[n.h]+' '+n.f+' 指 · '+finger[n.f]+(hint===0?'　'+nameOf(n.m)+' ('+sol+')':'');
 }
 return ['L','R'].map(h=>{
  const group=notes.filter(p=>p.h===h);
  return group.length?hands[h]+' '+group.map(p=>p.f).join('、')+' 指'+(hint===0?' '+group.map(p=>nameOf(p.m)).join('+'):''):''
 }).filter(Boolean).join('　');
}
function say(s,bad=false,ms=0){clearTimeout(feedbackTimer);if(ms)feedbackTimer=setTimeout(()=>{feedback=0;paint()},ms+15);feedback=ms?performance.now()+ms:0;$('message').textContent=s;$('message').classList.toggle('bad',bad)}
function paint(){
 let shown=which(pos<0?startAt:pos);if(page===-1||shown<page||shown>=page+per)draw();
 const n=cur(pos<0?startAt:pos),bar=which(pos<0?startAt:pos),beat=(Math.floor(pos)%meter+meter)%meter,notes=tones(n);
 document.querySelectorAll('.note').forEach(g=>{let t=+g.dataset.t;g.classList.toggle('current',!!n&&n.t===t&&pos>=0);for(let c of ['correct','missed'])g.classList.toggle(c,marks[t]===c)});
 $('beats').innerHTML=Array.from({length:meter},(_,j)=>'<b class="'+(j===beat&&pos<end?'now':'')+'">'+(j+1)+'</b>').join('');
 $('bar').textContent=pos<0?'预备拍':(bar+1)+' / '+score.count+' 小节';
 $('duration').textContent=pos<0?'准备开始':n?(n.cont?'延续':n.m?dur[n.d]+'音符':'休止')+' · '+n.d+' 拍':'已结束';
 for(const [h,id] of [['L','left'],['R','right']]){
 const el=$(id);el.hidden=hint===2;el.classList.toggle('off',!notes.some(p=>p.h===h));if(hint!==2)el.innerHTML=handView(h,n)
 }
 for(const b of $('keys').children){
  const active=hint!==2&&notes.find(p=>p.m===+b.dataset.m);
  b.classList.toggle('target',!!active);b.classList.toggle('L',active?.h==='L');
  b.querySelector('b').textContent=active?active.f:'';
  b.querySelectorAll('span,small').forEach(el=>el.hidden=hint!==0)
 }
 let text=pos<0?'准备 · '+(beat+1):!n?mode===0?'示范结束，试试跟弹吧':complete?'练习完成，再来一遍吧':'本轮结束，再练一次吧':n.cont?'保持，不用重新弹':!n.m?'休止 · 等待 '+n.d+' 拍':hint===2?'看谱弹奏':describe(n);
 if(mode===2&&!running&&pos<end)text='点击播放，先听一小节预备拍';
 if(performance.now()>feedback)say(text);
 $('play').innerHTML=icons[running?'pause':'play'];$('play').title=running?'暂停':mode===1&&pos<end?'试听当前音':pos>=end?'重新开始':'播放';
 $('speed').querySelector('b').textContent=state.bpm+' BPM';$('speed').querySelector('small').textContent=state.bpm<65?'慢速':state.bpm>85?'快速':'正常';
 $('metro').classList.toggle('on',state.met);$('metro').setAttribute('aria-pressed',state.met);
 $('loop').classList.toggle('on',!!loop);$('loop').innerHTML=icons[loop===2?'repeat-1':'repeat']+'<span>'+['循环','整段','单节'][loop]+'</span>';
 $('back').disabled=!bar;$('forward').disabled=bar===score.count-1;
}
let ro=new ResizeObserver(()=>{page=-1;paint()});
function nextNote(t){return events.find(n=>n.t>=t&&n.t<hi()&&isNote(n))?.t??hi()}
function audioInit(){
 if(!ac){ac=new AudioContext();master=ac.createGain();master.connect(ac.destination);master.gain.value=state.vol}
 if(ac.state==='suspended')ac.resume();return ready
}
function tone(m,len=.6,time=ac.currentTime,level=1){
 time=Math.max(ac.currentTime,time);
 let click=m<3,index=click?sound.length:Math.round((m-firstSample)/3);
 if(!bank[index])return;
 let src=ac.createBufferSource(),g=ac.createGain();src.buffer=bank[index];src.playbackRate.value=click?(m===1?1.23:.94):2**((m-firstSample-index*3)/12);
 src.connect(g);g.connect(master);g.gain.setValueAtTime(click?(m===1?.42:.23):level*.87,time);g.gain.setTargetAtTime(0,time+len,.028);src.start(time);src.stop(time+len+.17);voices.add(src);src.onended=()=>{voices.delete(src);g.disconnect()}
}
function soundEvent(n,len,time=ac.currentTime,level=1){
 const notes=tones(n);
 for(const p of notes)tone(p.m,len,time,level/Math.sqrt(notes.length))
}
function stop(){pending.clear();stamp++;running=false;clearInterval(timer);for(let v of voices)try{v.stop()}catch{} voices.clear();if(pos<0)pos=startAt}
function finish(){
 stop();pos=end;feedback=0;
 if(mode!==0&&allowDone&&!part&&loop!==2&&events.filter(isNote).every(n=>marks[n.t]==='correct')){
 state.done[doneKey()]=true;complete=true;save();nav()
 }
 paint();if(mode!==0&&part)say('分手练习结束，试试双手吧');else if(mode===1&&!complete)say('已到结尾，从头练完即可打勾')
}
function runBeat(t){
 if(Number.isInteger(t)&&(state.met||t<startAt))tone(t%meter===0?1:2,.15,origin+t*spd());
 const n=cur(t);
 if(mode===0&&n?.m&&(isNote(n)&&n.t===t||t===startAt||t===lo())&&t>=0){
 let last=n;while(last.tie&&last.t+last.d<hi())last=cur(last.t+last.d);
 soundEvent(n,(Math.min(hi(),last.t+last.d)-t)*spd()*.96,origin+t*spd(),n.accent?1.24:t%meter===0?1:.8)
 }}
function update(){
 let t=(ac.currentTime-origin)/spd();
 if(mode===2&&t>=startAt)for(let n of events){
 if(isNote(n)&&n.t>=startAt&&n.t<hi()&&!marks[n.t]&&t>n.t+.4){marks[n.t]='missed';say('错过这一拍',true,320);paint()}
 }
 if(t>=hi()){
 if(!loop){finish();return}
 origin+=(hi()-lo())*spd();startAt=scheduled=lo();t=(ac.currentTime-origin)/spd();marks={};pending.clear();pos=lo();paint()
 }
 scheduled=Math.max(scheduled,Math.ceil((t-.20/spd())/beatStep)*beatStep);
 while(scheduled<hi()&&scheduled<=t+.12/spd()){runBeat(scheduled);scheduled+=beatStep}
 let q=t<startAt&&mode===2?Math.max(-meter,Math.floor(t-startAt)):Math.max(startAt,Math.floor((t+0.0001)/beatStep)*beatStep);
 if(pos!==q||feedback&&performance.now()>feedback){pos=q;paint()}
}
async function play(){
 if(running){stop();feedback=0;paint();return}
 if(pos>=hi()){pos=lo();marks={};allowDone=true;complete=false}
 feedback=0;
 let ticket=++stamp;await audioInit();if(ticket!==stamp)return;
 if(mode===1){pos=nextNote(pos);paint();let n=cur(pos);if(n?.m)soundEvent(n,n.d*spd());return}
 running=true;startAt=mode===2?which(pos)*meter:pos;
 if(mode===2)for(let k of Object.keys(marks))if(+k>=startAt)delete marks[k];
 let lead=mode===2?meter:0;scheduled=startAt-lead;pos=lead?-lead:startAt;origin=ac.currentTime+.045-scheduled*spd();paint();timer=setInterval(update,15);update()
}
function go(t,sample=false){
 stop();pos=Math.max(0,Math.min(events.at(-1).t,t));anchor=which(pos);marks={};feedback=0;complete=false;allowDone=pos===0;
 if(mode===1){pos=nextNote(pos);if(pos>=hi()){loop=0;pos=nextNote(t);if(pos===end)pos=nextNote(0)}}
 paint();if(sample){const n=cur(t),ticket=stamp;if(n?.m)audioInit().then(()=>{if(ticket===stamp)soundEvent(n,n.d*spd())})}
}
$('back').onclick=()=>go((which(pos)-1)*meter);$('forward').onclick=()=>go((which(pos)+1)*meter);$('reset').onclick=()=>go(lo());$('play').onclick=play;
$('sheet').onclick=e=>{let g=e.target.closest('.note');if(g)go(+g.dataset.t,true)};
$('sheet').onkeydown=e=>{if(e.key==='Enter')e.target.closest('.note')?.dispatchEvent(new MouseEvent('click',{bubbles:true}))};
// Follow mode accepts one key at a time. In rhythm mode each chord member
// must fall within the same onset window, regardless of the input device.
function hit(m){
 audioInit().then(()=>tone(m));let b=$('k'+m);if(b){b.classList.add('pressed');setTimeout(()=>b.classList.remove('pressed'),150)}
 if(mode===0||pos>=end||mode===2&&!running)return;
 const t=mode===1?pos:(ac.currentTime-origin)/spd();
 let n;
 if(mode===1)n=cur(pos);
 else{
  if(t<startAt-.4)return;
  const nearby=events.filter(x=>isNote(x)&&x.t>=startAt&&x.t<hi()&&Math.abs(x.t-t)<=.4)
    .sort((a,b)=>Math.abs(a.t-t)-Math.abs(b.t-t));
  // At fast tempos two adjacent eighth notes can both be within 160 ms.
  n=nearby.find(x=>!marks[x.t]&&Math.abs(x.t-t)*spd()<=.16&&tones(x).some(p=>p.m===m))||nearby[0];
  if(!n){say(cur(t)?.m?'等下一拍':'休止时不弹',true,450);allowDone=false;return}
  if(marks[n.t]){say('这一拍已经弹过了',true,450);allowDone=false;return}
 }
 const notes=tones(n);
 if(!notes.some(p=>p.m===m)){
  if(mode===2)allowDone=false;
  say(mode===1?'再试一次，看看音符的位置':'音高不对',true,650);return
 }
 const delta=(t-n.t)*spd();
 if(mode===2&&Math.abs(delta)>.16){
  marks[n.t]='missed';say(delta<0?'早了一点':'晚了一点',true,450);paint();return
 }
 if(notes.length>1){
  const played=pending.get(n.t)||new Set();
  played.add(m);pending.set(n.t,played);
  if(played.size<notes.length){
   const missing=notes.filter(p=>!played.has(p.m));
   say(hint===0?'还需弹 '+missing.map(p=>nameOf(p.m)).join('、'):'还差 '+missing.length+' 个音',false,850);return
  }
  pending.delete(n.t);
 }
 marks[n.t]='correct';
 if(mode===1){
  pos=nextNote(pos+n.d);feedback=0;
  if(pos>=hi()){if(loop){marks={};pos=nextNote(lo())}else{finish();return}}
 }else say('准确！',false,450);
 paint()
}
$('keys').onpointerdown=e=>{let b=e.target.closest('.key');if(b){e.preventDefault();hit(+b.dataset.m)}};
$('keys').onclick=e=>{if(e.detail===0&&e.target.closest('.key'))hit(+e.target.closest('.key').dataset.m)};
$('metro').onclick=()=>{state.met=!state.met;save();paint();if(state.met&&!running)audioInit().then(()=>tone(1,.15));notify(state.met?'节拍器已打开，随示范和节奏练习打拍':'节拍器已关闭，保留预备拍')};
$('loop').onclick=()=>{
 stop();paint();dialog('循环练习',['关闭循环','循环整段','循环当前小节'].map((v,k)=>'<button class="wide '+(k===loop?'on':'')+'">'+v+'</button>').join(''));
 [...$('info').children].forEach((b,k)=>b.onclick=()=>{closeModal();anchor=which(pos);loop=k;if(k===2&&!events.some(n=>which(n.t)===anchor&&isNote(n))&&mode!==0){loop=0;notify('本小节没有需要重新弹奏的音')}go(lo())})
};
$('speed').onclick=()=>{
 let resume=running;stop();paint();
 dialog('练习速度','<p id="tempoText">'+state.bpm+' BPM</p><input id="tempo" aria-label="每分钟拍数" type="range" min="36" max="132" step="1" value="'+state.bpm+'"><p class="row"><button class="sp">慢速 48</button><button class="sp">正常 72</button><button class="sp">快速 96</button></p><button id="apply" class="wide primary">确定</button>');
 $('tempo').oninput=()=>{$('tempoText').textContent=$('tempo').value+' BPM'};
 $('info').querySelectorAll('button.sp').forEach((b,k)=>b.onclick=()=>{$('tempo').value=[48,72,96][k];$('tempo').oninput()});
 $('apply').onclick=()=>{state.bpm=+$('tempo').value;save();closeModal();paint();if(resume)play()}
};
$('volume').onclick=()=>{dialog('音量','<p id="value">'+Math.round(state.vol*100)+'%</p><input type="range" aria-label="音量" min="0" max="100" value="'+Math.round(state.vol*100)+'" id="vol">');$('vol').oninput=()=>{state.vol=+$('vol').value/100;$('value').textContent=$('vol').value+'%';if(master)master.gain.value=state.vol;$('volume').innerHTML=icons[state.vol?'volume-2':'volume-x'];save()}};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('请使用浏览器的全屏功能')}};
$('tip').onclick=()=>{
 stop();paint();let t=events.find(n=>isNote(n))?.t;
 dialog('第 '+pad(i+1)+' 课 · 练习提示','<h3>'+lessons[i][1]+'</h3><p>'+lessons[i][2]+'</p><p class="small">'+(state.custom[i]?'当前使用导入乐谱，指法以导入内容和固定手位为准。':'这里是配合本课知识点的基础练习，不含教材原曲。')+'</p><button class="primary wide" id="locate">找到第一个音并试听</button><button class="wide" id="toggle">本课乐谱</button>');
 $('locate').onclick=()=>{closeModal();go(t,true)};$('toggle').onclick=()=>{closeModal();openFile()}
};
$('help').onclick=$('guide').onclick=()=>{
 stop();paint();showNav(false);dialog('练习指南','<p>每课提供一个独立的基础训练，曲名用于对照教材。内置练习没有收录教材原曲，点击课名下方的灯泡查看知识卡。</p><p><b>示范</b>　播放当前练习，点音符可以定位试听。<br><b>跟弹</b>　按对就前进，播放键试听当前音。<br><b>节奏</b>　预备一小节后，按节拍弹。系统检查音高与起音时机，前后 160 毫秒内算准确。休止和延音时不用按键。</p><p>不开单节循环，从头完整跟弹或准确完成节奏练习后，目录会自动打勾。分手练习不计整课完成。进度和导入数据只保存在当前浏览器。</p><p><b>提示</b>　入门显示音名、唱名和指法。熟练隐藏音名与唱名。挑战只看五线谱。蓝色代表左手，橙色代表右手。指法仅供参考，无法检测实际用指。</p><p><b>快捷键</b>　'+(second?'白键从 C3 起对应 Z X C V B N M，从中央 C 起对应 Q W E R T Y U I。黑键依次为 S D G H J 和 2 3 5 6 7。键盘随本课音域调整，按键映射保持不变。跟弹时，和弦可以逐个按齐。节奏模式需要在同一时间窗口内按齐。':'A S D F G H J K L 对应从左至右九个白键，G 是中央 C。')+'左右方向键切换小节，空格播放或暂停。</p><button id="pick" class="primary wide">导入本课乐谱</button><p class="small"><a href="https://detail.youzan.com/show/goods?alias='+publisher+'" target="_blank" rel="noopener">上海音乐出版社教材</a>'+(second?'':' · <a href="https://lingshengpiano.wixsite.com/home/single-post/thompson-06" target="_blank" rel="noopener">教学大纲</a>')+'</p><p class="small">琴声取自本地 Piano44 练习页的 Salamander Grand Piano 采样，Alexander Holm，<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>。节拍音效由 Sound 生成。插画由 AI 生成。乐谱字体 Bravura，图标 Lucide。</p>');
 $('pick').onclick=()=>{closeModal();openFile()}
};
function openFile(){
 showNav(false);stop();paint();dialog('第 '+pad(i+1)+' 课 · 导入乐谱','<p>选择你有权使用的 MusicXML 文件（.musicxml 或 .xml），导入后本课的示范、跟弹和节奏练习都会使用它。文件只在本机读取。</p><p class="small">支持入门单旋律，F3 至 G4 白键，固定 2/4、3/4 或 4/4 拍，整拍时值。请先去掉伴奏、反复记号和装饰音。中央 C 按谱表分手。</p><button class="primary wide" id="choose">选择 MusicXML 文件</button>'+(state.custom[i]?'<button class="wide" id="restore">移除本课导入，恢复基础练习</button>':'')+'<p id="err" role="alert"></p>');
 $('choose').onclick=()=>$('file').click();if($('restore'))$('restore').onclick=()=>{delete state.custom[i];delete state.done[i+'-xml'];closeModal();load(i)}
}
$('import').onclick=openFile;
function parseXML(str){
 let doc=new DOMParser().parseFromString(str,'application/xml'),parts=[...doc.querySelectorAll('score-partwise>part')],meter,divs,all=[],count;
 const assert=(x,s)=>{if(!x)throw Error(s)},get=(n,q)=>n.querySelector(q)?.textContent.trim();
 assert(parts.length===1||parts.length===2,'请选择包含一至两个声部的未压缩 MusicXML 文件。');
 assert(!doc.querySelector('grace,chord,repeat,transpose,tuplet,unpitched,ornaments'),'请使用没有和弦、反复、移调和装饰音的单旋律。');
 parts.forEach((p,index)=>{
 let ms=[...p.querySelectorAll('measure')],bass=false;
 assert(ms.length>0&&ms.length<=200&&(!count||ms.length===count),'请检查乐谱小节数。');count=ms.length;
 ms.forEach((bar,b)=>{
 divs=+get(bar,'divisions')||divs;
 if(get(bar,'clef sign'))bass=get(bar,'clef sign')==='F';
 if(get(bar,'time beats')){
 let num=+get(bar,'time beats');assert([2,3,4].includes(num)&&+get(bar,'time beat-type')===4&&(!meter||meter===num),'只支持固定的二四、三四或四四拍。');meter=num
 }
 assert(meter&&divs,'文件缺少拍号或时值信息。');
 let offset=0;
 for(let n of bar.children){
 if(!['note','forward','backup'].includes(n.localName))continue;
 let d=+get(n,'duration')/divs;
 if(n.localName==='backup'){offset-=d;continue}
 let t=b*meter+offset;offset+=d;
 assert(Number.isInteger(t)&&Number.isInteger(d)&&d>0&&offset<=meter&&t>=b*meter,'仅支持完整小节和整拍音符。');
 if(n.localName!=='note'||n.querySelector('rest'))continue;
 assert(/^[A-G]$/.test(get(n,'pitch step')),'音符缺少音高信息。');
 let m=(+get(n,'pitch octave')+1)*12+'C D EF G A B'.indexOf(get(n,'pitch step')),k=pitch.indexOf(m);
 assert(k>=0&&m>=53&&m<=67&&!Number(get(n,'pitch alter')),'音符超出 F3 至 G4 的白键范围。');
 let h=m===60?(get(n,'staff')?+get(n,'staff')===2:index===1||bass||!second&&i===1)?'L':'R':m<60?'L':'R';
 let f=+get(n,'fingering')||Math.abs(k-pitch.indexOf(60))+1;
 assert(Number.isInteger(f)&&f>=1&&f<=5,'请检查指法编号。');
 all.push({m,t,d,h,f,tie:!!n.querySelector('[type="start"]:is(tie,tied)'),cont:!!n.querySelector('[type="stop"]:is(tie,tied)')})
 }
 })
 });
 assert(all.length,'文件中没有可练习的音符。');all.sort((a,b)=>a.t-b.t);
 let ev=[],t=0;
 for(let n of all){
 assert(n.t>=t,'检测到同时发声的音，请仅保留学生单旋律。');
 while(t<n.t){let d=Math.min(meter-t%meter,n.t-t);ev.push({m:0,h:n.h,d,t});t+=d}
 ev.push(n);t+=n.d
 }
 while(t<count*meter){let d=meter-t%meter;ev.push({m:0,h:ev.at(-1).h,d,t});t+=d}
 ev.forEach((n,j)=>{if(n.tie)assert(ev[j+1]?.cont&&ev[j+1].m===n.m,'延音线不完整。');if(n.cont)assert(ev[j-1]?.tie,'延音线缺少起点。')});
 return {ev,meter,count}
}
$('file').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;e.target.value='';
 try{if(f.size>4e6)throw Error('请选择小于 4 MB 的文件。');let data=parseXML(await f.text());state.custom[i]=data;delete state.done[i+'-xml'];closeModal();load(i);notify('已将乐谱载入本课')}
 catch(err){$('err').textContent=err.message}
};
let midi,ports=[];
function devices(){
 for(let p of ports)p.onmidimessage=null;
 ports=midi?[...midi.inputs.values()].filter(p=>p.state==='connected'):[];
 for(let p of ports)p.onmidimessage=({data:[cmd,m,v]})=>{if((cmd&240)===144&&v>0&&!$('modal').open)hit(m)};
 $('midi').classList.toggle('on',!!ports.length);$('midi').querySelector('span').textContent=ports.length?'MIDI 已连接':midi?'等待 MIDI':'连接 MIDI'
}
$('midi').onclick=async()=>{
 if(midi){midi.onstatechange=null;for(let p of ports)p.close?.();midi=null;devices();return}
 try{if(!navigator.requestMIDIAccess)throw Error();audioInit();midi=await navigator.requestMIDIAccess();midi.onstatechange=devices;devices();notify(ports.length?'已连接 '+ports.map(p=>p.name).join('、'):'请连接并打开 MIDI 键盘，页面会自动识别')}
 catch{dialog('MIDI 未连接','<p>请用支持 Web MIDI 的浏览器打开网页并允许 MIDI 访问。若本地文件无法申请权限，请用 HTTPS 或 localhost 打开。也可以直接使用屏幕键盘。</p>')}
};
document.onkeydown=e=>{
 if($('modal').open||e.metaKey||e.altKey||e.ctrlKey||e.repeat||e.target.tagName==='SELECT')return;
 if(e.key==='Escape'){showNav(false);return}
 const m=shortcuts.get(e.key.toUpperCase());if(m){hit(m);return}
 if(e.code==='Space'){e.preventDefault();play()}
 if(e.code==='ArrowLeft')$('back').click();if(e.code==='ArrowRight')$('forward').click()
};
matchMedia('(max-width:1020px)').addEventListener('change',()=>showNav(false));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){stop();paint()}});
hydrate();load(i);
ready=loadSamples([...sound,tick],bank,new OfflineAudioContext(1,1,44100),(60-firstSample)/3)
 .then(ok=>{if(!ok)notify('部分音色加载失败，请检查网络后刷新')});
ro.observe($('sheet'));$('volume').innerHTML=icons[state.vol?'volume-2':'volume-x'];
