/* Constructa — robot builder */
(function(){
"use strict";
/* safe storage (sandboxed iframes may block localStorage) */
const _mem={};
const store={
  get:k=>{try{return store.get(k)}catch(e){return _mem[k]!==undefined?_mem[k]:null}},
  set:(k,v)=>{try{store.set(k,v)}catch(e){_mem[k]=v}}
};
const $=id=>document.getElementById(id);
const canvas=$('canvas'), viewport=$('viewport');
const cam={yaw:0.72,pitch:0.52,dist:72,target:[0,5,0],fov:42};
const scene={objects:[],grid:true,gridSize:60,gridCell:5,axes:false,bg:'#FAFAF9'};

/* ---------- toast ---------- */
function toast(msg,kind){
  const w=$('toasts'), t=document.createElement('div');
  t.className='toast '+(kind||'ok'); t.textContent=msg;
  w.appendChild(t); setTimeout(()=>t.remove(),2600);
}

/* ---------- parts library ---------- */
const COLORS={
  teal:'#0D9488', slate:'#57534E', amber:'#D97706', sky:'#0284C7',
  rose:'#E11D48', violet:'#7C3AED', green:'#16A34A', ink:'#292524',
  silver:'#A8A29E', white:'#F5F5F4'
};
const SWATCH_LIST=['#0D9488','#292524','#57534E','#A8A29E','#D97706','#E11D48','#0284C7','#16A34A','#7C3AED','#F5F5F4'];

function partBox(w,h,d,color,name){return {mesh:E.mesh.box(w,h,d),size:[w,h,d],color,name};}
function partCyl(r,h,color,name,rt){return {mesh:E.mesh.cylinder(r,h,20,rt),size:[r*2,h,r*2],color,name};}

const LIB={
  basic:[
    {id:'box', name:'বক্স · Box', make:()=>partBox(10,10,10,COLORS.slate,'বক্স')},
    {id:'plate', name:'প্লেট · Plate', make:()=>partBox(18,1.6,18,COLORS.silver,'প্লেট')},
    {id:'beam', name:'বিম · Beam', make:()=>partBox(22,3,3,COLORS.amber,'বিম')},
    {id:'cyl', name:'সিলিন্ডার', make:()=>partCyl(3.5,10,COLORS.teal,'সিলিন্ডার')},
    {id:'sphere', name:'গোলক · Sphere', make:()=>({mesh:E.mesh.sphere(4.5,16,11),size:[9,9,9],color:COLORS.sky,name:'গোলক'})},
    {id:'cone', name:'কোন · Cone', make:()=>({mesh:E.mesh.cone(4,8,16),size:[8,8,8],color:COLORS.rose,name:'কোন'})},
  ],
  mech:[
    {id:'wheel', name:'চাকা · Wheel', make:()=>({mesh:E.mesh.cylinder(4.5,2.6,22),size:[9,2.6,9],color:COLORS.ink,name:'চাকা',rotHint:[0,0,Math.PI/2]})},
    {id:'gear', name:'গিয়ার · Gear', make:()=>{
      const teeth=[];
      for(let i=0;i<9;i++){
        const a=i/9*Math.PI*2;
        teeth.push({mesh:E.mesh.box(1.6,2.2,1.6),pos:[Math.cos(a)*3.9,0,Math.sin(a)*3.9],rot:[0,-a,0]});
      }
      return {mesh:E.mesh.merge([{mesh:E.mesh.cylinder(3.2,2,20)},...teeth]),size:[8.6,2.2,8.6],color:'#B45309',name:'গিয়ার',rotHint:[0,0,Math.PI/2]};
    }},
    {id:'motor', name:'মোটর · Motor', make:()=>partBox(4,5,5,COLORS.violet,'মোটর')},
    {id:'axle', name:'অ্যাক্সেল · Axle', make:()=>partCyl(0.9,12,COLORS.silver,'অ্যাক্সেল')},
    {id:'bracket', name:'L-ব্র্যাকেট', make:()=>({mesh:E.mesh.merge([{mesh:E.mesh.box(3,7,2)},{mesh:E.mesh.box(3,2,8),pos:[0,-2.5,3]}]),size:[3,7,8],color:COLORS.slate,name:'L-ব্র্যাকেট'})},
    {id:'ubracket', name:'U-ব্র্যাকেট', make:()=>({mesh:E.mesh.merge([{mesh:E.mesh.box(2,6,8)},{mesh:E.mesh.box(4,2,8),pos:[1,-2,0]},{mesh:E.mesh.box(2,6,2),pos:[2,0,3]},{mesh:E.mesh.box(2,6,2),pos:[2,0,-3]}]),size:[4,6,8],color:'#57534E',name:'U-ব্র্যাকেট'})},
    {id:'track', name:'ট্র্যাক · Track', make:()=>({mesh:E.mesh.torus(3.2,1.1,18,8),size:[8.6,2.2,8.6],color:'#292524',name:'ট্র্যাক',rotHint:[0,0,0]})},
    {id:'caster', name:'কাস্টার', make:()=>({mesh:E.mesh.sphere(2.6,12,9),size:[5.2,5.2,5.2],color:COLORS.ink,name:'কাস্টার'})},
    {id:'motorbox', name:'গিয়ারবক্স', make:()=>partBox(7,7,10,COLORS.green,'গিয়ারবক্স')},
    {id:'sensor', name:'সেন্সর · Sensor', make:()=>partBox(3,3,2,COLORS.amber,'সেন্সর')},
    {id:'camera', name:'ক্যামেরা', make:()=>({mesh:E.mesh.merge([{mesh:E.mesh.box(3,2.6,2.2)},{mesh:E.mesh.cylinder(0.9,0.8,12),pos:[0,0,1.4],rot:[Math.PI/2,0,0]}]),size:[3,2.6,3],color:'#0284C7',name:'ক্যামেরা'})},
    {id:'antenna', name:'অ্যান্টেনা', make:()=>({mesh:E.mesh.merge([{mesh:E.mesh.cylinder(0.35,7,10)},{mesh:E.mesh.sphere(1,10,8),pos:[0,4,0]}]),size:[2,8,2],color:'#E11D48',name:'অ্যান্টেনা'})},
    {id:'prop', name:'প্রপেলার', make:()=>{
      const blades=[];
      for(let i=0;i<3;i++){
        const a=i/3*Math.PI*2;
        blades.push({mesh:E.mesh.box(7,0.5,1.6),pos:[Math.cos(a)*3,0,Math.sin(a)*3],rot:[0,-a,0.18]});
      }
      return {mesh:E.mesh.merge([{mesh:E.mesh.cylinder(1,1.6,12)},...blades]),size:[14,1.6,14],color:'#0D9488',name:'প্রপেলার'};
    }},
    {id:'gripper', name:'গ্রিপার', make:()=>partBox(2,6,2,COLORS.teal,'গ্রিপার')},
  ],
  starter:[
    {id:'st-diffbot', name:'ডিফ-ড্রাইভ রোবোট', make:null},
    {id:'st-arm', name:'রোবোট আর্ম', make:null},
    {id:'st-rover', name:'রোভার', make:null},
    {id:'st-car', name:'সিম্পল গাড়ি', make:null},
  ]
};

/* ---------- object factory ---------- */
let idc=1;
function addObject(part,at){
  const rot=(part.rotHint||[0,0,0]).slice();
  const obj={
    id:'o'+(idc++), name:part.name||'পার্ট',
    mesh:part.mesh, size:(part.size||[10,10,10]).slice(),
    color:part.color||COLORS.slate,
    pos:at||[0, part.size? part.size[1]/2 : 5, 0],
    rot, scale:[1,1,1], visible:true, kind:part.kind||''
  };
  scene.objects.push(obj);
  return obj;
}
function placeOnGround(obj){obj.pos[1]=Math.max(obj.pos[1],obj.size[1]*obj.scale[1]/2);}

/* ---------- starter builders ---------- */
function buildDiffbot(){
  const objs=[];
  const chassis=addObject(partBox(22,4,16,'#292524','চেসিস'),[0,5,0]); objs.push(chassis);
  const w1=addObject({mesh:E.mesh.cylinder(4.5,2.8,20),size:[9,2.8,9],color:'#292524',name:'বাম চাকা',rotHint:[0,0,Math.PI/2]},[-10,4.5,-10]); w1.rot=[0,0,Math.PI/2]; objs.push(w1);
  const w2=addObject({mesh:E.mesh.cylinder(4.5,2.8,20),size:[9,2.8,9],color:'#292524',name:'ডান চাকা',rotHint:[0,0,Math.PI/2]},[-10,4.5,10]); w2.rot=[0,0,Math.PI/2]; objs.push(w2);
  const m1=addObject(partBox(4,5,5,'#7C3AED','মোটর (বাম)'),[-10,9,-8]); objs.push(m1);
  const m2=addObject(partBox(4,5,5,'#7C3AED','মোটর (ডান)'),[-10,9,8]); objs.push(m2);
  const cast=addObject({mesh:E.mesh.sphere(2.8,12,9),size:[5.6,5.6,5.6],color:'#292524',name:'কাস্টার'},[9,2.8,0]); objs.push(cast);
  const sens=addObject(partBox(3,3,8,'#D97706','আল্ট্রাসনিক সেন্সর'),[12.5,7,0]); objs.push(sens);
  return objs;
}
function buildArm(){
  const objs=[];
  objs.push(addObject(partCyl(7,2.5,'#57534E','বেস'),[0,1.25,0]));
  objs.push(addObject(partCyl(3,6,'#0D9488','বেস মোটর'),[0,5,0]));
  objs.push(addObject(partBox(4,16,4,'#0F766E','আপার আর্ম'),[0,15,0]));
  objs.push(addObject(partCyl(2.6,5,'#57534E','এলবো'),[0,23,0]));
  const fa=addObject(partBox(3.4,13,3.4,'#14B8A6','ফোরআর্ম'),[0,29,0]); objs.push(fa);
  objs.push(addObject(partBox(2,5,2,'#0D9488','গ্রিপার L'),[0,37,2]));
  objs.push(addObject(partBox(2,5,2,'#0D9488','গ্রিপার R'),[0,37,-2]));
  return objs;
}
function buildRover(){
  const objs=[];
  objs.push(addObject(partBox(26,4,15,'#475569','চেসিস'),[0,7,0]));
  for(const [x,z,n] of [[-10,-9,'W1'],[-10,9,'W2'],[10,-9,'W3'],[10,9,'W4']]){
    const w=addObject({mesh:E.mesh.cylinder(4,2.6,18),size:[8,2.6,8],color:'#292524',name:'চাকা '+n},[x,4,z]);
    w.rot=[0,0,Math.PI/2]; objs.push(w);
  }
  objs.push(addObject(partBox(8,6,8,'#0284C7','মাস্ট'),[0,13,0]));
  objs.push(addObject(partBox(3,3,3,'#D97706','ক্যামেরা'),[0,18,0]));
  return objs;
}
function buildCar(){
  const objs=[];
  objs.push(addObject(partBox(24,4,12,'#E11D48','বডি'),[0,5,0]));
  objs.push(addObject(partBox(11,4,10,'#FCA5A5','ছাদ'),[-2,9,0]));
  for(const [x,z] of [[-8,-7.5],[-8,7.5],[8,-7.5],[8,7.5]]){
    const w=addObject({mesh:E.mesh.cylinder(3.4,2.2,18),size:[6.8,2.2,6.8],color:'#292524',name:'চাকা'},[x,3.4,z]);
    w.rot=[0,0,Math.PI/2]; objs.push(w);
  }
  return objs;
}
const STARTERS={'st-diffbot':buildDiffbot,'st-arm':buildArm,'st-rover':buildRover,'st-car':buildCar};

/* ---------- undo/redo ---------- */
const history={stack:[],idx:-1,max:60};
function snapshot(){
  return JSON.stringify(scene.objects.map(o=>({
    id:o.id,name:o.name,kind:o.kind,color:o.color,pos:o.pos,rot:o.rot,scale:o.scale,size:o.size,visible:o.visible,
    customMesh:o.customMesh||null
  })));
}
function pushHistory(){
  const s=snapshot();
  if(history.stack[history.idx]===s)return;
  history.stack=history.stack.slice(0,history.idx+1);
  history.stack.push(s);
  if(history.stack.length>history.max)history.stack.shift();
  history.idx=history.stack.length-1;
  updateUndoBtns();
}
function restore(s){
  const data=JSON.parse(s);
  scene.objects=data.map(d=>{
    let mesh;
    if(d.customMesh){mesh=stlCache[d.customMesh]||E.mesh.box(10,10,10);}
    else{
      const sizes=d.size||[10,10,10];
      if(d.kind==='cyl')mesh=E.mesh.cylinder(sizes[0]/2,sizes[1],20);
      else if(d.kind==='sphere')mesh=E.mesh.sphere(sizes[0]/2,14,10);
      else if(d.kind==='cone')mesh=E.mesh.cone(sizes[0]/2,sizes[1],16);
      else mesh=E.mesh.box(sizes[0],sizes[1],sizes[2]);
    }
    return Object.assign({},d,{mesh});
  });
  sel=null; syncProps(); renderSceneTree();
}
function updateUndoBtns(){
  $('btnUndo').disabled=history.idx<=0;
  $('btnRedo').disabled=history.idx>=history.stack.length-1;
}
function undo(){if(history.idx>0){history.idx--;restore(history.stack[history.idx]);updateUndoBtns();toast('আন্ডু');}}
function redo(){if(history.idx<history.stack.length-1){history.idx++;restore(history.stack[history.idx]);updateUndoBtns();toast('রিডু');}}

/* mesh kind detection for restore */
function kindOf(obj){
  if(obj.mesh&&obj.mesh.closed===false)return 'composite';
  const v=obj.mesh.verts;
  if(obj.name.includes('গোলক')||obj.name.includes('কাস্টার')||obj.name.includes('স্ফিয়ার'))return 'sphere';
  if(obj.name.includes('ট্র্যাক'))return 'torus';
  if(obj.name.includes('সিলিন্ডার')||obj.name.includes('চাকা')||obj.name.includes('অ্যাক্সেল')||obj.name.includes('বেস')||obj.name.includes('এলবো')||obj.name.includes('কোন')||obj.name.includes('গিয়ার'))return 'cyl';
  return 'box';
}

/* ---------- selection & props ---------- */
let sel=null, snapOn=true;
const stlCache={};

function select(obj){
  if(sel)sel.selected=false;
  sel=obj;
  if(sel){sel.selected=true; $('selName').textContent=sel.name;}
  else $('selName').textContent='কোনো অবজেক্ট নির্বাচিত নেই';
  syncProps(); renderSceneTree();
}
function syncProps(){
  $('propsEmpty').style.display=sel?'none':'';
  $('props').style.display=sel?'':'none';
  if(!sel)return;
  $('pX').value=sel.pos[0].toFixed(1); $('pY').value=sel.pos[1].toFixed(1); $('pZ').value=sel.pos[2].toFixed(1);
  $('rX').value=Math.round(sel.rot[0]*180/Math.PI); $('rY').value=Math.round(sel.rot[1]*180/Math.PI); $('rZ').value=Math.round(sel.rot[2]*180/Math.PI);
  $('sX').value=sel.size[0].toFixed(1); $('sY').value=sel.size[1].toFixed(1); $('sZ').value=sel.size[2].toFixed(1);
  const sw=$('swatches'); sw.innerHTML='';
  for(const c of SWATCH_LIST){
    const d=document.createElement('div');
    d.className='swatch'+(c.toLowerCase()===sel.color.toLowerCase()?' on':'');
    d.style.background=c;
    d.onclick=()=>{sel.color=c;syncProps();pushHistory();};
    sw.appendChild(d);
  }
}
function renderSceneTree(){
  const t=$('sceneTree'); t.innerHTML='';
  if(!scene.objects.length){t.innerHTML='<div class="empty" style="padding:12px">দৃশ্য খালি</div>';return;}
  for(const o of scene.objects.slice().reverse()){
    const row=document.createElement('div');
    row.className='mission'+(o===sel?' on':'');
    row.innerHTML=`<h4><span>${o.visible?'◉':'⊘'} ${o.name}</span></h4>`;
    row.onclick=()=>select(o);
    t.appendChild(row);
  }
}

/* ---------- floating selection toolbar ---------- */
let selToolbar=null;
function buildSelToolbar(){
  selToolbar=document.createElement('div');
  selToolbar.className='seltools';
  selToolbar.innerHTML=`
    <button data-t="rotL" title="বাঁয়ে ১৫°">⟲</button>
    <button data-t="rotR" title="ডানে ১৫°">⟳</button>
    <div class="sep"></div>
    <button data-t="up" title="উপরে">⬆</button>
    <button data-t="down" title="নিচে">⬇</button>
    <div class="sep"></div>
    <button data-t="dup" title="ডুপ্লিকেট">⧉</button>
    <button data-t="hide" title="লুকাও">👁</button>
    <button class="del" data-t="del" title="ডিলিট">✕</button>`;
  selToolbar.addEventListener('click',e=>{
    const b=e.target.closest('button'); if(!b||!sel)return;
    const t=b.dataset.t;
    if(t==='rotL')sel.rot[1]-=Math.PI/12;
    if(t==='rotR')sel.rot[1]+=Math.PI/12;
    if(t==='up')sel.pos[1]+=2.5;
    if(t==='down')sel.pos[1]=Math.max(sel.size[1]/2,sel.pos[1]-2.5);
    if(t==='dup')$('btnDup').click();
    if(t==='hide'){sel.visible=false;select(null);}
    if(t==='del')$('btnDel').click();
    if(t!=='del'&&t!=='hide'){syncProps();pushHistory();E.sfx.click();}
  });
  viewport.appendChild(selToolbar);
}
function positionSelToolbar(){
  if(!selToolbar)return;
  if(!sel){selToolbar.style.display='none';return;}
  if(!renderInfo||!renderInfo.projPt){selToolbar.style.display='none';return;}
  const top=[sel.pos[0],sel.pos[1]+sel.size[1]*0.75+3,sel.pos[2]];
  const q=renderInfo.projPt(top);
  if(!q){selToolbar.style.display='none';return;}
  selToolbar.style.display='flex';
  const vw=viewport.clientWidth;
  const x=Math.max(120,Math.min(vw-120,q[0]));
  selToolbar.style.left=x+'px';
  selToolbar.style.top=Math.max(60,q[1])+'px';
}
buildSelToolbar();

/* prop inputs */
function bindNum(id,fn){
  $(id).addEventListener('input',()=>{
    if(!sel)return;
    fn(parseFloat($(id).value)||0);
    render();
  });
  $(id).addEventListener('change',pushHistory);
}
bindNum('pX',v=>sel.pos[0]=snapOn?Math.round(v/2.5)*2.5:v);
bindNum('pY',v=>sel.pos[1]=v);
bindNum('pZ',v=>sel.pos[2]=snapOn?Math.round(v/2.5)*2.5:v);
bindNum('rX',v=>sel.rot[0]=v*Math.PI/180);
bindNum('rY',v=>sel.rot[1]=v*Math.PI/180);
bindNum('rZ',v=>sel.rot[2]=v*Math.PI/180);
bindNum('sX',v=>{sel.size[0]=Math.max(0.2,v);resizeMesh(sel);});
bindNum('sY',v=>{sel.size[1]=Math.max(0.2,v);resizeMesh(sel);});
bindNum('sZ',v=>{sel.size[2]=Math.max(0.2,v);resizeMesh(sel);});

function resizeMesh(o){
  const k=kindOf(o);
  if(k==='composite'){
    const base=stlBase['base_'+o.id]||(stlBase['base_'+o.id]=o.size.slice());
    o.scale=[o.size[0]/base[0],o.size[1]/base[1],o.size[2]/base[2]];
    return;
  }
  if(k==='sphere')o.mesh=E.mesh.sphere(o.size[0]/2,14,10);
  else if(k==='torus')o.mesh=E.mesh.torus(Math.max(1,o.size[0]/2-1.1),1.1,18,8);
  else if(k==='cyl')o.mesh=E.mesh.cylinder(o.size[0]/2,o.size[1],20);
  else if(o.customMesh){/* stl: scale via scale factor */
    const base=stlBase[o.customMesh]||[10,10,10];
    o.scale=[o.size[0]/base[0],o.size[1]/base[1],o.size[2]/base[2]];
    return;
  }
  else o.mesh=E.mesh.box(o.size[0],o.size[1],o.size[2]);
}
const stlBase={};

$('btnDup').onclick=()=>{
  if(!sel)return;
  const c=JSON.parse(JSON.stringify({n:sel.name,k:sel.kind}));
  const part={mesh:sel.mesh,size:sel.size.slice(),color:sel.color,name:sel.name+' কপি',kind:sel.kind};
  const o=addObject(part,[sel.pos[0]+6,sel.pos[1],sel.pos[2]+6]);
  o.rot=sel.rot.slice(); o.scale=sel.scale.slice(); o.customMesh=sel.customMesh;
  select(o); pushHistory(); toast('ডুপ্লিকেট হয়েছে');
};
$('btnDel').onclick=()=>{
  if(!sel)return;
  scene.objects=scene.objects.filter(o=>o!==sel);
  select(null); pushHistory(); toast('ডিলিট হয়েছে');
};

/* ---------- palette render ---------- */
function partThumbSVG(id){
  const s='width="34" height="26" viewBox="0 0 34 26"';
  switch(id){
    case 'box': return `<svg ${s}><rect x="7" y="5" width="20" height="16" rx="3" fill="#57534E"/></svg>`;
    case 'plate': return `<svg ${s}><rect x="4" y="10" width="26" height="7" rx="2.5" fill="#A8A29E"/></svg>`;
    case 'beam': return `<svg ${s}><rect x="3" y="10" width="28" height="6" rx="3" fill="#D97706"/></svg>`;
    case 'cyl': return `<svg ${s}><rect x="11" y="4" width="12" height="18" rx="6" fill="#0D9488"/></svg>`;
    case 'sphere': return `<svg ${s}><circle cx="17" cy="13" r="9" fill="#0284C7"/></svg>`;
    case 'cone': return `<svg ${s}><path d="M17 4 L26 22 L8 22 Z" fill="#E11D48"/></svg>`;
    case 'wheel': return `<svg ${s}><circle cx="17" cy="13" r="9" fill="#292524"/><circle cx="17" cy="13" r="3.5" fill="#A8A29E"/></svg>`;
    case 'motor': return `<svg ${s}><rect x="10" y="5" width="14" height="16" rx="3" fill="#7C3AED"/><rect x="24" y="10" width="5" height="6" rx="1" fill="#57534E"/></svg>`;
    case 'axle': return `<svg ${s}><rect x="3" y="11" width="28" height="4" rx="2" fill="#A8A29E"/></svg>`;
    case 'bracket': return `<svg ${s}><path d="M8 4 h6 v12 h12 v6 h-18 z" fill="#57534E"/></svg>`;
    case 'caster': return `<svg ${s}><circle cx="17" cy="15" r="7" fill="#292524"/><rect x="12" y="3" width="10" height="6" rx="2" fill="#78716C"/></svg>`;
    case 'motorbox': return `<svg ${s}><rect x="8" y="5" width="18" height="16" rx="3" fill="#16A34A"/><circle cx="17" cy="13" r="4" fill="#F5F5F4"/></svg>`;
    case 'sensor': return `<svg ${s}><rect x="9" y="7" width="16" height="12" rx="3" fill="#D97706"/><circle cx="17" cy="13" r="3" fill="#FEF3C7"/></svg>`;
    case 'gripper': return `<svg ${s}><rect x="8" y="4" width="5" height="18" rx="2" fill="#0D9488"/><rect x="21" y="4" width="5" height="18" rx="2" fill="#0D9488"/><rect x="13" y="2" width="8" height="5" rx="2" fill="#14B8A6"/></svg>`;
    case 'st-diffbot': return `<svg ${s}><rect x="8" y="8" width="18" height="9" rx="2" fill="#292524"/><circle cx="11" cy="19" r="4" fill="#57534E"/><circle cx="23" cy="19" r="4" fill="#57534E"/><rect x="24" y="4" width="4" height="6" rx="1" fill="#D97706"/></svg>`;
    case 'st-arm': return `<svg ${s}><rect x="12" y="18" width="10" height="5" rx="2" fill="#57534E"/><rect x="15" y="8" width="4" height="12" rx="2" fill="#0D9488"/><rect x="15" y="3" width="10" height="4" rx="2" fill="#14B8A6"/></svg>`;
    case 'st-rover': return `<svg ${s}><rect x="6" y="8" width="22" height="8" rx="2" fill="#475569"/><circle cx="10" cy="19" r="3.5" fill="#292524"/><circle cx="24" cy="19" r="3.5" fill="#292524"/><rect x="15" y="3" width="5" height="6" rx="1" fill="#0284C7"/></svg>`;
    case 'st-car': return `<svg ${s}><path d="M5 15 q2-6 7-6 h10 q5 0 7 6 v3 h-24 z" fill="#E11D48"/><circle cx="11" cy="19" r="3" fill="#292524"/><circle cx="23" cy="19" r="3" fill="#292524"/></svg>`;
    default: return `<svg ${s}><rect x="8" y="6" width="18" height="14" rx="3" fill="#78716C"/></svg>`;
  }
}
/* palette drag-to-canvas */
function placePartAt(it,wx,wz){
  const o=addObject(it.make(),[wx||0,0,wz||0]);
  placeOnGround(o);
  if(snapOn){o.pos[0]=Math.round(o.pos[0]/2.5)*2.5;o.pos[2]=Math.round(o.pos[2]/2.5)*2.5;}
  select(o); pushHistory(); E.sfx.add();
  toast(o.name+' যোগ হয়েছে');
}
let palDrag=null;
function palMove(e){
  if(!palDrag)return;
  const moved=Math.hypot(e.clientX-palDrag.sx,e.clientY-palDrag.sy);
  if(!palDrag.ghost&&moved>6){
    palDrag.ghost=document.createElement('div');
    palDrag.ghost.className='block ghost b-util';
    palDrag.ghost.innerHTML=`<span>${palDrag.it.name}</span>`;
    document.body.appendChild(palDrag.ghost);
  }
  if(palDrag.ghost){
    palDrag.ghost.style.left=(e.clientX-30)+'px';
    palDrag.ghost.style.top=(e.clientY-18)+'px';
  }
}
function palUp(e){
  window.removeEventListener('pointermove',palMove);
  const pd=palDrag; palDrag=null;
  if(!pd)return;
  if(pd.ghost){
    pd.ghost.remove();
    const r=canvas.getBoundingClientRect();
    if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){
      const p=E.cam.rayPlaneY(cam,e.clientX-r.left,e.clientY-r.top,r.width,r.height,0);
      placePartAt(pd.it,p?p[0]:0,p?p[2]:0);
    }else{
      toast('দৃশ্যের উপরে ছাড়ুন','err');
    }
    return;
  }
  placePartAt(pd.it,0,0); // simple click → view center
}

function renderPalette(){
  for(const [gid,items] of [['grpBasic',LIB.basic],['grpMech',LIB.mech],['grpStarter',LIB.starter]]){
    const g=$(gid); g.innerHTML='';
    for(const it of items){
      const d=document.createElement('div');
      d.className='part-card';
      d.innerHTML=`<div class="part-thumb">${partThumbSVG(it.id)}</div><div class="part-name">${it.name}</div>`;
      if(it.make){
        d.addEventListener('pointerdown',e=>{
          e.preventDefault();
          palDrag={it,sx:e.clientX,sy:e.clientY,ghost:null};
          window.addEventListener('pointermove',palMove);
          window.addEventListener('pointerup',palUp,{once:true});
        });
      }else{
        d.onclick=()=>{
          if(scene.objects.length && !confirm('দৃশ্য বদলে স্টার্টার প্রজেক্ট লোড করব?'))return;
          scene.objects=[]; sel=null;
          STARTERS[it.id]();
          select(scene.objects[0]||null);
          pushHistory(); frameAll();
          E.sfx.run();
          toast(it.name+' লোড হয়েছে');
        };
      }
      g.appendChild(d);
    }
  }
}

/* my parts: saved snapshots */
function renderMine(){
  const g=$('grpMine'); g.innerHTML='';
  const mine=JSON.parse(store.get('constructa_parts')||'[]');
  if(!mine.length){g.innerHTML='<div class="empty" style="grid-column:1/-1;padding:10px">এখনো কিছু সেভ করা নেই</div>';return;}
  mine.forEach((p,i)=>{
    const d=document.createElement('div');
    d.className='part-card';
    d.innerHTML=`<div class="part-thumb">${partThumbSVG(p.thumb||'box')}</div><div class="part-name">${p.name}</div>`;
    d.onclick=()=>{
      for(const od of p.objs){
        const part={mesh:E.mesh.box(od.size[0],od.size[1],od.size[2]),size:od.size,color:od.color,name:od.name};
        const o=addObject(part,od.pos.slice());
        o.rot=od.rot.slice();
        o.kind=od.kind||'box';
        resizeMesh(o);
      }
      pushHistory(); toast(p.name+' যোগ হয়েছে');
    };
    const del=document.createElement('button');
    del.textContent='✕'; del.style.cssText='position:absolute;top:4px;right:6px;font-size:10px;color:#78716C';
    d.style.position='relative'; d.appendChild(del);
    del.onclick=e=>{e.stopPropagation();mine.splice(i,1);store.set('constructa_parts',JSON.stringify(mine));renderMine();};
    g.appendChild(d);
  });
}

/* ---------- STL import ---------- */
function parseSTL(buffer){
  const dv=new DataView(buffer);
  const isASCII=(()=>{ // heuristic: "solid" header and no plausible binary count
    const head=new TextDecoder().decode(new Uint8Array(buffer,0,Math.min(80,buffer.byteLength)));
    if(!head.startsWith('solid'))return false;
    const ntri=dv.getUint32(80,true);
    return 84+ntri*50!==buffer.byteLength;
  })();
  const tris=[];
  if(isASCII){
    const txt=new TextDecoder().decode(buffer);
    const re=/vertex\s+([-\d.eE+]+)\s+([-\d.eE+]+)\s+([-\d.eE+]+)/g;
    let m,v=[];
    while((m=re.exec(txt))){
      v.push([parseFloat(m[1]),parseFloat(m[2]),parseFloat(m[3])]);
      if(v.length===3){tris.push(v);v=[];}
    }
  }else{
    const n=dv.getUint32(80,true);
    let off=84;
    for(let i=0;i<n&&off+50<=buffer.byteLength;i++,off+=50){
      const a=[dv.getFloat32(off+12,true),dv.getFloat32(off+16,true),dv.getFloat32(off+20,true)];
      const b=[dv.getFloat32(off+24,true),dv.getFloat32(off+28,true),dv.getFloat32(off+32,true)];
      const c=[dv.getFloat32(off+36,true),dv.getFloat32(off+40,true),dv.getFloat32(off+44,true)];
      tris.push([a,b,c]);
    }
  }
  if(!tris.length)throw new Error('STL পড়া যায়নি');
  // build mesh with dedup (simple)
  const verts=[],faces=[];
  const map=new Map();
  const key=p=>p.map(x=>Math.round(x*1000)).join(',');
  for(const t of tris){
    const f=t.map(p=>{
      const k=key(p);
      if(map.has(k))return map.get(k);
      const i=verts.length; verts.push(p); map.set(k,i); return i;
    });
    faces.push(f);
  }
  // center & normalize to ~18cm
  let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
  for(const p of verts)for(let i=0;i<3;i++){mn[i]=Math.min(mn[i],p[i]);mx[i]=Math.max(mx[i],p[i]);}
  const c=[(mn[0]+mx[0])/2,(mn[1]+mx[1])/2,(mn[2]+mx[2])/2];
  const size=[mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]];
  const s=18/Math.max(size[0],size[1],size[2],1e-6);
  const v2=verts.map(p=>[(p[0]-c[0])*s,-(p[2]-c[2])*s,(p[1]-c[1])*s]); // STL Z-up → Y-up
  return {mesh:E.mesh.Mesh?E.mesh.Mesh(v2,faces,true):{verts:v2,faces,closed:true},
          size:[size[0]*s,size[2]*s,size[1]*s]};
}
function handleSTLFile(file){
  const rd=new FileReader();
  rd.onload=()=>{
    try{
      const {mesh,size}=parseSTL(rd.result);
      const key='stl_'+Date.now();
      stlCache[key]=mesh;
      stlBase[key]=size.slice();
      const o=addObject({mesh,size,color:'#57534E',name:file.name.replace(/\.stl$/i,'').slice(0,18)},[0,0,0]);
      o.customMesh=key;
      placeOnGround(o);
      select(o); pushHistory(); frameAll();
      toast('STL ইমপোর্ট হয়েছে ('+mesh.faces.length+' ফেস)');
    }catch(err){toast('STL সমস্যা: '+err.message,'err');}
  };
  rd.readAsArrayBuffer(file);
}
$('dropImport').onclick=()=>$('fileSTL').click();
$('fileSTL').onchange=e=>{if(e.target.files[0])handleSTLFile(e.target.files[0]);e.target.value='';};
['dragover','dragenter'].forEach(ev=>$('dropImport').addEventListener(ev,e=>{e.preventDefault();$('dropImport').classList.add('over');}));
['dragleave','drop'].forEach(ev=>$('dropImport').addEventListener(ev,e=>{e.preventDefault();$('dropImport').classList.remove('over');}));
$('dropImport').addEventListener('drop',e=>{
  const f=e.dataTransfer.files[0];
  if(f&&/\.stl$/i.test(f.name))handleSTLFile(f);
  else toast('শুধু STL ফাইল সমর্থিত','err');
});
window.addEventListener('dragover',e=>e.preventDefault());
window.addEventListener('drop',e=>{
  e.preventDefault();
  const f=e.dataTransfer&&e.dataTransfer.files[0];
  if(f&&/\.stl$/i.test(f.name))handleSTLFile(f);
});

