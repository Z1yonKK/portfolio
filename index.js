(()=>{'use strict';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const root=document.documentElement, home=$('#home'),work=$('#work'),about=$('#about'),menu=$('.nav'),theme=$('#theme'),cv=$('#cv'),light=$('#lightbox');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const media=p=>window.portableMedia?.('media/'+p)||'media/'+p;
const I=(i,more='')=>`<svg class="i ${more}" aria-hidden="true"><use href="#i-${i}"/></svg>`;
const num=(k,n=2)=>String(k).padStart(n,'0'),time=(t)=>num(Math.floor(t/60))+':'+num(Math.floor(t%60));
const chapters=[
 {id:'night',title:'夜叩',category:'AI 悬疑短剧',en:'SHORT FILM',len:'01:35',series:'第一集 · 还阳钱',desc:'七年前，父亲听见儿子在门外呼救，推门后就再也没回来。今夜，同样的敲门声响起，这次站在门里的是儿子。',credit:'故事设计、分镜、生成选片、剪辑与混音',mark:'52 镜',chapters:[[0,'父子约定'],[5.08,'门外是谁'],[20.38,'红绳钱'],[41.25,'两轻一重'],[69.47,'真相']],modes:['看正片','看场景','听分轨']},
 {id:'moying',title:'墨影',category:'AI 短剧工作台',en:'CREATIVE TOOL',len:'00:56',series:'从三声敲门到 52 个镜头',desc:'同一张定妆照，影响了哪几镜？我把角色、场景和声音接到分镜上，让每条连线都能查。发现穿帮，可以回到那一镜调整。',credit:'流程设计、交互设计、AI 辅助开发与演示制作',mark:'个人项目',chapters:[[0,'从剧本开始'],[11.74,'角色定妆'],[20.35,'开拍检查'],[24.82,'连线全景'],[32.05,'切点与声音']],modes:['看演示','看输入','看连线']},
 {id:'orbe',title:'ORBE',category:'法语商品片',en:'PRODUCT FILM',len:'00:36',series:'一张圆形沙发床，八种配色',desc:'先让观众看见面料的纹理，再拆开靠背、坐垫与九枚抱枕。八款颜色用同一角度展示，最后把沙发放回客厅。',credit:'商品卖点梳理、法语文案、AI 辅助三维演示与剪辑',mark:'8 色',chapters:[[0,'织物特写'],[7.58,'轮廓'],[11.22,'结构拆解'],[18.08,'八色切换'],[27.3,'客厅效果']],modes:['看短片','选颜色','看结构']}
];
$('#thumbnails').innerHTML=chapters.map((p,k)=>`<a class="slot" href="#work/${p.id}"><span class="slotpic"><img src="${media('tn-'+p.id+'.webp')}" alt="" width="350" height="198"><small>${p.len}</small></span><span><em>0${k+1} /</em><b>${p.title}</b><span>${p.category}</span></span>${I('up')}</a>`).join('');
let toastId;
function notify(t){const box=$('#toast');box.hidden=false;box.textContent=t;clearTimeout(toastId);toastId=setTimeout(()=>box.hidden=true,2500)}
function setTone(dark){
 root.dataset.tone=dark?'graphite':'paper';
 theme.title=dark?'切换浅色':'切换深色';theme.setAttribute('aria-label',theme.title);
 $('meta[name=theme-color]').content=dark?'#16191e':'#f4f4f0';
}
try{setTone(localStorage.getItem('hzy.folio.theme')==='graphite')}catch{}
theme.onclick=()=>{setTone(root.dataset.tone==='paper');try{localStorage.setItem('hzy.folio.theme',root.dataset.tone)}catch{}};
const wide=$('#wide');
if(!document.fullscreenEnabled)wide.hidden=true;
wide.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}catch{notify('此浏览器暂不支持全屏')}};
document.addEventListener('fullscreenchange',()=>{wide.innerHTML=I(document.fullscreenElement?'exit':'expand');wide.title=document.fullscreenElement?'退出全屏':'全屏展示';wide.setAttribute('aria-label',wide.title)});
const trigger=$('#movnav');
function closeMenu(show=false){menu.classList.toggle('menu',show);trigger.setAttribute('aria-expanded',String(show));trigger.innerHTML=I(show?'close':'drill')}
trigger.onclick=()=>closeMenu(!menu.classList.contains('menu'));
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.top')&&menu.classList.contains('menu'))closeMenu()});
menu.onclick=()=>closeMenu();
function contours(){
 const el=$('#terrain'),ctx=el.getContext('2d'),r=Math.min(devicePixelRatio||1,thin?1.35:2);
 const w=el.offsetWidth,h=el.offsetHeight;
 if(!w||!h)return;
 el.width=Math.round(w*r);el.height=Math.round(h*r);ctx.scale(r,r);
 const step=5,nx=Math.ceil(w/step)+2,ny=Math.ceil(h/step)+2;
 // A synthetic height field, with isolines interpolated at constant intervals.
 const vals=new Float32Array(nx*ny),sn=Math.sin,cs=Math.cos;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const x=i*step/h,y=j*step/h,un=x-w/h;
  let X=un+.115*sn(y*5.1+un*1.9)+.026*sn(12*y+11*un),Y=y+.055*cs(7*un)-.043*sn(8*un+12*y);
  vals[i+nx*j]=10*cs(X*4.8-Y*2)+7*sn(Y*5.6+X*2)+3*sn(X*5.4+Y*6.3)+15*X+1.25*sn(19*X-9*Y)+.4*cs(23*Y+10*X);
 }
 const path=[new Path2D(),new Path2D()];
 for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
   const id=j*nx+i,a=vals[id],b=vals[id+1],c=vals[id+nx+1],d=vals[id+nx],x=i*step,y=j*step;
   for(let z=Math.ceil(Math.min(a,b,c,d));z<=Math.max(a,b,c,d);z++){
    const pts=[];
    if((a<z)!=(b<z))pts.push([x+step*(z-a)/(b-a),y]);
    if((b<z)!=(c<z))pts.push([x+step,y+step*(z-b)/(c-b)]);
    if((c<z)!=(d<z))pts.push([x+step*(z-d)/(c-d),y+step]);
    if((d<z)!=(a<z))pts.push([x,y+step*(z-a)/(d-a)]);
    const p=path[Number(z%5===0)];
    for(let u=0;u+1<pts.length;u+=2){p.moveTo(...pts[u]);p.lineTo(...pts[u+1])}
   }
 }
 const grad=ctx.createLinearGradient(0,0,w,h*.07);
 [0,.13,.31,.5,.72,.95,1].forEach((stop,i)=>grad.addColorStop(stop,`rgba(113,125,127,${[.17,.025,.01,.106,.28,.33,.35][i]})`));
 ctx.strokeStyle=grad;ctx.lineWidth=.78;ctx.stroke(path[0]);ctx.lineWidth=1.1;ctx.stroke(path[1]);
}
let topoId,topoTimer=0;
new ResizeObserver(()=>{clearTimeout(topoTimer);topoTimer=setTimeout(()=>{cancelAnimationFrame(topoId);topoId=requestAnimationFrame(contours)},160)}).observe($('#terrain'));
const rig=$('#rig'),scrub=$('#turn'),cam=$('#camera'),exp=$('#explode'),hint=$('.draghint span'),degrees=$('#degrees');
const cache=new Map(),frames=120,xmax=36;
const url=(x,i)=>media('camera/'+(x?'x'+num(i):'o'+num((i+frames)%frames,3))+'.webp');
let phase=0,lens=0,drag=null,animateId=0,drawId=0,lastRender='',primed=false;
const thin=matchMedia('(max-width:760px)').matches||!!navigator.connection?.saveData;
function preload(x,i) {
 const src=url(x,i);
 if(cache.has(src))return cache.get(src);
 const p=new Image();p.decoding='async';p.src=src;cache.set(src,p);
 if(cache.size>52){for(const key of cache.keys()){if(key!==cam.getAttribute('src')){cache.delete(key);break}}}
 return p;
}
function warm(x,i,dir=1){
 if(navigator.connection?.saveData)return;
 for(const offset of (thin?[dir*6,-dir*6]:[dir,2*dir,3*dir,-dir,-2*dir])){
  const n=i+offset;if(!x||n>=0&&n<=xmax)preload(x,n)
 }
}
function mark(){
 const active=lens>0,deg=active?Math.round(24*Math.sin(lens*Math.PI/72)):phase*3;
 rig.classList.toggle('open',active);rig.style.setProperty('--degree',deg+'deg');
 degrees.textContent=num(deg,3)+'°';scrub.setAttribute('aria-valuenow',deg);
 scrub.setAttribute('aria-valuetext',active?'镜头已拆解':deg+' 度');
 exp.setAttribute('aria-pressed',String(active));$('b',exp).textContent=active?'组装镜头':'拆解镜头';
 hint.textContent=active?'拖动组装':'拖动旋转'
}
function frame(o=0,x=0,dir=1){
 phase=((Math.round(o)%frames)+frames)%frames;lens=Math.max(0,Math.min(xmax,Math.round(x)));
 if(thin){phase=Math.round(phase/6)*6%frames;lens=Math.round(lens/6)*6}
 const active=lens>0;
 const key=active?'x'+lens:'o'+phase;
 if(key===lastRender)return;
 lastRender=key;mark();
 const id=++drawId;
 if(!active&&!phase){cam.src=media('camera/'+(thin?'hero_m.webp':'hero.webp'));return}
 const a=preload(active,active?lens:phase);
 if(a.complete&&a.naturalWidth)cam.src=a.src;
 else a.decode().then(()=>{if(id===drawId)cam.src=a.src}).catch(()=>{if(id===drawId&&a.naturalWidth)cam.src=a.src});
 warm(active,active?lens:phase,dir)
}
function prime(){
 if(primed)return;primed=true;
 warm(false,0);warm(false,0,-1);warm(true,0)
}
scrub.addEventListener('pointerenter',prime);
if(!thin&&'requestIdleCallback'in window)requestIdleCallback(()=>{if(!home.hidden)prime()},{timeout:1400});
if(thin&&!navigator.connection?.saveData)setTimeout(()=>{if(!home.hidden){preload(true,36);preload(true,30)}},2500);
function cancel(){cancelAnimationFrame(animateId);animateId=0}
function move(a,b,ms,fn,done){
 cancel();const t=performance.now(),reducedMotion=reduced.matches||a===b;
 function tick(ts){
  const k=reducedMotion?1:Math.min(1,Math.max(0,(ts-t)/ms));
  fn(a+(b-a)*(.5-.5*Math.cos(Math.PI*k)),b>=a?1:-1);
  if(k<1)animateId=requestAnimationFrame(tick);
  else{animateId=0;done?.()}
 }
 tick(t)
}
function reset(after){
 if(lens)move(lens,0,750,(k,d)=>frame(0,k,d),after);
 else{const start=phase>60?phase-120:phase;move(start,0,Math.min(880,Math.abs(start)*18+150),(k,d)=>frame(k,0,d),after)}
}
function explode(){
 if(lens){reset();return}
 reset(()=>move(0,xmax,1180,(k,d)=>frame(0,k,d)))
}
exp.onclick=explode;$('#reset').onclick=()=>reset();
scrub.ondblclick=()=>reset();
scrub.onpointerdown=e=>{
 if(e.button!==0||drag)return;prime();cancel();
 drag={x:e.clientX,phase,lens,id:e.pointerId,dx:0};scrub.setPointerCapture(e.pointerId)
};
scrub.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dir=dx>=drag.dx?1:-1;drag.dx=dx;
 const unit=Math.min(6,Math.max(2.4,scrub.clientWidth/118));
 if(drag.lens)frame(0,drag.lens-Math.abs(dx)/unit,-1);else frame(drag.phase+dx/unit,0,dir)
};
scrub.onlostpointercapture=()=>{if(!drag)return;const wasLens=drag.lens;drag=null;if(wasLens)move(lens,lens>18?36:0,440,(v,d)=>frame(0,v,d))};
scrub.onkeydown=e=>{
 if(['ArrowLeft','ArrowDown','ArrowRight','ArrowUp'].includes(e.key)){
  e.preventDefault();const d=e.key==='ArrowRight'||e.key==='ArrowUp'?1:-1;
  cancel();if(lens)frame(0,lens+d*3,d);else frame(phase+d*(e.shiftKey?10:1),0,d)
 }else if(e.key==='Home'){e.preventDefault();reset()}else if(e.key==='Enter'||e.key===' '){e.preventDefault();explode()}
};


