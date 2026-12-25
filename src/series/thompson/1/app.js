'use strict';
const {icons,art,sound,tick}=@DATA@;
const $=id=>document.getElementById(id),pad=n=>String(n).padStart(2,'0'),hands={L:'左手',R:'右手'},finger=['','拇指','食指','中指','无名指','小指'],pitch=[53,55,57,59,60,62,64,65,67],names='FGABCDEFG',sol=['Fa','Sol','La','Si','Do','Re','Mi','Fa','Sol'],dur=['','四分','二分','附点二分','全'],stageNames=['认识中央 C','食指登场','中指登场','无名指登场','五指练习'],stageOf=i=>i<4?0:i<8?1:i<12?2:i<20?3:4;
const lessons=[
['请弹吧（右手）','中央 C · 右手 1 指 · 全音符','找到两颗相邻的黑键，它们左边的白键是 C。高音谱表下加一线上的中央 C 用右手拇指弹，数满四拍再弹下一个。',4,'R1',4],
['请弹吧（左手）','中央 C · 左手 1 指 · 全音符','低音谱表上加一线也是中央 C。换左手拇指弹同一个白键，手腕保持放松。',4,'L1',4],
['爷爷的大钟','二分音符 · 每个音占两拍','空心符头加符干是二分音符。数到第一拍和第三拍时落键，左右手轮流练。',4,'R1 L1',2],
['莫卡辛软皮鞋舞','四分音符 · 每拍弹一次','实心符头加符干是四分音符。让左、右手拇指轮流落下，四拍间隔均匀。',4,'R1 L1',1],
['火车','D（Re）· 右手 2 指','中央 C 右边紧挨着的白键是 D。右手食指轻轻落下，拇指留在中央 C 上方。',4,'R2',1],
['海军工兵','B（Si）· 左手 2 指','从中央 C 向左走一个白键是 B。用左手食指弹，认准低音谱表最上面一条线的上方。',4,'L2',2],
['小矮人进行曲','二四拍 · 强、弱','每小节两拍。第一拍略重，第二拍轻一点。两只手交替时保持步子一样长。',2,'R2 L2',1],
['小矮人舞曲','三四拍 · 附点二分音符','二分音符右边的小圆点让它多占一拍。弹一次，数完一、二、三，下一小节再换手。',3,'R2 L2',3],
['玛丽有只小羔羊','E（Mi）· 右手 3 指','高音谱表第一线是 E，在中央 C 右侧第二个白键。用右手中指弹，手腕不用跟着抬高。',4,'R3',1],
['伞兵','A（La）· 左手 3 指','低音谱表最上面一条线是 A。把左手拇指放在中央 C 上，中指自然对准左侧第二个白键。',4,'L3',1],
['越过山坡','二四拍 · 双手 3 指交替','先在两只手上找到中指。每拍换一次手，让声音像脚步一样均匀。',2,'R3 L3',1],
['雷格泰姆舞','切分节奏 · 中间的长音','这一组时值是一拍、两拍、一拍。第二拍开始的长音跨过第三拍，别在第三拍重新触键。',4,'R3',1,'sync'],
['排钟','低音 G（Sol）· 左手 4 指','低音谱表第四间的 G 在中央 C 左侧第三个白键。用左手无名指弹，其他手指自然弯曲。',4,'L4',2],
['滑稽面孔','左右手交替 · 保持拍子','先找准下一只手要弹的键。切换时让上一只手放松，不要抢下一拍。',4,'L4 R3',1],
['老麦克唐纳','同音反复 · 轻重变化','连续弹同一个音时先让琴键回弹。找出每小节的第一拍，试着弹得比其他拍稍重一点。',4,'L4',1],
['拔河','休止符 · 停手不停拍','看到休止符就抬手，心里继续数拍。依次练习休息一拍、两拍和一小节，下一次落键要准时。',4,'R1 L1',1,'rest'],
['教堂管风琴','F（Fa）· 右手 4 指','高音谱表第一间的 F 在一组三颗黑键左侧。右手无名指落下时，小指也保持放松。',4,'R4',2],
['扬基歌','双手 4 指 · 强弱对比','左手无名指对准低音 G，右手无名指对准 F。换手时仍然听清每一小节的强拍。',2,'R4 L4',1],
['把我带回弗吉尼故乡','弱拍起音 · 切分节奏','用左手练习切分。轻声数四拍，第二拍弹下去的音一直保持到第三拍结束。',4,'L3',1,'sync'],
['摘棉花的老人','延音线 · 过小节不重弹','弧线连接两个相同音高时，只弹第一个音，把两个音的时值相加。先看清弧线的终点再松手。',4,'R4',2,'tie'],
['《自新大陆》交响曲主题','高音 G（Sol）· 右手 5 指','高音谱表第二线是 G。右手拇指在中央 C，小指放到右侧第四个白键上，手腕别向外翻。',4,'R5',2],
['军号响','右手 1、3、5 指 · 分解练习','先摆好右手五指位置。拇指、中指和小指分别对应 C、E、G，每次只动需要弹奏的手指。',4,'R1 R3 R5',1,'finger'],
['划呀划','三四拍 · 均匀交替','左右手轮流弹，第一拍稍重。数到三时准备好下一小节的第一拍。',3,'R5 L4',1],
['有谁知道我的忧愁','长音与呼吸 · 双手换音','每个长音都要数完整。准备换手时，留意新音在高音谱表还是低音谱表。',4,'L4 R5',2],
['乘黄包车','低音 F（Fa）· 左手 5 指','低音谱表第四线是 F。左手拇指对准中央 C，小指轻轻落到左侧第四个白键上。',4,'L5',1],
['班卓琴手','左手 5、3、1 指 · 分解练习','左手小指、中指和拇指分别对应 F、A、中央 C。练习时手掌保持稳定，三个音尽量一样清楚。',4,'L5 L3 L1',1,'finger'],
['公主圆舞曲','三四拍 · 强、弱、弱','每小节第一拍轻轻落稳，然后用两个轻拍带过。左右手交换时继续保持三拍的律动。',3,'L5 R5',1]
];
// Basic mechanical drills only. Each task repeats one concept for four bars.
function drill(i){
 const [,,,meter,pattern,len,kind]=lessons[i],seq=pattern.split(' '),ev=[];
 let count=kind==='finger'?3:4;
 for(let b=0;b<count;b++){
 let lengths=kind==='sync'?[1,2,1]:kind==='rest'?[[1,-1,1,-1],[2,-2],[-4],[1,-1,1,-1]][b]:Array(meter/len).fill(len);
 let t=b*meter;
 for(const d of lengths){
 const [h,f]=seq[kind==='finger'?b:ev.filter(e=>e.m).length%seq.length],m=d>0?pitch[4+(h==='R'?1:-1)*(f-1)]:0;
 ev.push({t,d:Math.abs(d),h,m,f:+f,tie:kind==='tie'&&t%8===2,cont:kind==='tie'&&t%8===4});t+=Math.abs(d)
 }}
 return {ev,meter,count}
}
let state={i:0,hint:0,done:{},custom:{},mode:0,vol:.76,bpm:72,met:true},storage=true;
try{Object.assign(state,JSON.parse(localStorage.getItem('qinyu.primer.v1'))||{})}catch{storage=false}
function save(){try{localStorage.setItem('qinyu.primer.v1',JSON.stringify(state))}catch{storage=false;$('caption').textContent='当前浏览器无法保存进度，本次练习仍可继续。'}}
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
 html+='<div class="stage">第'+ '一二三四五'[s]+'阶段　'+stageNames[s]+'<span>'+group.filter(k=>state.done[k+(state.custom[k]?'-xml':'')]).length+' / '+group.length+'</span></div>'
 }
 html+='<button title="'+name+'" data-id="'+j+'" class="lesson '+(i===j?'active':'')+'" aria-current="'+(i===j?'step':'false')+'"><small>'+pad(j+1)+'</small><img alt="" decoding="async" fetchpriority="low" data-src="'+art[j]+'"><strong>'+name+'</strong>'+(done?icons['circle-check']:'<span class="ring"></span>')+'</button>'
 });
 $('list').innerHTML=html;
 $('list').querySelectorAll('img').forEach(img=>thumbnails.observe(img));
 $('progress').textContent='已完成 '+total+' / 27';$('fill').style.width=total/27*100+'%';
 if(scroll){let a=$('list').querySelector('.active');if(a.offsetTop<$('list').scrollTop+140||a.offsetTop+75>$('list').scrollTop+$('list').clientHeight+110)$('list').scrollTop=Math.max(0,a.offsetTop-$('list').offsetTop-85)}
}
function showNav(yes){if(yes&&running){stop();paint()}document.body.classList.toggle('open',yes);$('veil').hidden=!yes;if(yes)nav(true)}
$('navBtn').onclick=()=>showNav(true);$('hideNav').onclick=$('veil').onclick=()=>showNav(false);
$('list').onclick=e=>{let b=e.target.closest('button');if(b)load(+b.dataset.id)};
function load(j){
 stop();showNav(false);i=state.i=j;part='';loop=0;anchor=0;score=state.custom[i]||drill(i);meter=score.meter;end=meter*score.count;
 $('title').textContent=lessons[i][0];$('focus').textContent=lessons[i][1];$('source').textContent=(state.custom[i]?'已导入乐谱':'课前基础练习')+'　·　'+meter+'/4 拍';$('art').src=art[i];$('stage').textContent=stageNames[stageOf(i)];$('number').textContent='第 '+pad(i+1)+' 课';$('prev').disabled=!i;$('next').disabled=i===26;
 $('part').value='';$('handLabel').hidden=new Set(score.ev.filter(n=>n.m).map(n=>n.h)).size<2;
 $('hint').selectedIndex=hint;nav(true);setMode(mode);save()
}
function setMode(m){
 stop();mode=state.mode=m;marks={};complete=false;pos=lo();page=-1;feedback=0;allowDone=true;
 events=score.ev.map(n=>part&&n.h!==part?{...n,m:0,tie:false,cont:false}:{...n});
 if(mode===1){pos=nextNote(pos);if(pos>=hi()){loop=0;pos=nextNote(0)}}
 [...$('modes').children].forEach((b,j)=>{b.classList.toggle('on',m===j);b.setAttribute('aria-pressed',j===m)});
 $('caption').textContent=storage?['点音符试听或定位，空格键播放或暂停。金色圆点标记中央 C。','按对琴键后自动前进。可用屏幕、MIDI 或电脑键盘 A S D F G H J K L。','按播放后先数一小节。跟着拍点弹，休止时不按键。'][m]:'当前浏览器无法保存进度。';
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
function draw(){
 let w=$('sheet').clientWidth;
 per=w<430?(meter===4&&events.some(n=>n.d===1)?1:2):w<655?2:4;
 page=Math.floor(which(pos<0?startAt:pos)/per)*per;
 let bars=Math.min(score.count-page,per),W=82+Math.max(128*bars,Math.min(188*bars,w/1.16)),bw=(W-82)/bars;
 let s='<svg viewBox="0 0 '+W+' 188" fill="#22302c" style="color:#34423f" role="group">';
 for(let y of [30,116]){
 for(let j=0;j<5;j++)s+=line(17,y+10*j,W-5,y+10*j,.82);
 s+=glyph(23,y+(y===30?30:10),y===30?'e050':'e062')+glyph(57,y+10,'e08'+meter)+glyph(57,y+30,'e084')
 }
 s+=line(17,30,17,156,1.4)+glyph(0,156,'e000',126);
 for(let j=0;j<bars;j++){
 let b=page+j,x=77+bw*j,r=x+bw;
 s+=label(x+7,17,b+1,'#91988e',10)+line(r,30,r,156,b===score.count-1?3:1);
 if(b===score.count-1)s+=line(r-5,30,r-5,156);
 let group=events.filter(n=>which(n.t)===b);
 for(let h of ['L','R']){
 let y=h==='L'?136:50;
 if(!group.some(n=>n.h===h&&n.m)&&(group.some(n=>n.m)||h!==(part||group[0]?.h))){s+=glyph(x+bw/2-6,y-10,'e4e3');continue}
 for(let n of group){
 
 let u=x+14+(n.t%meter+n.d/2)*(bw-28)/meter,rest=!n.m||n.h!==h,d=n.d,yy=rest?y+(d===4?-10:0):(h==='L'?106:80)-(pitch.indexOf(n.m)-4)*5,dx=d===4?9:6;
 let gw=(bw-28)*d/meter;
 if(!rest||!n.m)s+='<g class="note '+h+'" data-t="'+n.t+'" tabindex="0" role="button" aria-label="第'+(b+1)+'小节第'+(n.t%meter+1)+'拍"><rect class="band" x="'+(u-gw/2)+'" y="'+(y-36)+'" width="'+gw+'" height="74" rx="8" fill="transparent"/><g class="sym">';
 else s+='<g fill="#88918a">';
 if(!rest&&n.m===60)s+=line(u-dx-4,yy,u+dx+4,yy,1.3);
 s+=glyph(u-dx,yy,rest?(d===4?'e4e3':d===1?'e4e5':'e4e4'):d===4?'e0a2':d===1?'e0a4':'e0a3');
 if(!rest&&d!==4){let side=h==='R'?1:-1;s+='<path stroke="none" d="M'+(u+side*5.9-.6)+' '+(yy-side)+'v'+(-side*33)+'h1.2v'+(side*33)+'Z"/>'}
 if(d===3)s+='<circle cx="'+(u+12)+'" cy="'+(yy%10===0?yy-5:yy)+'" r="1.75"/>';
 if(!rest&&hint!==2&&!n.cont)s+=label(u,h==='R'?21:180,n.f,h==='R'?'#ce602e':'#197c9b',13);
 if(!rest&&(n.tie||n.cont)){
 let dir=h==='R'?1:-1;
 for(let z of [1,-1])if(z===1?n.tie:n.cont){
 let other=events[events.indexOf(n)+z],to=which(other.t)===b?z*(d+other.d)*(bw-28)/meter/4:(z===1?r-u:x-u);
 let a=u+z*4,c=u+to;
 s+='<path d="M'+a+' '+(yy+dir*7)+' Q'+((a+c)/2)+' '+(yy+dir*13)+' '+c+' '+(yy+dir*11)+'" stroke="currentColor" stroke-width="1.5" fill="none"/>'
 }}
 s+=!rest||!n.m?'</g></g>':'</g>'
 }
 }
 }
 $('sheet').innerHTML=s+'</svg>'
}
function handView(h,n){
 let reverse=h==='L',active=n&&n.m&&n.h===h?n.f:0;
 let p='<svg viewBox="0 0 134 123" aria-hidden="true"><g '+(reverse?'transform="translate(134 0) scale(-1 1)"':'')+'>';
 let fingers=[[17,62],[42,23],[65,13],[88,21],[111,39]];
 p+='<path d="M40 111Q31 104 23 89L8 65Q3 56 11 51Q19 46 26 55L32 64V24Q32 12 42 12Q52 12 52 24V48L55 14Q55 3 65 3Q75 3 75 14V48L78 21Q78 10 88 10Q98 10 98 21V56L101 39Q101 28 111 28Q121 28 121 39V75Q121 99 106 111Q73 124 40 111Z" fill="currentColor" fill-opacity=".075" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>';
 if(active){let [x,y]=fingers[active-1];p+='<circle cx="'+x+'" cy="'+y+'" r="11" fill="currentColor"/>'}
 p+='</g>';fingers.forEach(([x,y],j)=>p+=label(reverse?134-x:x,y+4,j+1,j===active-1?'white':'currentColor',13));
 return p+'</svg><span>'+hands[h]+'</span>'
}
for(let m=53;m<=67;m++){
 let k=pitch.indexOf(m),b=document.createElement('button');b.className='key'+(k<0?' black':'');b.dataset.m=m;b.id='k'+m;
 if(k<0)b.style.left=(pitch.filter(p=>p<m).length/9*100)+'%';
 else b.innerHTML='<b></b><span>'+names[k]+'</span><small>'+sol[k]+'</small>';
 b.setAttribute('aria-label',(k<0?'黑键 '+m:names[k]+(m<60?3:4)));$('keys').append(b)
}
function say(s,bad=false,ms=0){clearTimeout(feedbackTimer);if(ms)feedbackTimer=setTimeout(()=>{feedback=0;paint()},ms+15);feedback=ms?performance.now()+ms:0;$('message').textContent=s;$('message').classList.toggle('bad',bad)}
function paint(){
 let shown=which(pos<0?startAt:pos);if(page===-1||shown<page||shown>=page+per)draw();
 const n=cur(pos<0?startAt:pos),bar=which(pos<0?startAt:pos),beat=(Math.floor(pos)%meter+meter)%meter,k=n?pitch.indexOf(n.m):-1;
 document.querySelectorAll('.note').forEach(g=>{let t=+g.dataset.t;g.classList.toggle('current',!!n&&n.t===t&&pos>=0);for(let c of ['correct','missed'])g.classList.toggle(c,marks[t]===c)});
 $('beats').innerHTML=Array.from({length:meter},(_,j)=>'<b class="'+(j===beat&&pos<end?'now':'')+'">'+(j+1)+'</b>').join('');
 $('bar').textContent=pos<0?'预备拍':(bar+1)+' / '+score.count+' 小节';
 $('duration').textContent=pos<0?'准备开始':n?(n.cont?'延续':n.m?dur[n.d]+'音符':'休止')+' · '+n.d+' 拍':'已结束';
 for(const [h,id] of [['L','left'],['R','right']]){
 const el=$(id);el.hidden=hint===2;el.classList.toggle('off',!n||n.h!==h||!n.m);if(hint!==2)el.innerHTML=handView(h,n)
 }
 for(let m of pitch){let b=$('k'+m),active=n&&n.m===m&&hint!==2;b.classList.toggle('target',!!active);b.classList.toggle('L',!!active&&n.h==='L');b.querySelector('b').textContent=active?n.f:'';b.querySelectorAll('span,small').forEach(el=>el.hidden=hint!==0)}
 let text=pos<0?'准备 · '+(beat+1):!n?mode===0?'示范结束，试试跟弹吧':complete?'练习完成，再来一遍吧':'本轮结束，再练一次吧':n.cont?'保持，不用重新弹':!n.m?'休止 · 等待 '+n.d+' 拍':hint===2?'看谱弹奏':hands[n.h]+' '+n.f+' 指 · '+finger[n.f]+(hint===0?'　'+names[k]+' ('+sol[k]+')':'');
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
 let click=m<3,index=click?sound.length:Math.round((m-54)/3);
 if(!bank[index])return;
 let src=ac.createBufferSource(),g=ac.createGain();src.buffer=bank[index];src.playbackRate.value=click?(m===1?1.23:.94):2**((m-54-index*3)/12);
 src.connect(g);g.connect(master);g.gain.setValueAtTime(click?(m===1?.42:.23):level*.87,time);g.gain.setTargetAtTime(0,time+len,.028);src.start(time);src.stop(time+len+.17);voices.add(src);src.onended=()=>{voices.delete(src);g.disconnect()}
}
function stop(){stamp++;running=false;clearInterval(timer);for(let v of voices)try{v.stop()}catch{} voices.clear();if(pos<0)pos=startAt}
function finish(){
 stop();pos=end;feedback=0;
 if(mode!==0&&allowDone&&!part&&loop!==2&&events.filter(isNote).every(n=>marks[n.t]==='correct')){
 state.done[doneKey()]=true;complete=true;save();nav()
 }
 paint();if(mode!==0&&part)say('分手练习结束，试试双手吧');else if(mode===1&&!complete)say('已到结尾，从头练完即可打勾')
}
function runBeat(t){
 if(state.met||t<startAt)tone(t%meter===0?1:2,.15,origin+t*spd());
 const n=cur(t);
 if(mode===0&&n?.m&&(isNote(n)&&n.t===t||t===startAt||t===lo())&&t>=0){
 let last=n;while(last.tie&&last.t+last.d<hi())last=cur(last.t+last.d);
 tone(n.m,(Math.min(hi(),last.t+last.d)-t)*spd()*.96,origin+t*spd(),t%meter===0?1:.8)
 }}
function update(){
 let t=(ac.currentTime-origin)/spd();
 if(mode===2&&t>=startAt)for(let n of events){
 if(isNote(n)&&n.t>=startAt&&n.t<hi()&&!marks[n.t]&&t>n.t+.4){marks[n.t]='missed';say('错过这一拍',true,320);paint()}
 }
 if(t>=hi()){
 if(!loop){finish();return}
 origin+=(hi()-lo())*spd();startAt=scheduled=lo();t=(ac.currentTime-origin)/spd();marks={};pos=lo();paint()
 }
 scheduled=Math.max(scheduled,Math.ceil(t-.20/spd()));while(scheduled<hi()&&scheduled<=t+.12/spd())runBeat(scheduled++);
 let q=t<startAt&&mode===2?Math.max(-meter,Math.floor(t-startAt)):Math.max(startAt,Math.floor(t+0.0001));
 if(pos!==q||feedback&&performance.now()>feedback){pos=q;paint()}
}
async function play(){
 if(running){stop();feedback=0;paint();return}
 if(pos>=hi()){pos=lo();marks={};allowDone=true;complete=false}
 feedback=0;
 let ticket=++stamp;await audioInit();if(ticket!==stamp)return;
 if(mode===1){pos=nextNote(pos);paint();let n=cur(pos);if(n?.m)tone(n.m,n.d*spd());return}
 running=true;startAt=mode===2?which(pos)*meter:Math.floor(pos);
 if(mode===2)for(let k of Object.keys(marks))if(+k>=startAt)delete marks[k];
 let lead=mode===2?meter:0;scheduled=startAt-lead;pos=lead?-lead:startAt;origin=ac.currentTime+.045-scheduled*spd();paint();timer=setInterval(update,15);update()
}
function go(t,sample=false){
 stop();pos=Math.max(0,Math.min(end-1,t));anchor=which(pos);marks={};feedback=0;complete=false;allowDone=pos===0;
 if(mode===1){pos=nextNote(pos);if(pos>=hi()){loop=0;pos=nextNote(t);if(pos===end)pos=nextNote(0)}}
 paint();if(sample){const n=cur(t),ticket=stamp;if(n?.m)audioInit().then(()=>{if(ticket===stamp)tone(n.m,n.d*spd())})}
}
$('back').onclick=()=>go((which(pos)-1)*meter);$('forward').onclick=()=>go((which(pos)+1)*meter);$('reset').onclick=()=>go(lo());$('play').onclick=play;
$('sheet').onclick=e=>{let g=e.target.closest('.note');if(g)go(+g.dataset.t,true)};
$('sheet').onkeydown=e=>{if(e.key==='Enter')e.target.closest('.note')?.dispatchEvent(new MouseEvent('click',{bubbles:true}))};
function hit(m){
 audioInit().then(()=>tone(m));let b=$('k'+m);if(b){b.classList.add('pressed');setTimeout(()=>b.classList.remove('pressed'),150)}
 if(mode===0||pos>=end)return;
 if(mode===1){
 const n=cur(pos);if(!n||n.m!==m){say('再试一次，看看音符的位置',true,850);return}
 marks[n.t]='correct';pos=nextNote(pos+1);feedback=0;
 if(pos>=hi()){if(loop){marks={};pos=nextNote(lo())}else{finish();return}}
 paint()
 }else if(running){
 const t=(ac.currentTime-origin)/spd();if(t<startAt-.4)return;
 const n=events.find(x=>isNote(x)&&x.t>=startAt&&x.t<hi()&&Math.abs(x.t-t)<=.4);
 if(!n){say(cur(t)?.m?'等下一拍':'休止时不弹',true,450);allowDone=false;return}
 if(m!==n.m){say('音高不对',true,450);allowDone=false;return}
 if(marks[n.t]){say('这一拍已经弹过了',true,450);allowDone=false;return}
 const delta=(t-n.t)*spd();let ok=Math.abs(delta)<=.16;
 marks[n.t]=ok?'correct':'missed';say(ok?'准确！':delta<0?'早了一点':'晚了一点',!ok,450);paint()
 }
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
 stop();paint();showNav(false);dialog('练习指南','<p>每课提供一个独立的基础训练，曲名用于对照教材。内置练习没有收录教材原曲，点击课名下方的灯泡查看知识卡。</p><p><b>示范</b>　播放当前练习，点音符可以定位试听。<br><b>跟弹</b>　按对就前进，播放键试听当前音。<br><b>节奏</b>　预备一小节后，按节拍弹。系统检查音高与起音时机，前后 160 毫秒内算准确。休止和延音时不用按键。</p><p>不开单节循环，从头完整跟弹或准确完成节奏练习后，目录会自动打勾。分手练习不计整课完成。进度和导入数据只保存在当前浏览器。</p><p><b>提示</b>　入门显示音名、唱名和指法。熟练隐藏音名与唱名。挑战只看五线谱。蓝色代表左手，橙色代表右手。指法仅供参考，无法检测实际用指。</p><p><b>快捷键</b>　A S D F G H J K L 对应从左至右九个白键，G 是中央 C。左右方向键切换小节，空格播放或暂停。</p><button id="pick" class="primary wide">导入本课乐谱</button><p class="small"><a href="https://detail.youzan.com/show/goods?alias=1yk56ywnx7xsh" target="_blank" rel="noopener">上海音乐出版社教材</a> · <a href="https://lingshengpiano.wixsite.com/home/single-post/thompson-06" target="_blank" rel="noopener">教学大纲</a></p><p class="small">琴声取自本地 Piano44 练习页的 Salamander Grand Piano 采样，Alexander Holm，<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>。节拍音效由 Sound 生成。插画由 AI 生成。乐谱字体 Bravura，图标 Lucide。</p>');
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
 assert(k>=0&&!Number(get(n,'pitch alter')),'音符超出 F3 至 G4 的白键范围。');
 let h=m===60?(get(n,'staff')?+get(n,'staff')===2:index===1||bass||i===1)?'L':'R':m<60?'L':'R';
 let f=+get(n,'fingering')||Math.abs(k-4)+1;
 assert(f>=1&&f<=5,'请检查指法编号。');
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
 let k='ASDFGHJKL'.indexOf(e.key.toUpperCase());if(k>=0){hit(pitch[k]);return}
 if(e.code==='Space'){e.preventDefault();play()}
 if(e.code==='ArrowLeft')$('back').click();if(e.code==='ArrowRight')$('forward').click()
};
matchMedia('(max-width:1020px)').addEventListener('change',()=>showNav(false));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){stop();paint()}});
hydrate();load(i);
ready=loadSamples([...sound,tick],bank,new OfflineAudioContext(1,1,44100),2)
 .then(ok=>{if(!ok)notify('部分音色加载失败，请检查网络后刷新')});
ro.observe($('sheet'));$('volume').innerHTML=icons[state.vol?'volume-2':'volume-x'];