/* ---------- camera & interaction ---------- */
const binder=E.bindOrbit(canvas,cam,{
  onChange(){render();},
  onPick(x,y){
    const r=renderInfo;
    if(!r)return null;
    return E.pick(scene,cam,x,y,canvas.clientWidth,canvas.clientHeight,r.projPt);
  },
  onSelect(obj){select(obj);},
  onDragStart(obj,x,y,e){
    select(obj);
    dragObj=obj;
    // default: rigid rotation about the camera — apparent size NEVER changes
    // Shift: slide on the ground plane
    dragGround=!!(e&&e.shiftKey);
    dragP0=obj.pos.slice();
    if(dragGround){
      dragStart=E.cam.rayPlaneY(cam,x,y,canvas.clientWidth,canvas.clientHeight,dragP0[1]);
    }else{
      dragR=Math.hypot(dragP0[0]-camAxesEye()[0],dragP0[1]-camAxesEye()[1],dragP0[2]-camAxesEye()[2]);
      dragStart=raySphere(x,y,dragR);
    }
    return true;
  },
  onDragMove(x,y){
    if(!dragObj||!dragStart)return;
    if(dragGround){
      const p=E.cam.rayPlaneY(cam,x,y,canvas.clientWidth,canvas.clientHeight,dragP0[1]);
      if(!p)return;
      dragObj.pos[0]=dragP0[0]+(p[0]-dragStart[0]);
      dragObj.pos[2]=dragP0[2]+(p[2]-dragStart[2]);
      dragObj.pos[1]=dragP0[1];
    }else{
      const p=raySphere(x,y,dragR);
      const np=rotAboutEye(dragStart,p,dragP0);
      dragObj.pos[0]=np[0];
      dragObj.pos[1]=Math.max(dragObj.size[1]*0.5,np[1]);
      dragObj.pos[2]=np[2];
    }
    syncProps();
  },
  onDragEnd(){
    if(dragObj){
      // snap on release — smooth while dragging, tidy result
      if(snapOn){
        dragObj.pos[0]=Math.round(dragObj.pos[0]/2.5)*2.5;
        dragObj.pos[2]=Math.round(dragObj.pos[2]/2.5)*2.5;
      }
      // height settles back smoothly — drag moves laterally, height is deliberate (↑⬇)
      if(!dragGround&&Math.abs(dragObj.pos[1]-dragP0[1])>0.05){
        settle={obj:dragObj,y0:dragObj.pos[1],y1:dragP0[1],t0:performance.now()};
      }else{
        pushHistory();
      }
      E.sfx.click();
    }
    dragObj=null;
  }
});
let dragObj=null, dragStart=null, dragP0=null, dragR=30, dragGround=false, renderInfo=null, settle=null;
function camAxesEye(){return E.cam.camAxes(cam).eye;}
function raySphere(x,y,R){
  const {eye,dir}=E.cam.screenRay(cam,x,y,canvas.clientWidth,canvas.clientHeight);
  return E.V.add(eye,E.V.mul(dir,R));
}
/* rotate (P0-eye) from dir(s0) to dir(p): rigid motion about the camera */
function rotAboutEye(s0,p,P0){
  const eye=camAxesEye();
  const a=E.V.norm(E.V.sub(s0,eye)), b=E.V.norm(E.V.sub(p,eye));
  const v=E.V.sub(P0,eye);
  const axis=E.V.cross(a,b);
  const s=E.V.len(axis), c=Math.max(-1,Math.min(1,E.V.dot(a,b)));
  if(s<1e-8)return P0.slice();
  const k=E.V.mul(axis,1/s);
  const kv=E.V.cross(k,v), kvd=E.V.dot(k,v);
  const rot=E.V.add(E.V.add(E.V.mul(v,c),E.V.mul(kv,s)),E.V.mul(k,kvd*(1-c)));
  return E.V.add(eye,rot);
}