const find=id=>production.nodes.find(n=>n.id===id);
const linked=id=>production.edges.filter(p=>p[0]===id).map(p=>find(p[1])).filter(Boolean);
let cur=0,mode=0;
const resumeAt=[0,0,0], colors=[['森绿','Vert forêt','#1b5541'],['墨黑','Noir','#151516'],['炭灰','Anthracite','#605e5d'],['珍珠灰','Gris perle','#bdbbbb'],['玫瑰粉','Rose','#eb9393'],['肉桂','Cannelle','#b45334'],['赭黄','Ocre','#e7a358'],['象牙白','Ivoire','#f2eada']];
function stopStage(){
 if(!work.firstChild)return;

 const v=$('video',work);
 if(v)resumeAt[Number(work.dataset.cur)]=v.ended?0:v.currentTime || 0;
 for(const a of $$('video,audio',work)){a.pause();a.removeAttribute('src');a.load()}
 work.replaceChildren();
}
function viewPage(k,m=0){
 stopStage();
 cur=k;mode=m;work.dataset.cur=k;work.dataset.mode=m;
 const p=chapters[k];
 const url=n=>'#work/'+chapters[(k+n+3)%3].id;
 work.innerHTML=`<div class="theater"><div class="fbar"><a href="#home" class="back">${I('arrow','rev')}作品首页</a><span class="vhs">HZY &nbsp; / &nbsp; ${p.en}</span><span class="pnum">0${k+1} <i>/ 03</i></span><div class="switch"><a href="${url(-1)}" class="np" title="上一件作品" aria-label="上一件作品">${I('arrow','rev')}</a><a href="${url(1)}" class="np" title="下一件作品" aria-label="下一件作品">${I('arrow')}</a></div></div>
 <div class="display"><div id="content"></div></div>
 <div class="mctrl"><div class="modes" aria-label="作品内容">${p.modes.map((name,j)=>`<button data-mode="${j}" aria-pressed="${j===m}"><small>0${j+1}</small>${name}</button>`).join('')}</div></div></div>
 <section class="article"><div class="casehead"><div class="kicker"><i class="stripes"></i>${p.category} <span>/</span> ${p.len}</div>
 <h1>${p.title}${k===1?`<img src="${media('moying.svg')}" alt="">`:''}</h1><h2>${p.series}</h2></div>
 <div id="evidence"></div>
 <footer class="tline"><span>下一件</span><a href="${url(1)}">${chapters[(k+1)%3].title} ${I('arrow')}</a></footer></section>`;
 $('.modes',work).onclick=e=>{const b=e.target.closest('button[data-mode]');if(!b||+b.dataset.mode===mode)return;viewPage(cur,+b.dataset.mode);$('.modes [aria-pressed=true]').focus({preventScroll:true})};
 if(!m)movie(p);else if(k===0&&m===1)scene();else if(k===0)sound();else if(k===1&&m===1)inputs();else if(k===1)trace();else if(m===1)palette();else detail();
}
function zoomImg(src,title){
 const i=$('img',light);i.src=src;i.alt=title;$('figcaption',light).textContent=title;light.showModal()
}
function graphButton(label='打开制作画布',id=''){
 return `<a href="#board${id?'/'+id:''}" class="graphlink">${I('graph')}${label}${I('up')}</a>`
}
function showPlayback(){
 const d=$('.display',work);
 if(!d)return;
 const rect=d.getBoundingClientRect();
 if(rect.y<0||rect.bottom>window.innerHeight) d.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'})
}
function movie(p){
 const deck=$('#content',work),aside=$('#evidence',work);
 deck.innerHTML=`<div class="movie"><video preload="none" playsinline poster="${media(p.id+'.webp')}" aria-label="${p.title} · ${p.category}" src="${media(p.id+'.mp4')}"></video><button class="vstart" aria-label="播放${p.title}">${I('play')}</button></div>`;
 aside.innerHTML=`<p class="storytext">${p.desc}</p><p class="credit">${p.credit}</p><div class="chapter-h">片段导航<span>CHAPTERS</span></div><div class="chapters">${p.chapters.map(([t,name],i)=>`<button data-k="${i}"><small>${time(t)}</small><span>${name}</span>${I('play')}</button>`).join('')}</div>${cur===2?`<button class="graphlink" id="tryPalette">${I('parts')}比较八款配色${I('arrow')}</button>`:graphButton(cur===1?'追踪阿鹭的 15 镜':'进入《夜叩》制作画布',cur===1?'fhero':'')}`;
 const v=$('video',deck),go=$('.vstart',deck),buttons=$$('.chapters button',aside),slot=cur;
 let active=-1,wanted=resumeAt[slot]||0;
 function mark(){
  const now=v.ended?0:v.currentTime||wanted;
  let where=0;for(let i=0;i<p.chapters.length;i++)if(now+.03>=p.chapters[i][0])where=i;
  if(active!==where){active=where;buttons.forEach((b,j)=>b.dataset.hot=String(j===where))}
 }
 function play(t){
  showPlayback();if(typeof t==='number'){wanted=t;v.currentTime=t}
  v.play().catch(e=>{if(e.name!=='AbortError'&&v.isConnected){go.hidden=false;notify('请使用播放器下方的播放按钮')}})
 }
 if(wanted)v.currentTime=wanted;
 go.onclick=()=>play(wanted);v.onplay=()=>{go.hidden=true;v.controls=true};v.onended=()=>{wanted=0;go.hidden=false;v.controls=false;mark()};
 v.onclick=()=>{if(!v.controls)play(wanted)};
 v.onpause=()=>{if(v.ended)go.hidden=false};
 v.ontimeupdate=mark;v.onloadedmetadata=()=>{if(wanted&&v.currentTime===0)v.currentTime=wanted;mark()};
 mark();
 buttons.forEach((b,i)=>b.onclick=()=>play(p.chapters[i][0]));
 if(cur===2)$('#tryPalette').onclick=()=>viewPage(2,1);
}
function scene(){
 const stage=$('#content'),aside=$('#evidence'),names=['hall','yard','dining','house'];
 stage.innerHTML=`<div class="compare"><img id="endplate" alt="入镜画面"><img id="baseplate" alt="场景空镜"><span>空景</span><span>入镜</span><div class="blade">◀　▶</div><input type="range" min="0" max="100" value="47" id="wipe" aria-label="空景和入镜画面对照"></div>`;
 aside.innerHTML=`<p class="storytext">${I('spin')} 拖动分隔线，对照空景和人物入镜。看门框、光源和人物位置怎样交代空间。</p><div class="scene-picks">${names.map((n,i)=>`<button data-scene="${n}"><img src="${find('set_'+n).img}" alt=""><span>${find('set_'+n).title.split(' ·')[0]}</span></button>`).join('')}</div><p class="synopsis"></p>${graphButton('在画布看场景参考','hall')}`;
 const panel=$('.compare'),v=$('#wipe');v.oninput=()=>panel.style.setProperty('--wipe',v.value+'%');v.oninput();
 const select=n=>{
  const s=find('set_'+n);$('#baseplate').src=s.img;$('#endplate').src=find('on_'+n).img;
  $('.synopsis',aside).textContent=s.desc;$('.graphlink',aside).href='#board/'+n;
  $$('[data-scene]',aside).forEach(b=>b.setAttribute('aria-pressed',String(n===b.dataset.scene)))
 };
 $$('[data-scene]',aside).forEach(b=>b.onclick=()=>{select(b.dataset.scene);showPlayback()});select(names[0])
}
function sound(){
 const deck=$('#content'),aside=$('#evidence'),ids=['mix1','mix2','mix3'];
 const fx=['fx3','fx2','fx1','fx4'];
 const line=(data,j)=>`<div class="channel c${j}"><button class="solo" aria-label="独听${data.title}" aria-pressed="false">${I('play')}${data.title}</button><div class="wavebar">${data.peaks.map(x=>`<i style="height:${Math.min(100,Math.max(4,parseFloat(x)))}%"></i>`).join('')}<b></b></div></div>`;
 deck.innerHTML=`<div class="console"><div class="shead"><span>${I('in')} 夜叩 <i>/</i> 声音分轨</span><output>00:00</output></div>${ids.map((id,i)=>line(find(id),i)).join('')}<input id="timeline" type="range" aria-label="分轨播放进度" max="94.875" step=".01" value="0"><div class="util"><button id="sum">${I('play')}合听三轨</button><span>点轨道名可单独试听</span><button id="stop" aria-label="复位声音" title="复位声音">${I('reset')}</button></div>${ids.map(n=>`<audio preload="none" src="${find(n).sound}"></audio>`).join('')}</div>`;
 aside.innerHTML=`<p class="storytext">把父子约好的三下敲门声留到七年后。先听见暗号，再看阿鹭的反应。</p><p class="credit">三条整轨可在同一时间点切换。也可以单独播放片中的四处音效。</p><div class="chapter-h">音效采样<span>FOLEY</span></div><div class="chapters">${fx.map((n,j)=>`<button data-fx="${n}"><small>0${j+1}</small><span>${find(n).title}</span>${I('play')}</button>`).join('')}</div><audio class="foley"></audio>${graphButton('在画布试听敲门声','fx3')}`;
 const output=$('output',deck),head=$('#timeline'),sum=$('#sum'),tracks=$$('audio',deck),solos=$$('.solo',deck),fxAudio=$('.foley'),fxb=$$('[data-fx]'),stop=$('#stop');
 // Use the actual final film's audio when listening to the mix. Only one clock plays.
 const master=document.createElement('audio');master.preload='none';master.setAttribute('src',media('night.mp4'));$('.console',deck).append(master);tracks.push(master);
 let now=master,solo=-1,playing=false,sec=0;
 function paintTime(t){
  sec=Math.min(+head.max,Math.max(t,0));head.value=sec;output.textContent=time(sec);
  deck.style.setProperty('--playhead',Math.min(100,sec/+head.max*100)+'%')
 }
 function paintState(){
  solos.forEach((b,i)=>{const active=playing&&i===solo;b.setAttribute('aria-pressed',active);b.firstElementChild.outerHTML=I(active?'pause':'play');b.closest('.channel').classList.toggle('muted',playing&&solo!==-1&&i!==solo)});
  sum.innerHTML=(playing&&solo===-1?I('pause')+'暂停':I('play')+'合听三轨')
 }
 function pause(){
  if(playing&&now.readyState>=1)paintTime(now.currentTime);
  tracks.forEach(a=>a.pause());playing=false;paintState()
 }
 function stopFx(){fxAudio.pause();fxb.forEach(b=>{b.dataset.hot='false';$('svg',b).outerHTML=I('play')})}
 function play(s){
  if(playing&&s===solo){pause();return}
  stopFx();pause();solo=s;playing=true;paintState();
  now=solo===-1?master:tracks[solo];
  if(sec>=+head.max-.04)paintTime(0);
  now.currentTime=sec;
  now.play().catch(e=>{if(e.name!=='AbortError'&&head.isConnected){pause();notify('请再次点击播放')}})
 }
 function seek(t){stopFx();paintTime(t);if(playing)now.currentTime=sec}
 for(const a of tracks){a.ontimeupdate=()=>{if(a===now&&playing&&!a.seeking)paintTime(a.currentTime)};a.onended=()=>{if(a===now){pause();paintTime(0)}}}
 head.oninput=()=>seek(+head.value);stop.onclick=()=>{stopFx();pause();seek(0)};
 solos.forEach((b,k)=>b.onclick=()=>play(k));sum.onclick=()=>play(-1);
 $$('.wavebar',deck).forEach(b=>b.onclick=e=>seek((e.clientX-b.getBoundingClientRect().left)/b.clientWidth*(+head.max)));
 fxb.forEach(b=>b.onclick=()=>{const go=b.dataset.hot!=='true';pause();stopFx();if(go){b.dataset.hot='true';$('svg',b).outerHTML=I('pause');fxAudio.src=find(b.dataset.fx).sound;fxAudio.play().catch(stopFx)}});
 fxAudio.onended=stopFx;paintState()
}

