/* 墨影 | read-only production map. Only real edges from the open canvas are rendered. */
(()=>{
'use strict';
const types={char:'角色',scene:'场景',frame:'画面',shot:'分镜',video:'视频',audio:'声音',final:'成片'};
const color=['#80e1bc','#7dcade','#edae75','#a5adff','#eb9cc4','#eed589'];
const esc=v=>String(v??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const num=i=>('0'+i).slice(-Math.max(2,String(i).length)), time=t=>num(Math.floor(t/60))+':'+num(Math.floor(t%60))+'.'+Math.floor((t%1)*10);
const tag=n=>n.folio?.kind, pic=n=>n.cover||n.img, short=s=>String(s||'').replace(/^\s*(?:镜头\s*)?\d+\s*[·.、　:：\-]?\s*/,'');
const safeUrl=s=>/^(?:\/(?!\/)|(?:media|data|audio|assets)\/|data:(image\/(?:jpeg|png|webp)|audio\/mpeg);base64,|blob:)/i.test(s||'')?esc(s):'';
const mark='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.6"><rect x="2" y="8" width="6" height="8" rx="1"/><rect x="16" y="2" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M8 12c7 0 1-7 8-7M8 12c7 0 1 7 8 7"/></svg>';
function mapData(nodes,links,pathOf,book,chapter){
 const title=nodes.find(n=>n.type==='final'&&n.data.folio?.kind==='master')?.title||[book,chapter].filter(Boolean).join(' / ');
 const list=nodes.map(n=>{
   const d=n.data||{},f=d.folio||{},a=d.cue7||{};
   return {id:String(n.id),type:n.type,title:n.title||types[n.type],order:a.no||d.order||(+d.prepIndex+1)||0,
     img:d.poster||d.result_thumb||d.thumb||(n.type==='frame'||n.type==='char'||n.type==='scene'?pathOf(d.result_path||d.local_path):'')||'',
     sheet:d.sheet||'',desc:a.desc||d.humanDesc||d.shotNote||d.desc||d.note||f.story||d.sub||'',dur:a.length||d.editLength||d.dur||d.seconds||0,at:a.at,role:d.role,
     folio:{kind:f.kind,shot:f.shot,slot:f.slot,category:f.category,label:f.label,mate:f.mate,credit:f.credit},members:d.members||[],
     peaks:Array.isArray(d.peaks)?d.peaks:[],sound:n.type==='audio'?pathOf(d.local_path):'',movie:n.type==='final'?pathOf(d.result_path):'',bind:d.prepBind||null};
 });
 return {title,nodes:list,edges:links.map(e=>[String(e.from),String(e.to)])};
}
function build(g){
 const all=g.nodes.filter(n=>n.type!=='group'),groups=g.nodes.filter(n=>n.type==='group');
 const index=new Map(all.map(n=>[n.id,n])),links=g.edges.filter(([a,b])=>index.has(a)&&index.has(b));
 const pre=new Map(),post=new Map();
 for(const n of all){pre.set(n.id,[]);post.set(n.id,[])}
 for(const [a,b]of links){post.get(a).push(index.get(b));pre.get(b).push(index.get(a))}
 const by=t=>all.filter(n=>n.type===t).sort((a,b)=>(a.order||0)-(b.order||0));
 const parts=[],cols=[],pos=new Map(),used=n=>pos.has(n.id);
 const people=by('char'),scenes=by('scene'),frames=by('frame'),sounds=by('audio'),movies=by('final'),vs=by('video'),shots=by('shot');
 const isPack=movies.some(n=>tag(n)==='master');
 const ref=frames.filter(n=>!tag(n)&&!(n.role==='first'&&pre.get(n.id).some(x=>x.type==='shot')&&!isPack));
 const shotFor=v=>pre.get(v.id)?.find(n=>n.type==='shot')||pre.get(v.id)?.flatMap(n=>n.type==='frame'?pre.get(n.id):[]).find(n=>n.type==='shot');
 const fit=(nodes,x,y,w,cols,gap,h)=>nodes.forEach((n,i)=>box(n,x+i%cols*((w+gap)/cols),y+Math.floor(i/cols)*(h+gap),(w+gap)/cols-gap,h));
 function box(n,x,y,w,h){if(n&&!used(n))pos.set(n.id,{n,x,y,w,h})}
 function area(text,tone,x,y,w,h){parts.push({text,tone,x,y,w,h})}
 function col(text,sub,tone,x,w){cols.push({text,sub,tone,x,w})}
 let y=74,x=0;
 const band=(name,tone,nodes,w,columns=3,h=72)=>{
  if(!nodes.length)return;
  const height=42+Math.ceil(nodes.length/columns)*(h+8);
  area(name,tone,x,y,w,height);fit(nodes,x+10,y+33,w-20,columns,8,h);
  y+=height+15;
 };
 const cast=[...people,...frames.filter(n=>tag(n)==='sheet')],sets=[...scenes,...frames.filter(n=>['set','stage'].includes(tag(n)))];
 const props=frames.filter(n=>tag(n)==='prop');
 const cW=278;
 if(cast.length||sets.length||props.length){
   col('定妆与造境','ASSETS',0,x,cW);
   if(cast.length){
     const paired=people.flatMap(n=>[n,...cast.filter(t=>t.folio?.mate===n.id&&t.type==='frame')]);
     const rows=paired.length>people.length?paired.concat(cast.filter(n=>!paired.includes(n))):cast;
     const multi=rows.length>12?3:2;
     band('人物  /  '+people.length+' 个角色',0,rows,cW,multi,paired.length>people.length?75:99);
   }
   const s=sets.filter(n=>n.type==='scene').flatMap(n=>[n,...post.get(n.id).filter(t=>tag(t)==='stage').flatMap(t=>[t,...post.get(t.id).filter(z=>tag(z)==='set')])]);
   band('空间  /  '+scenes.length+' 个场景',1,[...s,...sets.filter(n=>!s.includes(n))],cW,sets.length>6?3:2,sets.length>6?64:85);
   band('叙事线索',2,props,cW,Math.min(4,props.length),66);
   x+=cW+70
 }
 const mix=sounds.filter(n=>n.folio?.category==='完整分轨'),fx=sounds.filter(n=>!mix.includes(n));
 if(ref.length||fx.length){
   y=74;
   const w=306;
   col(ref.length?'镜头参考':'声音设计',ref.length?'REFERENCES':'SOUND',2,x,w);
   const bands=groups.filter(n=>/^[A-Z]([ \u3000]|$)/.test(n.title));
   for(const a of bands){const children=a.members.map(k=>index.get(k)).filter(n=>n&&ref.includes(n)&&!used(n));band(a.title,2,children,w,3,63)}
   band('关键帧与参考图',2,ref.filter(n=>!used(n)),w,3,65);
   band('对白与环境声',4,fx,w,2,42);
   x+=w
 }else x=Math.max(0,x-70);
 const hasPrev=x>0;
 x+=hasPrev?(vs.length>8?244:133):0;
 const start=x;
 const segments=[];
 if(isPack){
   for(const a of groups){const kids=a.members.map(k=>index.get(k)).filter(n=>n?.type==='video'&&!segments.some(z=>z.nodes.includes(n)));if(kids.length)segments.push({text:a.title,nodes:kids})}
 }
 const rest=vs.filter(n=>!segments.some(s=>s.nodes.includes(n)));
 const per=vs.length<12?3:vs.length<25?4:5;
 for(let i=0;i<rest.length;i+=per){
   const nodes=rest.slice(i,i+per);
   segments.push({text:'镜头 '+num(i+1)+(nodes.length>1?'  —  '+num(i+nodes.length):''),nodes})
 }
 const ncols=Math.max(1,Math.ceil(Math.sqrt(segments.length/3.6))),nrows=Math.max(1,Math.ceil(segments.length/ncols));
 const bw=vs.length<=12?365:355,space=27,step=vs.length<=12?186:139;
 const cw=(bw+space)*ncols-space;
 if(segments.length)col('分镜与镜头','SHOT LIST   /   '+num(vs.length),3,x,cw);
 segments.forEach((s,i)=>{
  const l=start+Math.floor(i/nrows)*(bw+space),t=74+i%nrows*step;
  area(s.text, [3,1,0,2][Math.floor(i/3)%4],l,t,bw,step-15);
  const cell=(bw-12)/s.nodes.length;
  s.nodes.forEach((v,j)=>{
   const sh=shotFor(v),u=l+10+j*cell;
   if(sh)box(sh,u,t+32,cell-8,19);
   const shH=sh?28:0;
   box(v,u,t+32+shH,cell-8,step-56-shH);
  })
 });
 x+=segments.length?cw:0;
 if(movies.length||mix.length){
   x+=segments.length?150:0;y=74;
   col(movies.length?'成片与分轨':'声音分轨','MIX',0,x,208);
   if(segments.length>3)y+=Math.min(214,Math.max(0,nrows*step*.45-160));
   band('时间线输出',0,movies,208,1,140);
   band('独立声轨',4,mix,208,1,54);
   x+=208;
 }
 const left=all.filter(n=>!used(n));
 if(left.length){
  const sx=Math.max(0,x-340);
  const sy=Math.max(74,...parts.filter(p=>p.x+p.w>sx).map(p=>p.y+p.h+16));
  x=sx;y=sy;
  band('其余节点  /  '+left.length,5,left,340,3,66)
 }
 const w=Math.max(380,...parts.map(p=>p.x+p.w),...cols.map(p=>p.x+p.w)),h=Math.max(255,...parts.map(p=>p.y+p.h));
 const paths=links.map(([a,b])=>{
   const u=pos.get(a),v=pos.get(b),s=u.n;
   const out=post.get(a),inc=pre.get(b);
   const fan=(nodes,key,amt)=>nodes.length<2?0:(nodes.findIndex(n=>n.id===key)/(nodes.length-1)-.5)*amt;
   let x=u.x+u.w,y=u.y+u.h*.48+fan(out,b,u.h*.46),ex=v.x,ey=v.y+v.h*.48+fan(inc,a,v.h*.6);
   const small=Math.abs(v.x-u.x)<3&&Math.abs(v.y-u.y-u.h)<20;
   if(small){x=u.x+u.w/2;y=u.y+u.h;ex=v.x+v.w/2;ey=v.y}
   let bend=Math.max(Math.abs(ex-x)*.39,8);
   if(ex<=x)bend=Math.min(152,Math.abs(ey-y)*.27+20);
   const d=small?'M'+[x,y]+' L'+[ex,ey]:'M'+[x,y]+' C'+[x+bend,y+fan(out,b,26),ex-bend,ey+fan(inc,a,14),ex,ey];
   return {a,b,d,type:s.type}
 });
 function explore(id,dir){
   const keys=new Set([id]);
   for(const key of keys)for(const n of dir.get(key)||[])keys.add(n.id);
   return keys
 }
 function trace(id){return new Set([...explore(id,pre),...explore(id,post)])}
 const count=id=>Array.from(explore(id,post)).filter(k=>index.get(k)?.type==='video').length;
 const popular=[...ref,...people,...scenes].filter(n=>count(n.id)>0).sort((a,b)=>count(b.id)-count(a.id));
 return {w,h,index,pre,post,all,cols,parts,pos,paths,vs,movies,trace,count,popular,isPack,shotFor}
}


function open(data,opt={}){
 const m=build(data);
 const el=document.createElement('div');el.id='moying-graph';document.body.append(el);
 const r=el.attachShadow({mode:'open'}),$=q=>r.querySelector(q),qa=q=>Array.from(r.querySelectorAll(q));
 const icon=key=>'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+({fit:'M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5',close:'M6 6l12 12M6 18L18 6',minus:'M5 12h14',plus:'M5 12h14M12 5v14',play:'M6 4v16l13-8Z',loc:'M4 20 10 4 20 14 4 20Z',down:'M5 9l7 7 7-7',back:'M19 12H5m6-6-6 6 6 6'}[key])+'"/></svg>';
 const css=opt.css?'<style>'+opt.css+'</style>':'<link rel="stylesheet" href="'+esc(opt.cssPath||'/static/studio-map.css?v=10')+'">';
 const coord=(p,c)=>`left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h||48}px;--tone:${color[c||0]}`;
 const cat=n=>({sheet:'三视图 · 补绘',set:'空景',stage:'入镜',prop:'道具细节',cast:'角色设定'}[tag(n)]||(n.role==='first'?'首帧':types[n.type]||'素材'));
 const wave=n=>`<div class="wave">${(n.peaks||[]).filter((_,i)=>i%Math.ceil(n.peaks.length/47||1)===0).map(v=>'<i style="height:'+Math.min(100,Math.max(6,(+v||0)))+'%"></i>').join('')}</div>`;
 const poster=n=>safeUrl(pic(n))?`<img decoding="async" alt="" src="${safeUrl(pic(n))}">${safeUrl(n.sheet)?'<img class="sheet" alt="" src="'+safeUrl(n.sheet)+'">':''}`:'';
 const master=m.movies.find(n=>safeUrl(n.movie));
 const nlabel=n=>n.type==='shot'?(n.desc||n.title):n.title;
 const tiles=Array.from(m.pos.values()).map(p=>{
  const n=p.n,video=n.type==='video',shot=n.type==='shot',a=n.type==='audio';
  const tone={char:0,scene:1,frame:2,shot:3,video:3,audio:4,final:0}[n.type];
  const name=video?short(n.title)||n.title:shot?'S '+num(n.order||m.vs.findIndex(v=>m.shotFor(v)===n)+1):n.title;
  const count=['char','scene','frame'].includes(n.type)?m.count(n.id):0;
  return `<button aria-label="${esc(n.title)}" class="tile ${n.type} ${n.sheet?'pair':''} ${['sheet','set','stage'].includes(tag(n))?'contain':''}" data-id="${esc(n.id)}" title="${esc(nlabel(n))}${count?' · '+count+' 镜':''}" style="${coord(p,tone)}">
  ${shot?'':a?wave(n):'<div class="image">'+(poster(n)||'<span class="blank">'+esc(video?(m.shotFor(n)?.desc||'待生成'):cat(n))+'</span>')+'</div>'}
  <span class="cap">${esc(name)}</span>${count?'<b>'+count+'</b>':''}${video&&pic(n)?'<i class="vp">▶</i>':''}</button>`
 }).join('');
 const winner=m.popular[0];
 const targets=m.popular.map(n=>`<option value="${esc(n.id)}">${esc(n.title)} · ${m.count(n.id)} 镜</option>`).join('');
 const tot=m.paths.length;
 r.innerHTML=css+`<dialog aria-label="镜头连线全景">
 <header><div class="brand">${mark}<span>墨影</span><i></i><b>连线全景</b></div><span class="project">${esc(data.title)}</span><div class="right">
 ${winner?'<select aria-label="按素材追踪" id="lookup"><option value="">按素材追踪</option>'+targets+'</select>':''}
 ${master?'<button class="film" data-a="film">'+icon('play')+'<span>看成片</span></button>':''}
 ${opt.permanent?'':'<button aria-label="关闭全景" data-a="close">'+icon('close')+'</button>'}
 </div></header>
 <main><div id="plane" tabindex="0" aria-label="滚轮缩放，拖动平移，点选素材追踪连接">
 <div id="world" style="width:${m.w}px;height:${m.h}px">
 ${m.cols.map((c,i)=>`<div style="${coord(c,c.tone)}" class="column"><em>${num(i+1)}</em><b>${esc(c.text)}</b><small>${esc(c.sub)}</small></div>`).join('')}
 ${m.parts.map(p=>`<div class="patch" style="${coord(p,p.tone)}"><strong>${esc(p.text)}</strong></div>`).join('')}
 <svg id="wires" aria-hidden="true" width="${m.w}" height="${m.h}" xmlns="http://www.w3.org/2000/svg">${m.paths.map(p=>`<path d="${p.d}" class="${p.type}"/>`).join('')}</svg>
 ${tiles}</div>
 </div>
 <aside hidden></aside>
 <div class="quick"><div>${winner?'常用参考':'节点导览'} <small>双指缩放　·　轻点查看</small></div><section>${(m.popular.length?m.popular:m.all).slice(0,9).map(n=>`<button data-to="${esc(n.id)}">${poster(n)}<span>${esc(n.title)}<small>${m.count(n.id)} 镜</small></span></button>`).join('')}</section></div><div class="hint" hidden></div>
 <div class="zoom"><button data-a="minus" aria-label="缩小">${icon('minus')}</button><button id="pct" data-a="fit" title="适应窗口">100%</button><button data-a="plus" aria-label="放大">${icon('plus')}</button><i></i><button data-a="fit" aria-label="查看全景">${icon('fit')}</button></div>
 </main>
 <footer><div class="counts"><b>${m.vs.length}</b> 镜头<i></i><b>${tot}</b> 条连线 <span>　${m.all.length} 节点 / ${data.nodes.length-m.all.length} 组</span></div>
 <div class="help">拖动平移　·　滚轮缩放　·　点选节点追踪</div>
 ${winner?`<button data-a="popular">追踪 ${esc(winner.title)}　<b>${m.count(winner.id)} 镜 ↗</b></button>`:''}
 </footer>
 <section hidden class="screen"><div><b></b><button data-a="back">${icon('back')} 返回全景</button></div><video controls playsinline preload="none"></video></section>
 </dialog>`;
 const win=$('dialog'),plane=$('#plane'),world=$('#world'),panel=$('aside'),lookup=$('#lookup'),hint=$('.hint'),video=$('video'),screen=$('.screen');
 const cards=qa('button[data-id]'),wires=qa('#wires path'),tmap=new Map(cards.map(c=>[c.dataset.id,c]));
 const ctrl=new AbortController();
 let chosen='',scale=1,left=0,top=0,min=.08,move=0,block=false,autofit=true,mode='all',lastView=0,lastHover='',isClosed=false;
 const snapshot=()=>({scale,left,top,width:m.w,height:m.h,active:chosen});
 function paint(anim=false){
   world.classList.toggle('smooth',!!anim);
   world.style.transform=`translate3d(${left}px,${top}px,0) scale(${scale})`;$('#pct').textContent=Math.round(scale*100)+'%';
   world.classList.toggle('far',scale<.74);
 }
 function frame(rect,anim=true){
   const w=plane.clientWidth,h=plane.clientHeight;
   const padding=w<700?12:25;
   scale=Math.max(.015,Math.min(2,(w-2*padding)/rect.w,(h-2*padding-12)/rect.h));
   left=w/2-(rect.x+rect.w/2)*scale;top=(h-6)/2-(rect.y+rect.h/2)*scale;
   paint(anim)
 }
 function fit(anim=true){
   autofit=true;frame({x:0,y:0,w:m.w,h:m.h},anim);min=Math.min(.22,scale*.64)
 }
 function zoom(k,x=plane.clientWidth/2,y=plane.clientHeight/2,animate=false){
   autofit=false;const v=Math.min(4,Math.max(min,k*scale)),f=v/scale;
   left=x-(x-left)*f;top=y-(y-top)*f;scale=v;paint(animate)
 }
 function focus(id,anim=true){
   const p=m.pos.get(id);if(!p)return;
   autofit=false;frame({x:p.x-138,y:p.y-98,w:p.w+276,h:p.h+196},anim)
 }
 function highlight(id){
   const keys=id?m.trace(id):null;
   world.classList.toggle('active',!!keys);
   cards.forEach(c=>{c.classList.toggle('lit',!!keys?.has(c.dataset.id));c.classList.toggle('current',c.dataset.id===id)});
   wires.forEach((w,i)=>{const p=m.paths[i];w.classList.toggle('lit',!!keys?.has(p.a)&&keys.has(p.b))})
 }
 function chips(nodes,videoLabels=false){
  return nodes.map(n=>`<button data-to="${esc(n.id)}" title="${esc(n.title)}">${esc(videoLabels?num(n.order||m.vs.indexOf(n)+1):n.title)}</button>`).join('')
 }
 function reset(){
   panel.querySelector('audio')?.pause();chosen='';lastHover='';panel.hidden=true;panel.replaceChildren();
   if(lookup)lookup.value='';highlight('');hint.hidden=true;mode='all';world.classList.remove('only');if(autofit)fit()
 }
 function choose(id){
   const n=m.index.get(id);if(!n)return;
   panel.querySelector('audio')?.pause();hint.hidden=true;chosen=id;lastHover='';highlight(id);panel.hidden=false;
   if(lookup)lookup.value=m.popular.includes(n)?id:'';
   const ins=m.pre.get(id),outs=m.post.get(id),keys=m.trace(id),v=m.vs.filter(o=>keys.has(o.id)),rel=n.type==='video'?n:(n.type==='shot'?v[0]:m.vs.find(x=>x.order===n.folio?.shot));
   const numShots=m.count(id);
   const info=tag(n)==='sheet'?'成片后补绘，供后续重拍参考。':n.type==='audio'?n.folio?.category||'音频素材':tag(n)==='set'?n.folio.credit||'场景设定':n.sheet?'同一角色节点包含定妆和三视图。':'';
   const dur=rel?.at!=null?'成片 '+time(+rel.at):'';
   const a=safeUrl(n.sound),linked=ins.length+outs.length;
   panel.innerHTML=`<div class="sideTitle"><span>${esc(cat(n))}　/　${linked} 条直连</span><button data-a="reset" aria-label="清除选择">${icon('close')}</button></div>
   <div class="body"><h2>${esc(n.title)}</h2>
   ${poster(n)?'<div class="big">'+poster(n)+'</div>':''}
   ${a?'<audio controls preload="none" src="'+a+'"></audio>':''}
   <p>${esc(n.desc||'')}</p>${info?'<small>'+esc(info)+'</small>':''}
   ${n.type==='video'&&ins.some(o=>o.type==='shot')&&ins.flatMap(o=>o.type==='shot'?m.pre.get(o.id):[]).some(t=>['char','scene'].includes(t.type))?'<h4>分镜引用</h4><div class="chips">'+chips([...new Set(ins.flatMap(o=>o.type==='shot'?m.pre.get(o.id):[]).filter(t=>['char','scene'].includes(t.type)))])+'</div>':''}
   ${ins.length?'<h4>输入　'+ins.length+'</h4><div class="chips">'+chips(ins)+'</div>':''}
   ${outs.some(o=>o.type!=='video')?'<h4>流向</h4><div class="chips">'+chips(outs.filter(o=>o.type!=='video'))+'</div>':''}
   ${v.length&&n.type!=='video'&&(v.length>1||['char','scene','frame'].includes(n.type))?'<button data-a="compare" class="wall-enter">'+icon('fit')+' 同屏对照 · '+v.length+' 镜</button>':''}
   ${v.length&&n.type!=='video'?'<h4>'+(n.type==='final'?'合成镜头':numShots?'关联镜头':'上游镜头')+'　'+v.length+'</h4><div class="chips sceneNos">'+chips(v,true)+'</div>':''}
   ${!linked&&!info?'<small>未接线</small>':''}
   </div><div class="actions">${master&&(rel?.at!=null||n===master)?`<button class="film" data-a="cue">▶　${dur?'回看 '+dur:'播放成片'}</button>`:''}
   <button data-a="only" aria-pressed="${mode==='only'}">只看关联</button><button data-a="focus">放大节点</button>
   ${opt.locate?'<button data-a="locate">在画布定位 ↗</button>':''}</div>`;
   panel.dataset.at=rel?.at||0;panel.scrollTop=0;
   if(autofit)fit();else{
    const p=m.pos.get(id);
    if(p.x*scale+left>plane.clientWidth-20||(p.x+p.w)*scale+left<20||p.y*scale+top>plane.clientHeight-20||(p.y+p.h)*scale+top<20)focus(id)
   }
 }
 // Read-only contact sheet built from exactly the same graph traversal as the inspector.
 const wall=document.createElement('section');
 wall.className='wall';wall.hidden=true;wall.setAttribute('aria-label','同屏对照');win.append(wall);
 let takes=[],watch=-1,spot=null,counter=0,returnTarget=null;
 const hasTime=o=>!!master&&o?.at!=null&&Number.isFinite(Number(o.at))&&Number(o.at)>=0&&Number(o.dur)>0;
 const labelOf=o=>num(o.order||m.vs.indexOf(o)+1)+'　'+short(o.title);
 const openWall=()=>{
  const source=m.index.get(chosen);
  if(!source)return;
  const ids=m.trace(chosen);
  takes=m.vs.filter(o=>ids.has(o.id));
  if(!takes.length)return;
  returnTarget=r.activeElement;
  panel.querySelector('audio')?.pause();
  wall.hidden=false;watch=-1;
  for(const e of Array.from(win.children))if(e!==wall)e.inert=true;
  wall.innerHTML=`<div class="whead"><button data-a="leave">${icon('back')} 返回连线</button><strong>同屏对照</strong><span>${takes.length} 镜</span><small class="helpkey">点击缩略图放大　·　左右键切换</small></div>
   <div class="wgrid"><section class="refcard"><strong>${esc(source.title)}</strong>
   <div class="wsrc">${poster(source)||'<span>'+esc(cat(source))+'</span>'}</div>
   <div><small>${source.type==='final'?'成片':'当前节点'}　/　${esc(cat(source))}</small><p>${esc(source.desc||'')}</p></div></section>
   <div class="referenceFilm"><div class="wcards">${takes.map((o,i)=>`<button data-pick="${i}" title="${esc(o.title)}" aria-label="${esc(o.title)}"><span class="wst">${poster(o)||'<em>'+esc(m.shotFor(o)?.desc||'待生成')+'</em>'}${hasTime(o)?'<i>▶</i>':''}</span><span class="wtitle">${esc(labelOf(o))}</span></button>`).join('')}</div>
   <div class="wplayer" hidden>
    <div class="wcontrols"><button data-a="grid">全部 ${takes.length} 镜</button><span></span>
      <button data-a="prev" title="上一个关联镜头">← 上一镜</button><button data-a="next" title="下一个关联镜头">下一镜 →</button>
    </div>
    <div class="wlarge"><span class="wnotice" hidden>静音对照</span><video muted playsinline preload="none" disablepictureinpicture></video><div class="wposter"></div></div>
    <div class="wbar"><h3></h3><div><button data-a="replay">▶ 重看</button><button data-a="jump" class="film">看这条连线</button></div></div>
    <p class="wdesc"></p>
   </div></div>
   </div>`;
  spot=$('.wplayer video');spot.muted=true;
  if(takes.length===1)preview(0);
  wall.querySelector('[data-a="leave"]').focus({preventScroll:true});
 };
 function quiet(){
  ++counter;if(!spot)return;
  spot.pause();spot.ontimeupdate=null;spot.onseeked=null;spot.onended=null;spot.onerror=null;
 }
 function leave(){
  quiet();if(spot){spot.removeAttribute('src');spot.load();spot=null}
  wall.hidden=true;wall.replaceChildren();
  for(const e of Array.from(win.children))if(e!==wall)e.inert=false;takes=[];watch=-1;
  if(returnTarget?.isConnected)returnTarget.focus({preventScroll:true});
  returnTarget=null
 }
 function grid(){
  if(takes.length===1){leave();return}
  quiet();$('.wcards').hidden=false;$('.wplayer').hidden=true;
  const backTo=wall.querySelector('[data-pick="'+watch+'"]');watch=-1;
  backTo?.focus({preventScroll:true});backTo?.scrollIntoView({block:'nearest'})
 }
 function preview(i){
  if(!takes.length||!spot)return;
  quiet();watch=(i+takes.length)%takes.length;
  const n=takes[watch],v=spot,token=counter,valid=()=>token===counter&&v===spot;
  $('.wcards').hidden=true;$('.wplayer').hidden=false;
  $('.wcontrols span').textContent=(watch+1)+' / '+takes.length;
  $('.wcontrols').hidden=takes.length<2;
  $('.wbar h3').textContent=labelOf(n);
  $('.wdesc').textContent=n.desc||m.shotFor(n)?.desc||'';
  if(hasTime(n)){
   const stamp=document.createElement('small');
   stamp.textContent=time(+n.at)+' – '+time(+n.at+(+n.dur))+'  /  '+Number(n.dur).toFixed(2)+' 秒';
   $('.wbar h3').append(stamp)
  }
  const has=hasTime(n),still=$('.wposter'),replay=$('[data-a="replay"]');
  still.innerHTML=poster(n)||'<span>尚无镜头预览</span>';still.hidden=false;
  $('.wnotice').hidden=!has;
  v.hidden=true;replay.hidden=!has;
  wall.querySelectorAll('[data-pick]').forEach((t,k)=>t.setAttribute('aria-pressed',i===k));
  if(!has)return;
  const start=+n.at,end=start+(+n.dur),last=Math.max(start,end-1/24);
  const fallback=()=>{if(!valid())return;quiet();still.hidden=false;v.hidden=true;replay.textContent='重新载入'};
  v.onerror=fallback;
  if(v.getAttribute('src')!==master.movie)v.src=master.movie;
  v.muted=true;
  replay.textContent='▶ 重看';
  const tick=(_,meta)=>{
   if(!valid())return;
   const t=meta?.mediaTime??v.currentTime;
   if(t<start-.046||v.seeking){if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(tick);return}
   if(t>=last-.018){
    v.pause();v.ontimeupdate=null;
    if(t>=end-.001){v.hidden=true;still.hidden=false;v.onseeked=()=>{if(valid()){v.hidden=false;still.hidden=true}};v.currentTime=last+.003}
    else{v.hidden=false;still.hidden=true}return
   }
   v.hidden=false;still.hidden=true;
   if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(tick)
  };
  if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(tick);else v.ontimeupdate=tick;
  v.onseeked=()=>{if(valid()&&v.currentTime>=start-.045&&v.currentTime<end){v.hidden=false;still.hidden=true}};
  v.currentTime=start+.003;
  const req=v.play();if(req)req.catch(err=>{if(err.name!=='AbortError')fallback()})
 }
 wall.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  e.stopPropagation();
  if(b.dataset.pick!=null){preview(+b.dataset.pick);$('[data-a="grid"]')?.focus({preventScroll:true});return}
  switch(b.dataset.a){
   case 'prev':preview(watch-1);break;
   case 'next':preview(watch+1);break;
   case 'replay':preview(watch);break;
   case 'grid':grid();break;
   case 'leave':leave();break;
   case 'jump':{const o=takes[watch];leave();if(o){choose(o.id);if(!autofit)fit()}break}
  }
 });


 function back(){video.pause();video.removeAttribute('src');video.load();screen.hidden=true}
 function play(t=0){
   if(!master)return;
   panel.querySelector('audio')?.pause();screen.hidden=false;
   $('.screen b').textContent=master.title;video.src=master.movie;video.currentTime=t;video.play().catch(()=>{})
 }
 function close(){
   if(isClosed)return;
   isClosed=true;if(!wall.hidden)leave();ctrl.abort();ro.disconnect();panel.querySelector('audio')?.pause();back();win.close();el.remove();opt.close?.()
 }
 win.addEventListener('cancel',e=>e.preventDefault());
 const ro=new ResizeObserver(()=>{if(autofit)fit(false)});
 win.showModal();plane.focus({preventScroll:true});ro.observe(plane);
 function ready(){if(isClosed)return;plane.focus({preventScroll:true});fit(false);if(opt.initial)choose(opt.initial)}
 if($('link'))$('link').addEventListener('load',ready,{once:true});requestAnimationFrame(ready);
 const points=new Map();let drag=null;
 const distance=()=>{const p=[...points.values()];return Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)};
 plane.addEventListener('pointerdown',e=>{
   if(e.button!==0||e.target.closest('.zoom'))return;
   const p={x:e.clientX,y:e.clientY};points.set(e.pointerId,p);
   drag={...p,x0:left,y0:top,dist:points.size===2?distance():0};
   block=false;move=0;
 });
 plane.addEventListener('pointermove',e=>{
  if(!points.has(e.pointerId)||!drag)return;
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(points.size>=2){
    const old=drag.dist;drag.dist=distance();const q=plane.getBoundingClientRect(),p=[...points.values()];if(old>0)zoom(drag.dist/old,(p[0].x+p[1].x)/2-q.left,(p[0].y+p[1].y)/2-q.top);block=true;return
  }
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  move=Math.max(move,Math.abs(dx)+Math.abs(dy));if(move<4)return;
  block=true;hint.hidden=true;autofit=false;plane.setPointerCapture(e.pointerId);plane.classList.add('grabbing');
  left=drag.x0+dx;top=drag.y0+dy;paint()
 });
 const up=e=>{points.delete(e.pointerId);if(!points.size){plane.classList.remove('grabbing');drag=null}
 else{drag={...[...points.values()][0],x0:left,y0:top,dist:0}}};
 window.addEventListener('pointerup',up,{signal:ctrl.signal});window.addEventListener('pointercancel',up,{signal:ctrl.signal});
 plane.addEventListener('wheel',e=>{e.preventDefault();hint.hidden=true;const q=plane.getBoundingClientRect();zoom(Math.exp(Math.max(-.42,Math.min(.42,-e.deltaY*.0015))),e.clientX-q.left,e.clientY-q.top)},{passive:false});
 plane.addEventListener('pointerover',e=>{
   if(drag||chosen||e.pointerType==='touch')return;
   const b=e.target.closest('[data-id]'),id=b?.dataset.id||'';
   if(id===lastHover)return;lastHover=id;highlight(id);hint.hidden=!id;
   if(id){const n=m.index.get(id),q=m.count(id);hint.textContent=n.title+(q&&n.type!=='video'?'　·　'+q+' 镜':'')}
 });
 plane.addEventListener('pointerleave',()=>{if(!chosen&&lastHover){lastHover='';highlight('');hint.hidden=true}});
 r.addEventListener('click',e=>{
  if(block&&plane.contains(e.target)){block=false;return}
  const b=e.target.closest('button');
  if(!b){if(plane.contains(e.target))reset();return}
  if(b.dataset.id||b.dataset.to)return choose(b.dataset.id||b.dataset.to);
  switch(b.dataset.a){
   case 'plus':zoom(1.27,undefined,undefined,true);break;
   case 'minus':zoom(.78,undefined,undefined,true);break;
   case 'fit':fit();break;
   case 'reset':reset();break;
   case 'popular':choose(winner.id);break;
   case 'focus':focus(chosen);break;
   case 'only':mode=mode==='only'?'all':'only';b.setAttribute('aria-pressed',mode==='only');world.classList.toggle('only',mode==='only');break;
   case 'film':play();break;
   case 'cue':play(+panel.dataset.at||0);break;
   case 'back':back();break;
   case 'compare':openWall();break;
   case 'locate':{const k=chosen;close();opt.locate?.(k);break}
   case 'close':close();break;
  }
 });
 if(lookup)lookup.onchange=()=>lookup.value?choose(lookup.value):reset();
 window.addEventListener('keydown',e=>{
   if(!win.open)return;
   e.stopImmediatePropagation();
   if(!wall.hidden){
     if(e.key==='Escape'){e.preventDefault();if(watch>=0)grid();else leave()}
     if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
       e.preventDefault();preview(watch<0?0:watch+(e.key==='ArrowLeft'?-1:1));
       if(r.activeElement?.dataset?.pick!=null)$('[data-a="grid"]').focus({preventScroll:true})
     }
     return
   }
   if(e.key==='Escape'){e.preventDefault();if(!screen.hidden)back();else if(chosen)reset();else if(!opt.permanent)close();else fit()}
   if(!screen.hidden||['SELECT','INPUT','AUDIO'].includes(r.activeElement?.tagName))return;
   if(e.key==='0')fit();else if(e.key==='+'||e.key==='=')zoom(1.25);else if(e.key==='-')zoom(.8)
 },{capture:true,signal:ctrl.signal});
 return {close,fit,choose,reset,focus,snapshot,graph:m,root:r,play}
}
window.MoyingMap={mapData,build,open};
})();