function frameAll(){
  binder.frame(scene,canvas.clientWidth,canvas.clientHeight);
  cam.pitch=Math.min(cam.pitch,0.6);
  render();
}
function render(){
  if(settle){
    if(!scene.objects.includes(settle.obj)){settle=null;}
    else{
      const u=Math.min(1,(performance.now()-settle.t0)/190);
      const e=u<0.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
      settle.obj.pos[1]=settle.y0+(settle.y1-settle.y0)*e;
      if(u>=1){settle=null;pushHistory();}
      else if(settle.obj===sel)syncProps();
    }
  }
  const W=canvas.clientWidth,H=canvas.clientHeight;
  renderInfo=E.render(ctx,W,H,cam,scene);
  positionSelToolbar();
}
const ctx=canvas.getContext('2d');

/* view presets */
$('segView').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b)return;
  $('segView').querySelectorAll('button').forEach(x=>x.classList.remove('on'));
  b.classList.add('on');
  const v=b.dataset.view;
  if(v==='top'){cam.yaw=0;cam.pitch=1.45;}
  else if(v==='front'){cam.yaw=0;cam.pitch=0.06;}
  else{cam.yaw=0.72;cam.pitch=0.52;}
  render();
});

/* tool rail */
$('toolSelect').onclick=function(){this.classList.toggle('on');};
$('toolGrid').onclick=function(){
  snapOn=!snapOn; this.classList.toggle('on',snapOn);
  toast('গ্রিড স্ন্যাপ '+(snapOn?'চালু':'বন্ধ'));
};
$('toolAxes').onclick=function(){scene.axes=!scene.axes;this.classList.toggle('on',scene.axes);render();};
$('toolFrame').onclick=frameAll;

