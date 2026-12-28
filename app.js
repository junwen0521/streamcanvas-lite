'use strict';
// Copyright (c) 2026 Zhang Jun Wen. Free Lite edition.
function measure(s,size,weight=700,font=state.font,spacing=0){
 ctx.font=weight+' '+size+'px '+fontStack(font);
 return ctx.measureText(String(s)).width+Math.max(0,Array.from(String(s)).length-1)*spacing;
}
function T(s,x,y,size,fill,opt={}){
 s=String(s??'');
 const weight=opt.weight??700, anchor=opt.anchor||'middle', font=opt.font||state.font;
 let spacing=opt.spacing||0;
 if(opt.max){
   const w=measure(s,size,weight,font,spacing);
   if(w>opt.max){const k=opt.max/w;size*=k;spacing*=k;}
 }
 return '<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-family="'+esc(fontStack(font))+'" font-size="'+size.toFixed(2)+'" font-weight="'+weight+'" text-anchor="'+anchor+'"'+(spacing?' letter-spacing="'+spacing.toFixed(2)+'"':'')+(opt.opacity!=null?' opacity="'+opt.opacity+'"':'')+'>'+esc(s)+'</text>';
}
const R=(x,y,w,h,fill,rx=0,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" '+extra+'/>';
const C=(x,y,r,fill,extra='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+extra+'/>';
const PATH=(d,fill='none',extra='')=>'<path d="'+d+'" fill="'+fill+'" '+extra+'/>';
function rgb(h){return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16));}
function lum(h){const a=rgb(h).map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*a[0]+.7152*a[1]+.0722*a[2];}
function contrast(a,b){const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
function ink(h){return contrast(h,'#ffffff')>=contrast(h,'#111111')?'#ffffff':'#111111';}
function mix(a,b,t){const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('');}
function readable(c,bg){if(contrast(c,bg)>=3.2)return c;return ink(bg);}
function star(cx,cy,outer,inner=outer*.4,n=4,rot=-Math.PI/2){
 let p=[];for(let i=0;i<n*2;i++){let a=rot+i*Math.PI/n,r=i%2?inner:outer;p.push((cx+Math.cos(a)*r).toFixed(2)+','+(cy+Math.sin(a)*r).toFixed(2));}
 return '<polygon points="'+p.join(' ')+'" ';
}
function STAR(cx,cy,r,fill,n=4,inner=.35){return star(cx,cy,r,r*inner,n)+'fill="'+fill+'"/>';}

const themes=[
{name:['Neon Violet','霓虹紫'],bg:'#17132e',primary:'#b794ff',secondary:'#ff78c8',fg:'#ffffff'},
{name:['Cyber Cyan','賽博青'],bg:'#071d29',primary:'#39e6df',secondary:'#4d8dff',fg:'#f0fdff'},
{name:['Sakura','櫻花粉'],bg:'#382033',primary:'#ffaccb',secondary:'#ffe0a3',fg:'#fff7fb'},
{name:['Forest','森林綠'],bg:'#10291f',primary:'#a6e59b',secondary:'#f2d58a',fg:'#f5ffef'},
{name:['Sunset','夕陽橘'],bg:'#321b20',primary:'#ff9c62',secondary:'#ffd166',fg:'#fff8ed'},
{name:['Royal Gold','皇家金'],bg:'#171717',primary:'#e8c77d',secondary:'#fff0c2',fg:'#fffaf0'},
{name:['Arcade','街機紅'],bg:'#10142b',primary:'#ff5d73',secondary:'#70e1ff',fg:'#ffffff'},
{name:['Cloud','雲朵白'],bg:'#f3f0e8',primary:'#315cce',secondary:'#e87555',fg:'#17213b'}
];
const A=(id,en,zh,w,h,transparent=true,extra={})=>({id,name:[en,zh],w,h,transparent,...extra});
const assets=[
A('starting','Starting Soon','即將開始',1920,1080,false,{title:['STARTING SOON','直播即將開始']}),
A('brb','Be Right Back','馬上回來',1920,1080,false,{title:['BE RIGHT BACK','馬上回來']}),
A('offline','Offline','離線畫面',1920,1080,false,{title:['OFFLINE','目前離線']}),
A('ending','Stream Ending','直播結束',1920,1080,false,{title:['THANKS FOR WATCHING','感謝收看']}),
A('webcam-wide','Webcam 16:9','視訊框 16:9',1280,720),
A('webcam-classic','Webcam 4:3','視訊框 4:3',960,720),
A('webcam-square','Webcam 1:1','視訊框 1:1',800,800),
A('gameplay','Full Gameplay Overlay','完整遊戲直播框',1920,1080),
A('avatar-circle','Avatar Frame — Circle','圓形頭像框',800,800),
A('avatar-hex','Avatar Frame — Hexagon','六角形頭像框',800,800),
A('banner-youtube','YouTube Banner','YouTube 橫幅',2560,1440,false,{note:['Keep key content in the central 1546 × 423 area','主要內容位於中央 1546 × 423 區域']}),
A('banner-twitch','Twitch Profile Banner','Twitch 個人橫幅',1200,480,false),
A('panel-about','Panel — About','面板 — 關於',640,200,true,{title:['ABOUT','關於我']}),
];
for(const [id,en,zh,te,tz] of [
['schedule','Schedule','直播時間','SCHEDULE','直播時間'],
['rules','Rules','聊天規則','CHAT RULES','聊天規則'],
['socials','Socials','社群連結','SOCIALS','社群連結'],
['support','Support','支持頻道','SUPPORT','支持頻道'],
['setup','Setup','設備介紹','MY SETUP','我的設備'],
['commands','Commands','指令','COMMANDS','常用指令']])
 assets.push(A('panel-'+id,'Panel — '+en,'面板 — '+zh,640,200,true,{title:[te,tz]}));
for(const [id,en,zh,te,tz] of [
['follow','New Follower','新追蹤','NEW FOLLOWER','新的追蹤者'],
['subscribe','New Subscriber','新訂閱','NEW SUBSCRIBER','新的訂閱者'],
['donation','New Donation','新斗內','THANK YOU','感謝支持'],
['raid','Raid','揪團來訪','RAID INCOMING','揪團來訪']])
 assets.push(A('alert-'+id,'Alert — '+en,'通知 — '+zh,1000,300,true,{title:[te,tz]}));
assets.push(A('lower-third','Lower Third','下方名牌',1200,240));
assets.push(A('chat','Chat Frame','聊天室框',600,900));

const defaults={name:'NovaPlays',handle:'@novaplays',tagline:'Good games. Great company.',alertName:'Alex',schedule:'FRI & SAT · 20:00',overrides:{},contentLang:'en',font:'sans',decorations:true,radius:24,stroke:8,theme:0,bg:themes[0].bg,primary:themes[0].primary,secondary:themes[0].secondary,fg:themes[0].fg};

function label(a){
 if(state.overrides[a.id]?.trim())return state.overrides[a.id].trim();
 if(state.contentLang==='cn'&&a.title)return ({starting:'直播即将开始',brb:'马上回来','panel-about':'关于我'})[a.id]||a.title[0];
return a.title?a.title[state.contentLang==='zh'?1:0]:'';
}
function gradient(){
 return '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+state.primary+'"/><stop offset="1" stop-color="'+state.secondary+'"/></linearGradient><radialGradient id="glow"><stop stop-color="'+state.primary+'" stop-opacity=".28"/><stop offset="1" stop-color="'+state.bg+'" stop-opacity="0"/></radialGradient></defs>';
}
function background(w,h){
 let s=R(0,0,w,h,state.bg)+R(0,0,w,h,'url(#glow)');
 if(state.decorations){
  const unit=Math.min(w,h);
  s+='<g opacity=".10" stroke="'+state.fg+'" stroke-width="1">';
  const step=Math.max(40,Math.round(unit/12));
  for(let x=step;x<w;x+=step)s+='<path d="M'+x+' 0V'+h+'"/>';
  for(let y=step;y<h;y+=step)s+='<path d="M0 '+y+'H'+w+'"/>';
  s+='</g>';
  s+=C(w*.08,h*.12,unit*.32,'none','stroke="'+state.primary+'" stroke-width="'+Math.max(2,unit*.003)+'" opacity=".45"');
  s+=C(w*.08,h*.12,unit*.24,'none','stroke="'+state.primary+'" stroke-width="'+Math.max(2,unit*.002)+'" opacity=".25"');
  s+=C(w*.94,h*.88,unit*.38,'none','stroke="'+state.secondary+'" stroke-width="'+Math.max(2,unit*.003)+'" opacity=".45"');
  s+=C(w*.94,h*.88,unit*.29,'none','stroke="'+state.secondary+'" stroke-width="'+Math.max(2,unit*.002)+'" opacity=".25"');
  const pts=[[.12,.72,18],[.2,.2,10],[.83,.18,24],[.9,.4,12],[.76,.8,12],[.5,.12,8],[.32,.86,9],[.65,.88,8]];
  pts.forEach((p,i)=>s+=STAR(w*p[0],h*p[1],p[2]*unit/1080*1.5,i%2?state.secondary:state.primary));
 }
 return s;
}
function corners(x,y,w,h,len=45){
 if(!state.decorations)return '';
 const sw=Math.max(3,state.stroke*.65);
 return PATH('M'+x+' '+(y+len)+'V'+y+'H'+(x+len)+' M'+(x+w-len)+' '+y+'H'+(x+w)+'V'+(y+len)+' M'+(x+w)+' '+(y+h-len)+'V'+(y+h)+'H'+(x+w-len)+' M'+(x+len)+' '+(y+h)+'H'+x+'V'+(y+h-len),'none','stroke="'+state.secondary+'" stroke-width="'+sw+'" stroke-linecap="round" stroke-linejoin="round"');
}
function frame(x,y,w,h){
 const r=Math.min(state.radius,w/4,h/4);
 return R(x,y,w,h,'none',r,'stroke="url(#g)" stroke-width="'+state.stroke+'"')+
 R(x+12,y+12,w-24,h-24,'none',Math.max(0,r-8),'stroke="'+state.primary+'" stroke-width="2" opacity=".55"')+
 (state.radius<=8?corners(x-8,y-8,w+16,h+16,Math.min(60,w*.08)):'');
}
function pill(text,cx,cy,w,h,fill=state.bg,color=state.fg,size=h*.4){
 return R(cx-w/2,cy-h/2,w,h,fill,Math.min(state.radius,h/2),'stroke="'+state.primary+'" stroke-width="2"')+T(text,cx,cy+size*.35,size,color,{max:w-30});
}
function webcam(w,h){
 const pad=24;
 let s=frame(pad,pad,w-pad*2,h-pad*2);
 const pw=Math.min(w*.62,520);
 s+=pill(state.name,w/2,h-64,pw,68,state.bg,state.fg,30);
 s+=C(w/2-pw/2+30,h-64,7,state.primary);
 // Keep label clear of the indicator by redrawing the pill text with offset.
 s=frame(pad,pad,w-pad*2,h-pad*2);
 s+=R(w/2-pw/2,h-98,pw,68,state.bg,Math.min(state.radius,34),'stroke="'+state.primary+'" stroke-width="2"');
 s+=C(w/2-pw/2+32,h-64,7,state.primary);
 s+=T(state.name,w/2+12,h-53,30,state.fg,{max:pw-100});
 return s;
}
function draw(a){
 let s=gradient();const {w,h,id}=a;
 const zh=state.contentLang==='zh';
 if(['starting','brb','offline','ending'].includes(id)){
  s+=background(w,h);
  s+=R(48,48,w-96,h-96,'none',state.radius,'stroke="'+state.primary+'" stroke-width="2" opacity=".55"');
  s+=corners(36,36,w-72,h-72,100);
  s+=STAR(960,285,48,'url(#g)',4,.32);
  s+=pill(state.name,960,390,Math.min(700,Math.max(260,measure(state.name,30)+100)),64,state.bg,state.fg,30);
  s+=T(label(a),960,570,142,state.fg,{max:1580,weight:800,spacing:3});
  s+=R(850,620,220,7,'url(#g)',3);
  const sub=state.contentLang==='cn'&&id==='brb'?'休息一下，请稍候':id==='offline'?(zh?'下次直播見':'See you at the next stream'):id==='brb'?(zh?'休息一下，請稍候':'Taking a short break. Stay with me.'):id==='ending'?(zh?'謝謝你的陪伴':'Thank you for spending time with me'):state.tagline;
  s+=T(sub,960,704,42,state.fg,{max:1400,weight:400});
  s+=T(state.handle,110,982,30,state.fg,{anchor:'start',max:650});
  s+=T(state.schedule,1810,982,30,state.fg,{anchor:'end',max:800,weight:400});
 }else if(id.startsWith('webcam'))s+=webcam(w,h);
 else if(id.startsWith('panel')){
  s+=R(8,8,w-16,h-16,state.bg,state.radius,'stroke="url(#g)" stroke-width="'+Math.max(3,state.stroke/2)+'"');
  s+=R(28,38,10,124,'url(#g)',5);
  s+=T(label(a),320,91,54,state.fg,{max:490,weight:800,spacing:2});
  const sub=id==='panel-schedule'?state.schedule:state.handle;
  s+=T(sub,320,145,27,readable(state.primary,state.bg),{max:490,weight:400});
  if(state.decorations)s+=STAR(590,40,12,state.secondary);
 }else if(id==='lower-third'){
  s+=R(12,20,1176,200,state.bg,state.radius,'stroke="url(#g)" stroke-width="4"');
  s+=R(32,40,160,160,'url(#g)',Math.min(state.radius,30));
  s+=T(Array.from(state.name.trim())[0]?.toUpperCase()||'N',112,147,86,ink(state.primary),{weight:800});
  s+=T(label(a)||state.name,226,111,62,state.fg,{anchor:'start',max:920,weight:800});
  s+=T(state.handle+'  ·  '+state.tagline,228,169,30,readable(state.primary,state.bg),{anchor:'start',max:910,weight:400});
 } return s;
}

const liteIds=["starting", "brb", "webcam-wide", "panel-about", "lower-third"];
const liteAssets=liteIds.map(id=>assets.find(a=>a.id===id));
const liteThemes=[0, 2, 7].map(i=>themes[i]);
const P={assets:liteAssets,themes:liteThemes,defaults,initial:liteIds[0],draw};
const simplifiedNames={"Warm Sand": "暖沙色", "Blush": "柔粉色", "Ocean": "海洋蓝", "Neon Violet": "霓虹紫", "Sakura": "樱花粉", "Cloud": "云朵白", "Shopee Listing": "Shopee 商品图", "Amazon White Main Image": "Amazon 白底主图", "Social Post": "社交媒体帖子", "Phone Mockup": "手机样机", "Starting Soon": "直播即将开始", "Be Right Back": "马上回来", "Webcam 16:9": "摄像头边框 16:9", "Panel — About": "频道面板 — 关于", "Lower Third": "下方姓名条"};
for(const x of [...P.assets,...P.themes])x.name[2]=simplifiedNames[x.name[0]]||x.name[1];


const cfg=window.LITE;
const idx=cfg.index;
const t=(en,tw,cn)=>[en,tw,cn][idx];
const tr=(en,zh)=>idx===0?en:zh;
let lang=cfg.lang;
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const clone=o=>JSON.parse(JSON.stringify(o));
let state,current,ready=false;
const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
function fontStack(f){
 const cjk=lang==='zh-Hans'?'"Noto Sans SC", "Microsoft YaHei", "PingFang SC"':'"Noto Sans TC", "Microsoft JhengHei", "PingFang TC"';
 if(f==='serif')return 'Georgia, "Times New Roman", '+(lang==='zh-Hans'?'"Noto Serif SC", "SimSun"':'"Noto Serif TC"')+', serif';
 if(f==='mono')return '"DejaVu Sans Mono", Consolas, '+cjk+', monospace';
 return 'Inter, Arial, '+cjk+', "DejaVu Sans", sans-serif';
}
function asset(id){return P.assets.find(a=>a.id===id)||P.assets[0];}
function render(id=current){
 const a=asset(id);
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+a.w+'" height="'+a.h+'" viewBox="0 0 '+a.w+' '+a.h+'"><title>'+esc(a.name[0])+'</title>'+P.draw(a)+'</svg>';
}
function uri(svg){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);}
async function png(svg){
 const im=new Image();im.src=uri(svg);await im.decode();
 const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;
 c.getContext('2d').drawImage(im,0,0);
 return await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error('PNG export failed')),'image/png'));
}
const isShop=cfg.kind==='shop';
const transferKey='lite-transfer-'+cfg.kind;
let edited=new Set(),statusMessage=null;
function defaultsForLanguage(){
 const s=clone(P.defaults);
 s.contentLang=idx===0?'en':idx===1?'zh':'cn';
 if(!isShop){
  s.tagline=t('Good games. Great company.','一起玩遊戲，分享美好時光','一起玩游戏，分享美好时光');
  s.schedule=t('FRI & SAT · 20:00','每週五、六 · 20:00','每周五、六 · 20:00');
 }else{
  s.shop=t('Everyday Objects','日常選物','日常好物');
  s.name=sampleNames.serum[idx];
  s.subtitle=t('A little care for your everyday routine.','為日常生活添一點用心','为日常生活添一点用心');
  s.badge=t('NEW','新品','新品');
  const f=[
   ['Lightweight daily formula','30 ml glass bottle','Simple, thoughtful packaging'],
   ['清爽的日常配方','30 ml 玻璃瓶','簡約用心的包裝'],
   ['清爽的日常配方','30 ml 玻璃瓶','简约用心的包装']
  ][idx];
  f.forEach((v,i)=>s['feature'+(i+1)]=v);
 }
 return s;
}
function setStatus(msg,error=false){
 statusMessage=msg?{msg,error}:null;
 const el=$('#status');el.textContent=msg?msg[idx]:'';el.classList.toggle('error',error);
}
function syncControls(){
 document.querySelectorAll('[data-key]').forEach(el=>{
  const k=el.dataset.key;
  const v=k==='headline'?(state.overrides[current]||''):state[k];
  if(el.type==='checkbox')el.checked=!!v;else el.value=v??'';
 });
 if(isShop)$('#sample').value=state.photo?'uploaded':state.sample;
}
function update(){
 if(!ready)return;
 const a=asset(current);
 $('#preview').src=uri(render());
 $('#preview').alt=a.name[idx];
 $('#previewTitle').textContent=a.name[idx];
 $('#dimensions').textContent=a.w+' × '+a.h+' px · PNG'+(a.transparent?' · '+t('Transparent background','透明背景','透明背景'):'');
 document.querySelectorAll('[data-template]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.template===current)));
 document.querySelectorAll('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.theme)===state.theme)));
 if(isShop){
  $('#toleranceField').hidden=!state.removeBg;
  $('#sample [value=uploaded]').hidden=!state.photo;
  $('#sample [value=uploaded]').disabled=!state.photo;
  const white=$('#templateNote');
  white.hidden=current!=='amazon';
 }
}
function reset(){
 state=defaultsForLanguage();current=P.initial;edited=new Set();
 syncControls();update();
 setStatus(['Design reset.','已重設設計。','已重置设计。']);
}
async function addPhoto(file){
 if(!file||!ready)return;
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)){
  setStatus(['Choose a PNG, JPEG or WebP image.','請選擇 PNG、JPEG 或 WebP 圖片。','请选择 PNG、JPEG 或 WebP 图片。'],true);return;
 }
 if(file.size>20*1024*1024){
  setStatus(['Choose an image no larger than 20 MB.','請選擇不超過 20 MB 的圖片。','请选择不超过 20 MB 的图片。'],true);return;
 }
 const u=URL.createObjectURL(file);
 try{
  setStatus(['Opening image…','正在開啟圖片…','正在打开图片…']);
  $('#download').disabled=true;
  const im=await rasterize(u);
  if(state.photo)sourceCache.delete(state.photo);
  sourceCache.set(im.src,im);state.photo=im.src;state.zoom=100;state.offsetX=0;state.offsetY=0;
  syncControls();update();
  setStatus(['Image added. It stays on this device.','已加入圖片，圖片只會保留在此裝置上。','已添加图片，图片仅保留在此设备上。']);
 }catch(e){
  setStatus(['Could not open this image. Try another file.','無法開啟這張圖片，請改用其他檔案。','无法打开这张图片，请换一个文件重试。'],true);
 }finally{URL.revokeObjectURL(u);$('#download').disabled=false;}
}
async function init(){
 if(isShop){
  for(const k of Object.keys(sampleNames)){
   const im=await rasterize(uri(sampleSVG(k)));
   sampleData[k]=im.src;sourceCache.set(im.src,im);
  }
 }
 state=defaultsForLanguage();current=P.initial;
 try{
  const raw=sessionStorage.getItem(transferKey);
  sessionStorage.removeItem(transferKey);
  if(raw){
   const saved=JSON.parse(raw);
   if(Date.now()-saved.time<60000){
    const previous=saved.state;
    const oldIndex=saved.index;
    state={...state,...previous,contentLang:state.contentLang};
    current=P.assets.some(a=>a.id===saved.current)?saved.current:P.initial;
    edited=new Set(saved.edited||[]);
    // Translate only untouched sample text; preserve anything the visitor typed.
    for(const [k,values] of Object.entries(cfg.localizedDefaults)){
      if(!edited.has(k)&&previous[k]===values[oldIndex])state[k]=values[idx];
    }
    if(isShop){
      if(!edited.has('name'))state.name=previous.photo?previous.name:sampleNames[state.sample][idx];
      const fs=cfg.sampleFeatures[state.sample];
      fs[idx].forEach((v,i)=>state['feature'+(i+1)]=v);
      await prepare(state);
    }
   }
  }
 }catch(e){console.warn('Could not restore the previous design.',e);}
 ready=true;
 syncControls();update();
 document.querySelectorAll('[data-key]').forEach(el=>{
  el.addEventListener('input',()=>{
   const k=el.dataset.key;
   let v=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value;
   if(k==='headline')state.overrides[current]=v;
   else{state[k]=v;edited.add(k);}
   update();
  });
 });
 document.querySelectorAll('[data-template]').forEach(b=>b.addEventListener('click',()=>{
  current=b.dataset.template;syncControls();update();
 }));
 document.querySelectorAll('[data-theme]').forEach(b=>b.addEventListener('click',()=>{
  const i=Number(b.dataset.theme),th=P.themes[i];
  Object.assign(state,{theme:i,bg:th.bg,primary:th.primary,secondary:th.secondary,fg:th.fg});update();
 }));
 $('#reset').addEventListener('click',reset);
 $('#download').addEventListener('click',async()=>{
  const a=asset(current),svg=render();
  $('#download').disabled=true;
  try{
   const blob=await png(svg),u=URL.createObjectURL(blob),link=document.createElement('a');
   link.href=u;link.download=(isShop?'shopscene':'streamcanvas')+'-lite-'+a.id+'.png';
   document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);
   setStatus(['PNG downloaded.','已下載 PNG。','已下载 PNG。']);
  }catch(e){setStatus(['Could not download the PNG. Please try again.','無法下載 PNG，請再試一次。','无法下载 PNG，请重试。'],true);}
  finally{$('#download').disabled=false;}
 });
 if(isShop){
  $('#photoInput').addEventListener('change',e=>{addPhoto(e.target.files[0]);e.target.value='';});
  $('#sample').addEventListener('change',e=>{
   if(e.target.value==='uploaded')return;
   state.sample=e.target.value;state.photo='';state.zoom=100;state.offsetX=0;state.offsetY=0;
   state.name=sampleNames[state.sample][idx];edited.delete('name');
   cfg.sampleFeatures[state.sample][idx].forEach((v,i)=>state['feature'+(i+1)]=v);
   syncControls();update();setStatus(null);
  });
  $('#resetPosition').addEventListener('click',()=>{state.zoom=100;state.offsetX=0;state.offsetY=0;syncControls();update();});
  const stage=$('#stage');
  stage.addEventListener('dragover',e=>{e.preventDefault();stage.classList.add('drag');});
  stage.addEventListener('dragleave',()=>stage.classList.remove('drag'));
  stage.addEventListener('drop',e=>{e.preventDefault();stage.classList.remove('drag');addPhoto(e.dataTransfer.files[0]);});
 }
 document.querySelectorAll('[data-language]').forEach(a=>a.addEventListener('click',()=>{
  try{sessionStorage.setItem(transferKey,JSON.stringify({time:Date.now(),state,current,index:idx,edited:[...edited]}));}catch(e){}
 }));
 $('#download').disabled=false;
 document.body.dataset.ready='true';
}
init().catch(e=>{console.error(e);setStatus(['The editor could not start. Please reload the page.','編輯器無法啟動，請重新整理頁面。','编辑器无法启动，请刷新页面。'],true);});