function still(name,title,desc='点击放大'){
 const src=name.includes('/')?name:media(name+'.webp');
 $('#content').innerHTML=`<button class="still" aria-label="放大查看${title}"><img src="${src}" alt="${title}"><span>${I('expand')}${desc}</span></button>`;
 $('.still').onclick=()=>zoomImg(src,title)
}
function inputs(){
 const items=[['inputs','生成前逐镜核对','预备工程的首镜选了父子两人、两张三视图和一处场景。先看清会送入模型的素材，再决定是否改线。'],['cast','角色与三视图','《夜叩》制作时保留了人物参考。三视图在复盘时补绘，用来检查侧面、背面和衣服细节，也可以用于下一次生成。'],['director','单镜调整','在导演台回看选中的一镜，检查画面、提示词和相邻切点。发现问题时，只调整这一镜。']];
 $('#evidence').innerHTML=`<p class="storytext" id="explanation"></p><div class="optionlist">${items.map(([key,label],i)=>`<button data-as="${i}"><img src="${media(key+'.webp')}" alt=""><b>${label}</b>${I('arrow')}</button>`).join('')}</div>${graphButton('看角色三视图','turn_al')}`;
 const show=i=>{const [image,label,desc]=items[i];still(image,label);$('#explanation').textContent=desc;$$('[data-as]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.as===i))};
 $$('[data-as]').forEach(b=>b.onclick=()=>{show(+b.dataset.as);showPlayback()});show(0)
}
function trace(){
 const list=['fhero','fdoors','fmaster','fdad'].map(id=>[find(id),linked(id).filter(n=>n.type==='video').length]);
 $('#evidence').innerHTML=`<p class="storytext">在 210 条连线里找到一张参考图，选中它，就能看见它连到哪些镜头。点击镜号可以回看那一刻。</p><div class="optionlist lines">${list.map(([n,count])=>`<a href="#board/${n.id}"><img src="${n.img}" alt=""><span>${n.title}</span><b>${count} 镜</b>${I('up')}</a>`).join('')}</div>${graphButton('查看 210 条连线')}`;
 $('#content').innerHTML=`<a class="still" href="#board/fhero"><img src="${media('trace.webp')}" alt="阿鹭正面参考图的连线预览"><span>${I('graph')}点开交互画布</span></a>`
}
function palette(){
 $('#content').innerHTML=`<div class="swatchview"><img alt=""><button data-back aria-label="上一种颜色">${I('arrow','rev')}</button><button data-next aria-label="下一种颜色">${I('arrow')}</button></div>`;
 $('#evidence').innerHTML=`<p class="storytext">固定俯拍角度，把八款沙发放在同一位置，让买家只看颜色和面料的差别。</p><div class="sampler"><div><span></span><small></small></div><div class="colors">${colors.map(([c,en,hex],i)=>`<button style="--tint:${hex}" data-color="${i}" aria-label="${c}" title="${c} · ${en}"><i></i></button>`).join('')}</div></div><p class="credit">取自商品片的连续画面。点击色样切换。</p><button class="graphlink" id="jump">${I('play')}播放换色片段${I('arrow')}</button>`;
 let current=0;
 function pick(k){
  k=(k+8)%8;current=k;
  const img=$('.swatchview img');img.src=media('shade'+k+'.webp');img.alt='ORBE · '+colors[k][0];
  $('.sampler span').textContent=colors[k][0]+'　'+colors[k][1];$('.sampler small').textContent='0'+(k+1)+' / 08';
  $$('[data-color]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.color===k))
 }
 pick(0);$('[data-back]').onclick=()=>pick(current-1);$('[data-next]').onclick=()=>pick(current+1);
 $$('[data-color]').forEach(b=>b.onclick=()=>{pick(+b.dataset.color);showPlayback()});
 $('#jump').onclick=()=>{viewPage(2);$('.chapters [data-k="3"]').click()}
}
function detail(){
 const list=[['weave','面料','开场沿着一根滚边绳往后退。先看见编织纹理，再认出这是沙发的边缘。'],['parts','部件','把九枚抱枕、坐垫、靠背和底座逐层分开，加上法语标注，让买家一眼看清包含哪些部件。'],['orbe','摆放','最后把象牙白款放进客厅。边几、地毯和落地灯给圆形沙发提供了大小参照。']];
 $('#evidence').innerHTML=`<p class="storytext" id="matter"></p><div class="optionlist">${list.map(([key,label],i)=>`<button data-cut="${i}"><img src="${media(key+'.webp')}" alt=""><b>0${i+1}　${label}</b>${I('arrow')}</button>`).join('')}</div><button id="partPlay" class="graphlink">${I('play')}播放这一段${I('arrow')}</button>`;
 let k=1;
 function pick(i){k=i;const [key,label,desc]=list[i];still(key,'ORBE · '+label);$('#matter').textContent=desc;$$('[data-cut]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.cut===i))}
 $$('[data-cut]').forEach(b=>b.onclick=()=>{pick(+b.dataset.cut);showPlayback()});pick(1);
 $('#partPlay').onclick=()=>{viewPage(2);$$('.chapters button')[[0,2,4][k]].click()}
}


const email='1102413210@qq.com';
const docs=[['ai','AIGC 内容制作','AI 短剧、分镜、商品视频与墨影制作流程'],['shop','跨境内容运营','TikTok 菲律宾站、法国家居电商与 AI 商品图']];
cv.innerHTML=`<div class="cvhead"><div class="kicker"><i class="stripes"></i>CURRICULUM VITAE</div><button class="exit" data-exit title="关闭" aria-label="关闭简历">${I('close')}</button></div><h2>下载简历</h2><p>黄致远　/　2027 届本科　/　深圳</p><div class="editions">${docs.map(([key,name,text],k)=>`<div class="document"><div><small>0${k+1} &nbsp;·&nbsp; PDF &nbsp;/&nbsp; 2 页</small><h3>${name}实习</h3><p>${text}</p></div><div class="docbuttons"><a href="${media('resume-'+key+'.pdf')}" class="preview" target="_blank" rel="noopener" aria-label="预览${name}简历">${I('eye')}预览</a><a href="${media('resume-'+key+'.pdf')}" download="黄致远_${name}实习.pdf" aria-label="下载${name}简历">${I('download')}下载</a></div></div>`).join('')}</div>`;
about.innerHTML=`<div class="profile-grid"><div class="profile-left"><div class="idbg" aria-hidden="true">HZY</div>
 <div class="hanger"><div class="lanyard"><div>HUANG&nbsp; ZHIYUAN　 /　 2026　 ■　 HZY　</div></div><div class="buckle"></div>
 <div class="badge"><div class="badgeheader"><span>${I('logo')} <i>CREATOR ID</i></span><span>CN — SZ</span></div>
 <div class="photo"><img src="${media('me.webp')}" loading="lazy" alt="黄致远"><span>2027 届</span></div>
 <div class="bname"><b>黄致远</b><p>HUANG ZHIYUAN</p></div><div class="badgebot"><span>AIGC<br>CREATOR</span><i></i></div></div></div>
 <span class="sidenum">ARCHIVE　—　PROFILE　　 / 　　01</span></div>
 <div class="profile-right"><div class="kicker"><i class="stripes"></i>ABOUT ME</div>
 <h1>你好，我是黄致远<span>。</span></h1>
 <p class="biocopy">我在深圳做过菲律宾 TikTok 内容运营，也为法国电商平台制作家居商品图。做短剧时，我想看清一张角色图会影响哪些镜头，就用 AI 辅助开发了「墨影」。</p>
 <div class="study">牡丹江师范学院 <i>/</i> 国际经济与贸易 <i>/</i> 2027 届本科</div>
 <div class="xp">
 <div><small>2026.08 – 12</small><div><b>华宇扬控股</b><span>AI 视觉内容与店铺运营</span><p>把商品比例、配件和语言等问题整理成 7 项检查，商品图合格率从不足 20% 提升到 85%。</p></div></div>
 <div><small>2026.04 – 08</small><div><b>玛尔斯数字传媒</b><span>TikTok 内容运营</span><p>为菲律宾站撰写英语和 Taglish 标题。通过批量混剪，单人日产 500 条，单条最高播放 200 万次。</p></div></div>
 <div><small>2026.01 – 04</small><div><b>宝利丰工业材料</b><span>电商运营助理 · 线上兼职</span><p>制作 1688 和阿里巴巴国际站商品页，回复询盘，跟进打样与交付。</p></div></div>
 </div>
 <div class="badge-actions"><button data-resume class="primary">${I('download')}下载简历${I('arrow')}</button><div class="mail"><small>联系我</small><a href="mailto:${email}">${email}</a><button aria-label="复制邮箱" title="复制邮箱" id="copy">${I('copy')}</button></div></div>
 </div></div>`;
$('#copy').onclick=async()=>{
 let ok=false;
 try{await navigator.clipboard.writeText(email);ok=true}catch{const t=document.createElement('textarea');t.value=email;t.style.cssText='position:fixed;opacity:0;left:0;top:0';document.body.append(t);t.select();try{ok=document.execCommand('copy')}catch{}t.remove()}
 notify(ok?'邮箱已复制':'请长按邮箱复制')
};
const hang=$('.hanger');
$('.profile-left').onpointermove=e=>{
 if(reduced.matches||e.pointerType==='touch')return;
 const b=e.currentTarget.getBoundingClientRect();
 hang.style.setProperty('--tilt',((e.clientX-b.left)/b.width-.5)*9+'deg')
};
$('.profile-left').onpointerleave=()=>hang.style.removeProperty('--tilt');
function silent(){for(const a of $$('video,audio',work))if(!a.paused)a.pause();if($('#stop',work))$('#stop',work).click()}
$$('[data-resume]').forEach(b=>b.onclick=()=>{silent();closeMenu();cv.showModal()});
for(const d of [cv,light]){d.addEventListener('click',e=>{if(e.target===d||e.target.closest('.exit'))d.close()})}
light.addEventListener('close',()=>$('img',light).removeAttribute('src'));


const ops=$('#ops'),audit=$('#audit');
const selling=[
 {src:'weave',label:'细节特写',ask:'面料摸起来什么样？',aim:'单独拍织纹和滚边，让买家看清表面的颗粒、粗细和收边方式。',test:'对照原始细节图核验织法和颜色。材质成分只用供应商已确认的信息。'},
 {src:'parts',label:'配件与结构',ask:'打开包装能收到什么？',aim:'把九枚抱枕、坐垫、靠背和底座分开，用简短的法语标注各个部件。',test:'把画面和清单逐件对照。少一枚抱枕、标错部件或混入其他语言，都要单独返工。'},
 {src:'orbe',label:'使用场景',ask:'摆进客厅会有多大？',aim:'把完整的沙发放回自然光下，用地毯、边几和落地灯提供大小参照。',test:'先按实物尺寸核长宽高，再比对旁边家具的尺度。场景配饰须与随附配件分清。'}
];
const localized=[
 {src:'ochre',label:'开场提问',time:'00—03″',en:'One sofa. Nine cushions. Which one are you grabbing first?',tl:'Siyam ang unan. Alin ang una mong yayakapin?',note:'先让观众数抱枕，用产品外形制造一个能立刻回答的问题。'},
 {src:'shade0',label:'展示选择',time:'03—08″',en:'Forest green or ivory? Same sofa, two very different moods.',tl:'Forest green o ivory? Iisang sofa, ibang vibe.',note:'固定机位切换颜色，观众可以直接比较两款。商品链接也要指向相应款式。'},
 {src:'orbe',label:'引导互动',time:'08—12″',en:'Which shade would you put in your living room?',tl:'Anong kulay ang bagay sa sala mo?',note:'把产品放回真实使用场景，让观众带着自己的客厅配色做选择。'}
];
const auditList=[['语言','只保留法语。检查重音符号、拼写和乱码。'],['纯图','需要无字的画面，不留图标、文字、标志或水印。'],['比例','先核长宽高，再看产品与门、桌和地砖的相对大小。'],['一致性','对照白底图，核颜色、材质、结构和配件数量。'],['构图','产品不缺边，机位符合图型要求，卖点与注释不拥挤。'],['内容规范','检查价格、促销、竞品标志和未经证实的功能描述。'],['返工','标记出错的位置和原因，修正对应的一行，再单独出图复核。']];
const presets=['卖点总览','核心功能','有人场景','无人场景','细节特写','配件与视角','尺寸规格','优势对比','安装步骤','包装清单','操作说明','使用痛点','室内氛围','户外或夜景','质感收尾','复合卖点','多窗细节','复合尺寸','安全场景','白底主图'];
function method(tab){
 audit.innerHTML=`<div class="cvhead"><div class="kicker"><i class="stripes"></i>AI VISUALS / FR</div><button class="exit" data-exit aria-label="关闭工作方法">${I('close')}</button></div>
 <h2>${tab?'7 项出图检查':'20 种出图模板'}</h2>
 ${tab?`<ol class="criteria">${auditList.map(([k,v],i)=>`<li><small>0${i+1}</small><b>${k}</b><span>${v}</span></li>`).join('')}</ol>`:`<p>先把白底图、尺寸、配件和卖点按商品填入表格。再按用途选择图型，给每一格指定机位、构图与文字要求。</p><ol class="presets">${presets.map((s,i)=>`<li><small>${num(i+1)}</small>${s}</li>`).join('')}</ol>`}
 <button class="graphlink" id="moreMethod">${tab?'查看 20 种图型':'下一步，查看质检项'}${I('arrow')}</button>`;
 if(!audit.open)audit.showModal();audit.scrollTop=0;
 $('#moreMethod').onclick=()=>method(!tab);$('.exit',audit).onclick=()=>audit.close()
}
audit.onclick=e=>{if(e.target===audit)audit.close()};
function processPage(tk){
 const stories=tk?localized:selling;
 const facts=tk?[['180','个账号'],['500','条 / 单人日产'],['200万','单条最高播放']]:[['20','张 / SKU'],['<20%','改进前合格率'],['85%','改进后合格率']];
 ops.innerHTML=`<div class="ops-head"><div><div class="kicker"><i class="stripes"></i>FIELD NOTES <span>/</span> 2026</div>
 <h1>运营案例</h1></div><div class="market"><a href="#ops" aria-current="${!tk}">法国 · 家居商品图</a><a href="#ops/tiktok" aria-current="${tk}">菲律宾 · TikTok</a></div></div>
 <div class="ops-grid"><div class="ops-left"><div class="ops-screen"><img alt=""><button aria-label="放大示例">${I('expand')}</button></div>
 <div class="ops-pick">${stories.map((s,j)=>`<button data-step="${j}"><small>0${j+1}</small><span>${s.label}</span></button>`).join('')}</div>
 <p class="fine">${tk?'英文与 Taglish 文案是用个人作品 ORBE 做的改写示例。':'画面取自个人作品 ORBE，用于演示图型与检查方法。'} 数据为对应实习期间的工作结果。</p></div>
 <div class="ops-right">
 <div class="opstit">${tk?'玛尔斯数字传媒':'华宇扬控股'}<span>${tk?'2026.04 – 08':'2026.08 – 12'}</span></div>
 <h2>${tk?'同一件商品，换个说法':'一款商品，怎么批量出图？'}</h2>
 <p class="ops-intro">${tk?'我为菲律宾站写脚本和标题，用 MARS GLOBAL 批量混剪、整理发布素材，在飞书里排期核对。两个月带货佣金超过 4 万元。':'只给一张参考图时，沙发容易走样。我把多角度图片拼在一起，在钉钉 AI 表格中加入尺寸和配件约束，按图型出图，再按 7 项标准抽检。'}</p>
 <div class="numbers">${facts.map(([n,v])=>`<div><strong>${n.replace('<','&lt;')}</strong><span>${v}</span></div>`).join('')}</div>
 <div id="example"></div>
 <div class="ops-actions">${tk?`<a class="graphlink" href="#work/orbe">${I('play')}看法语原片${I('up')}</a><a href="#about" class="secondary">实习经历${I('arrow')}</a>`:`<button class="graphlink" id="showAudit">${I('check')}7 项质检${I('up')}</button><button id="showList" class="secondary">20 种图型${I('up')}</button>`}</div></div></div>`;
 const pick=i=>{
  const s=stories[i],img=$('.ops-screen img');
  img.src=media(s.src+'.webp');img.alt='ORBE · '+s.label;
  $('.ops-screen button').onclick=()=>zoomImg(img.src,img.alt);
  $$('[data-step]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.step===i));
  $('#example').innerHTML=tk?`<h3>${s.time}　${s.label}</h3><blockquote lang="en"><small>EN</small>${s.en}</blockquote><blockquote lang="fil"><small>PH</small>${s.tl}</blockquote><p>${s.note}</p>`:`<h3>${s.ask}</h3><p>${s.aim}</p><p><b>质检重点</b>　${s.test}</p>`
 };
 $$('[data-step]').forEach(b=>b.onclick=()=>pick(+b.dataset.step));pick(tk?0:1);
 if(!tk){$('#showAudit').onclick=()=>method(true);$('#showList').onclick=()=>method(false)}
}


// The reel is local. Decode its media only on first use, especially in the portable file.
const showreel=$('#showreel');
const reelButton=$('#open-reel');
const parts10=[['night','夜叩',2.50],['moying','墨影',14],['orbe','ORBE',24.5]];
function shutReel(){
 const v=$('video',showreel);
 if(v){v.pause();v.removeAttribute('src');v.load();v.remove()}
 showreel.replaceChildren();
}
function openReel(){
 if(showreel.open)return;
 silent();closeMenu();
 showreel.innerHTML='<div class="rbar"><strong id="rname"><i class="stripes"></i>作品速览</strong><small>HZY　 /　 00:38</small><button class="exit" type="button" aria-label="关闭速览" autofocus>'+I('close')+'</button></div><video controls playsinline preload="metadata" poster="'+media('reel_poster.webp')+'" aria-label="黄致远作品速览，夜叩、墨影和 ORBE"></video><div class="vload">视频加载中…</div><div class="rfoot">'+
  parts10.map(([name,title,t],i)=>'<button type="button" data-rtime="'+t+'" aria-label="跳到'+title+'"><span>0'+(i+1)+'</span> '+title+'</button>').join('')+
  '<a class="rmore" href="#work/night">完整作品 '+I('up')+'</a></div>';
 const player=$('video',showreel);
 const cues=$$('button[data-rtime]',showreel);
 const more=$('.rmore',showreel);
 function updatePart(){
  let n=-1;
  for(let j=0;j<parts10.length;j++)if(player.currentTime>=parts10[j][2]-.01)n=j;
  if(player.currentTime>=34.5)n=-1;
  cues.forEach((el,i)=>{
   if(n===i)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current')
  });
  more.href='#work/'+(parts10[n]?.[0]||'night');
 }
 player.addEventListener('canplay',()=>{const q=$('.vload',showreel);if(q)q.remove()},{once:true});
 player.addEventListener('timeupdate',updatePart);
 player.addEventListener('ended',updatePart);
 const start=()=>player.play().catch(()=>{});
 for(const btn of cues)btn.onclick=()=>{player.currentTime=Number(btn.dataset.rtime);updatePart();start()};
 $('button.exit',showreel).onclick=()=>showreel.close();
 more.addEventListener('click',()=>showreel.close());
 showreel.showModal();
 player.src=media('reel.mp4');start()
}
reelButton.onclick=openReel;
showreel.addEventListener('close',()=>{if(!showreel.open)shutReel()});
showreel.addEventListener('click',e=>{if(e.target===showreel)showreel.close()});
window.addEventListener('pagehide',()=>{if(showreel.open){showreel.close();shutReel()}});


let board=null,boardFrom='#home',previous='#home',suppress=false;
function openBoard(id){
 silent();
 const back=previous;
 if(!back.startsWith('#board'))boardFrom=back;
 let previousFocus=document.activeElement;
 board=window.MoyingMap.open(production,{cssPath:'map.css',initial:find(id)?id:'',close(){
  board=null;previousFocus?.focus?.({preventScroll:true});if(suppress)return;
  if(location.hash.startsWith('#board')){
    if(history.state?.fromHzy)history.back();
    else {history.replaceState(null,'',boardFrom);previous=boardFrom;route(false,true)}
  }
 }});
 if(back&&!back.startsWith('#board'))history.replaceState({fromHzy:!fresh},'',location.href)
}
let boardLoading=false;
function switchBoard(id){
 if(window.MoyingMap&&window.production){openBoard(id);return}
 if(boardLoading)return;boardLoading=true;notify('正在加载制作画布…');
 const load=(src)=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=no;document.head.appendChild(e)});
 load('credits.js').then(()=>load('map.js')).then(()=>{boardLoading=false;if(location.hash.startsWith('#board'))openBoard(id)}).catch(()=>{boardLoading=false;notify('画布文件加载失败，请检查网络')});
}
let fresh=true;
function route(force=false,keep=false){
 closeMenu();for(const d of [cv,light,audit,showreel])if(d.open)d.close();
 const hash=location.hash||'#home',pieces=hash.slice(1).split('/');
 const page=['about','work','board','ops'].includes(pieces[0])?pieces[0]:'home';
 if(board){suppress=true;board.close();board=null;suppress=false}
 for(const a of $$('.nav a')){if(a.dataset.tab===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 if(page==='board'){
  if(fresh&&home.hidden)home.hidden=false;
  switchBoard(pieces[1]);document.title='夜叩 · 制作画布 / 黄致远';
 }else{
  const pageNode=page==='home'?home:page==='work'?work:page==='ops'?ops:about;
  const k=Math.max(0,chapters.findIndex(c=>c.id===pieces[1]));
  const returning=(keep||previous.startsWith('#board'))&&!pageNode.hidden&&(page!=='work'||(work.firstChild&&cur===k));
  if(page!=='home')cancel();
  for(const v of [home,work,about,ops])v.hidden=v!==pageNode;
  if(page==='ops'&&!returning)processPage(pieces[1]==='tiktok');
  if(page==='work'){
   if(!returning)viewPage(k,Math.min(2,Math.max(0,parseInt(pieces[2])||0)));
  } else if(work.firstChild)stopStage();
  document.title=page==='work'?chapters[k].title+' · 黄致远的作品':page==='ops'?'运营案例 · 黄致远':page==='about'?'关于我 · 黄致远':'黄致远 · 个人作品集';
  if(!returning){document.documentElement.scrollTop=0;document.body.scrollTop=0}
  if(page==='home'&&(!returning||force))contours()
 }
 previous=hash;fresh=false;root.dataset.location=page;
}
window.addEventListener('hashchange',()=>route());
window.addEventListener('pagehide',silent);
window.addEventListener('keydown',e=>{
 if(board||cv.open||light.open||audit.open||showreel.open)return;
 if(e.key==='Escape'){if(menu.classList.contains('menu')){closeMenu();trigger.focus()}else if(!home.hidden)reset();else location.hash='home';return}
 if(work.hidden||e.altKey||e.ctrlKey||e.metaKey||/^(INPUT|VIDEO|AUDIO|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){location.hash='work/'+chapters[(cur+(e.key==='ArrowLeft'?2:1))%3].id;e.preventDefault()}
 if(e.code==='Space'&&mode===0&&e.target===document.body){e.preventDefault();const v=$('video',work);if(v.paused)v.play().catch(()=>{});else v.pause()}
});
document.querySelector('.nav [data-tab=work]').addEventListener('click',e=>{
 if(!work.hidden&&cur===0&&mode!==0&&location.hash==='#work/night')viewPage(0)
});
route();


})();

if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