/* keyboard */
window.addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT')return;
  if(e.key==='f'||e.key==='F')frameAll();
  if(e.key==='Delete'||e.key==='Backspace')$('btnDel').click();
  if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();e.shiftKey?redo():undo();}
  if((e.ctrlKey||e.metaKey)&&e.key==='y'){e.preventDefault();redo();}
});

/* top actions */
$('btnUndo').onclick=undo;
$('btnRedo').onclick=redo;
$('btnSave').onclick=()=>{
  store.set('constructa_project',snapshot());
  // offer save current selection group as "my part"
  if(sel){
    const mine=JSON.parse(store.get('constructa_parts')||'[]');
    mine.push({name:sel.name,thumb:'box',objs:scene.objects.map(o=>({
      name:o.name,kind:kindOf(o),size:o.size.slice(),color:o.color,pos:o.pos.slice(),rot:o.rot.slice()
    }))});
    store.set('constructa_parts',JSON.stringify(mine.slice(-12)));
    renderMine();
  }
  toast('প্রজেক্ট সেভ হয়েছে');
};
$('btnExport').onclick=()=>{
  const blob=new Blob([snapshot()],{type:'application/json'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob); a.download='constructa-project.json'; a.click();
  toast('এক্সপোর্ট হয়েছে');
};
$('btnImportJson').onclick=()=>{
  const inp=document.createElement('input');
  inp.type='file'; inp.accept='.json';
  inp.onchange=()=>{
    const f=inp.files[0]; if(!f)return;
    const rd=new FileReader();
    rd.onload=()=>{
      try{restore(rd.result);pushHistory();toast('ইমপোর্ট হয়েছে');}
      catch(err){toast('ফাইল ঠিক নেই','err');}
    };
    rd.readAsText(f);
  };
  inp.click();
};
$('btnHelp').onclick=()=>$('helpModal').classList.add('show');
$('btnHelpClose').onclick=()=>$('helpModal').classList.remove('show');
$('btnClearAll').onclick=()=>{
  if(!confirm('দৃশ্যের সব অবজেক্ট মুছে দেব?'))return;
  scene.objects=[];select(null);pushHistory();
  $('helpModal').classList.remove('show');
};

/* hide hint after while */
setTimeout(()=>{const h=$('vpHint');if(h)h.style.opacity='0';},9000);

/* resize + continuous render */
new ResizeObserver(()=>render()).observe(viewport);
E.loop(()=>render());

/* ---------- init ---------- */
renderPalette();
renderMine();
// start with diffbot
STARTERS['st-diffbot']();
select(scene.objects[0]);
pushHistory();
frameAll();
if(!store.get('constructa_tour')){
  $('helpModal').classList.add('show');
  store.set('constructa_tour','1');
}
})();
