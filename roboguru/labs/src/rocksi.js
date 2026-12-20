/* Rocksi — robot arm simulator with IK drag & pose-block programs */
(function(){
"use strict";
/* safe storage (sandboxed iframes may block localStorage) */
const _mem={};
const store={
  get:k=>{try{return store.get(k)}catch(e){return _mem[k]!==undefined?_mem[k]:null}},
  set:(k,v)=>{try{store.set(k,v)}catch(e){_mem[k]=v}}
};
const $=id=>document.getElementById(id);

function toast(msg,kind){
  const w=$('toasts'), t=document.createElement('div');
  t.className='toast '+(kind||'ok'); t.textContent=msg;
  w.appendChild(t); setTimeout(()=>t.remove(),2400);
}

/* ================= arm kinematics ================= */
const LINK={h0:14,L1:26,L2:22,L3:12};
const LIMITS=[
  [-Math.PI,Math.PI],       // j0 base yaw
  [-Math.PI/2,Math.PI*0.9], // j1 shoulder
  [-0.25,Math.PI*1.05],     // j2 elbow
  [-Math.PI,Math.PI],       // j3 wrist pitch
  [-Math.PI,Math.PI],       // j4 wrist roll
];
const DEG=r=>r*180/Math.PI, RAD=d=>d*Math.PI/180;

function clampJ(j){
  return j.map((v,i)=>Math.max(LIMITS[i][0],Math.min(LIMITS[i][1],v)));
}
/* chain matrices: M0..M5 (M5 = TCP frame) */
function chain(j){
  const m=[];
  let M0=E.M.mul(E.M.rotY(j[0]),E.M.translate(0,LINK.h0,0));
  m.push(M0);
  let S=E.M.mul(M0,E.M.rotX(j[1])); // shoulder frame
  m.push(S);
  let El=E.M.mul(E.M.mul(S,E.M.translate(0,LINK.L1,0)),E.M.rotX(j[2])); // elbow frame
  m.push(El);
  let Wr=E.M.mul(E.M.mul(El,E.M.translate(0,LINK.L2,0)),E.M.rotX(j[3])); // wrist frame
  m.push(Wr);
  let Rl=E.M.mul(Wr,E.M.rotY(j[4])); // roll frame
  m.push(Rl);
  let TCP=E.M.mul(Rl,E.M.translate(0,LINK.L3,0));
  m.push(TCP);
  return m;
}
function tcpOf(j){const t=chain(j)[5];return [t[12],t[13],t[14]];}

/* analytic IK: keep gripper pointing down; returns joints */
function ikTo(x,y,z){
  const j0=Math.atan2(x,z);
  const r=Math.hypot(x,z);
  const wr=y+LINK.L3;               // wrist target height (TCP is L3 below wrist when pointing down)
  const h=wr-LINK.h0;
  let d=Math.hypot(r,h);
  const dmin=Math.abs(LINK.L1-LINK.L2)+0.01, dmax=LINK.L1+LINK.L2-0.01;
  d=Math.max(dmin,Math.min(dmax,d));
  const alpha=Math.atan2(r,h);
  const cosb=(LINK.L1*LINK.L1+d*d-LINK.L2*LINK.L2)/(2*LINK.L1*d);
  const beta=Math.acos(Math.max(-1,Math.min(1,cosb)));
  const j1=alpha-beta;
  const cosg=(LINK.L1*LINK.L1+LINK.L2*LINK.L2-d*d)/(2*LINK.L1*LINK.L2);
  const j2=Math.PI-Math.acos(Math.max(-1,Math.min(1,cosg)));
  const j3=Math.PI-(j1+j2);          // keep gripper down
  return clampJ([j0,j1,j2,j3,0]);
}

/* ================= scene state ================= */
const cam={yaw:0.8,pitch:0.5,dist:110,target:[0,22,0],fov:42};
const scene={grid:true,gridSize:60,gridCell:10,bg:'#F5F5F4'};

const joint=[0,0.6,1.0,Math.PI-(0.6+1.0),0]; // home
let grip=1; // 1=open, 0=closed

const cubes=[
  {pos:[26,4,14],size:8,color:'#D97706',held:false,scored:false},
  {pos:[-22,4,22],size:8,color:'#0284C7',held:false,scored:false},
  {pos:[34,4,-18],size:8,color:'#E11D48',held:false,scored:false},
];
const zones=[
  {pos:[-34,0.35,-26],r:15,color:'#16A34A'},
  {pos:[38,0.35,32],r:13,color:'#0D9488'},
];

function armObjects(){
  const objs=[];
  // floor + round platform
  objs.push({mesh:E.mesh.box(130,1.6,130),pos:[0,-0.8,0],rot:[0,0,0],color:'#EFEDEA',noShadow:true});
  objs.push({mesh:E.mesh.cylinder(34,1.2,30),pos:[0,0.6,0],rot:[0,0,0],color:'#E7E0D5',noShadow:true});
  // base
  objs.push({mesh:E.mesh.cylinder(10,3,22),pos:[0,2.1,0],rot:[0,0,0],color:'#57534E'});
  objs.push({mesh:E.mesh.cylinder(6.5,9,18),pos:[0,8.1,0],rot:[0,0,0],color:'#0D9488'});
  const m=chain(joint);
  // joint spheres at pivots (teal caps)
  objs.push({mesh:E.mesh.sphere(3.6,12,9),pos:[m[1][12],m[1][13],m[1][14]],rot:[0,0,0],color:'#14B8A6',noShadow:true});
  objs.push({mesh:E.mesh.sphere(3.1,12,9),pos:[m[2][12],m[2][13],m[2][14]],rot:[0,0,0],color:'#14B8A6',noShadow:true});
  objs.push({mesh:E.mesh.sphere(2.5,12,9),pos:[m[3][12],m[3][13],m[3][14]],rot:[0,0,0],color:'#0D9488',noShadow:true});
  // upper arm — rounded segment (cylinder) in shoulder frame
  objs.push(segCyl(m[1],0,LINK.L1/2,0, 3.4,LINK.L1-2, '#0F766E'));
  // forearm
  objs.push(segCyl(m[2],0,LINK.L2/2,0, 2.8,LINK.L2-2, '#14B8A6'));
  // wrist
  objs.push(segCyl(m[3],0,LINK.L3/2,0, 2.2,LINK.L3-1, '#0D9488'));
  // gripper palm
  objs.push(segBox(m[5],0,-1.6,0, 7,2.6,4.5, '#0F766E'));
  // fingers
  const g=grip; // 1 open
  objs.push(segBox(m[5],0,-5.2, 2.2+g*2.6, 1.7,7,1.7, '#115E59'));
  objs.push(segBox(m[5],0,-5.2,-2.2-g*2.6, 1.7,7,1.7, '#115E59'));
  return objs;
}
function segCyl(mat,px,py,pz, r,h,color){
  const local=E.M.mul(mat,E.M.translate(px,py,pz));
  return {mesh:E.mesh.cylinder(r,h,14),mat:local,color,pos:[mat[12],mat[13],mat[14]]};
}
function segBox(mat,px,py,pz, w,h,d,color){
  // place box at local offset (px,py,pz) of frame mat
  const local=E.M.mul(mat,E.M.translate(px,py,pz));
  return {mesh:E.mesh.box(w,h,d),mat:local,color,pos:[mat[12],mat[13],mat[14]]};
}
function sceneObjects(){
  const objs=armObjects();
  for(const z of zones)
    objs.push({mesh:E.mesh.cylinder(z.r,0.8,24),pos:z.pos,rot:[0,0,0],color:z.color,noShadow:true});
  if(ghostTarget){
    objs.push({mesh:E.mesh.sphere(2.6,10,8),pos:ghostTarget,rot:[0,0,0],color:'#5EEAD4',noShadow:true});
    objs.push({mesh:E.mesh.sphere(1.1,8,6),pos:ghostTarget,rot:[0,0,0],color:'#0D9488',noShadow:true});
  }
  for(const c of cubes){
    if(c.held){
      const t=chain(joint)[5];
      const pos=[t[12],t[13]-6,t[14]];
      c.pos=pos;
      objs.push({mesh:E.mesh.box(c.size,c.size,c.size),pos,rot:[0,0,0],color:c.color});
    }else{
      objs.push({mesh:E.mesh.box(c.size,c.size,c.size),pos:c.pos,rot:[0,0,0],color:c.color});
    }
  }
  return objs;
}

/* ================= render & camera ================= */
const canvas=$('armCanvas'), ctx=canvas.getContext('2d');
let renderInfo=null;
function render(){
  renderInfo=E.render(ctx,canvas.clientWidth,canvas.clientHeight,cam,{objects:sceneObjects(),...scene});
}
E.bindOrbit(canvas,cam,{
  onChange(){render();},
  onPick(x,y){
    return renderInfo?E.pick({objects:sceneObjects()},cam,x,y,canvas.clientWidth,canvas.clientHeight,renderInfo.projPt):null;
  },
  onDragStart(obj,x,y){
    if(!dragMode)return false;
    dragTCP=true;
    return true; // consume → we do IK drag
  },
  onDragMove(x,y){
    if(!dragTCP)return;
    // plane facing camera through current TCP
    const t=tcpOf(joint);
    const {fwd}=E.cam.camAxes(cam);
    const nrm=E.V.norm([fwd[0],0,fwd[2]]);
    const {eye,dir}=E.cam.screenRay(cam,x,y,canvas.clientWidth,canvas.clientHeight);
    const denom=E.V.dot(dir,nrm);
    if(Math.abs(denom)<1e-4)return;
    const tHit=E.V.dot(E.V.sub(t,eye),nrm)/denom;
    if(tHit<0)return;
    const p=E.V.add(eye,E.V.mul(dir,tHit));
    p[1]=Math.max(6,Math.min(64,p[1]));
    p[0]=Math.max(-64,Math.min(64,p[0]));
    p[2]=Math.max(-64,Math.min(64,p[2]));
    ghostTarget=[p[0],p[1],p[2]];
    const j=ikTo(p[0],p[1],p[2]);
    for(let i=0;i<4;i++)joint[i]=j[i];
    syncJoints();render();
  },
  onDragEnd(){dragTCP=false;ghostTarget=null;}
});
let dragTCP=false, dragMode=true, ghostTarget=null;
new ResizeObserver(render).observe(canvas.parentElement);

/* ================= joint sliders ================= */
const JNAMES=[
  ['বেস ঘূর্ণন · J0',-180,180],
  ['শোল্ডার · J1',-90,162],
  ['এলবো · J2',-14,190],
  ['রিস্ট পিচ · J3',-180,180],
  ['রিস্ট রোল · J4',-180,180],
];
function renderJoints(){
  const L=$('jointList'); L.innerHTML='';
  JNAMES.forEach(([name,mn,mx],i)=>{
    const row=document.createElement('div');
    row.className='joint-row';
    row.innerHTML=`<div class="joint-top"><b>${name}</b><span id="jv${i}">0°</span></div>
      <input type="range" id="js${i}" min="${mn}" max="${mx}" step="1" value="0">`;
    L.appendChild(row);
  });
  JNAMES.forEach(([name,mn,mx],i)=>{
    $('js'+i).addEventListener('input',e=>{
      joint[i]=RAD(parseFloat(e.target.value));
      syncJoints();render();
    });
  });
  // gripper slider
  const g=document.createElement('div');
  g.className='joint-row';
  g.innerHTML=`<div class="joint-top"><b>গ্রিপার · J5</b><span id="jv5">খোলা</span></div>
    <input type="range" id="js5" min="0" max="100" step="1" value="100">`;
  L.appendChild(g);
  $('js5').addEventListener('input',e=>{
    const v=parseFloat(e.target.value)/100;
    const closing=v<0.5;
    setGrip(v);
    if(closing)tryPick(); else tryDrop();
  });
}
function setGrip(v){grip=v;$('jv5').textContent=v>0.5?'খোলা':'বন্ধ';$('gripState').textContent=v>0.5?'খোলা':'বন্ধ';}
function syncJoints(){
  JNAMES.forEach((_,i)=>{
    const deg=Math.round(DEG(joint[i]));
    const s=$('js'+i); if(s&&document.activeElement!==s)s.value=deg;
    const v=$('jv'+i); if(v)v.textContent=deg+'°';
  });
  const t=tcpOf(joint);
  $('tcpX').textContent=t[0].toFixed(1);
  $('tcpY').textContent=t[1].toFixed(1);
  $('tcpZ').textContent=t[2].toFixed(1);
  $('cubesHeld').textContent=cubes.filter(c=>c.held).length;
  $('cubesPlaced').textContent=cubes.filter(c=>c.scored).length;
}
function tryPick(){
  if(grip>0.5)return;
  const t=tcpOf(joint);
  for(const c of cubes){
    if(c.held)continue;
    const d=Math.hypot(c.pos[0]-t[0],c.pos[2]-t[2]);
    if(d<18&&Math.abs(c.pos[1]+c.size/2-t[1])<16){
      c.held=true;toast('ঘন ধরা হলো');break;
    }
  }
}
function tryDrop(){
  if(grip<=0.5)return;
  for(const c of cubes){
    if(!c.held)continue;
    c.held=false;
    c.pos=[c.pos[0],c.size/2,c.pos[2]];
    for(const z of zones){
      if(Math.hypot(c.pos[0]-z.pos[0],c.pos[2]-z.pos[2])<z.r){
        if(!c.scored){c.scored=true;toast('ঘন জোনে রাখা হলো ✓');}
      }
    }
    break;
  }
}

/* ================= pose library ================= */
const poseLib=[{name:'হোম',j:[0,0.6,1.0,Math.PI-1.6,0]}];
function renderPoseLib(){
  const L=$('poseLib'); L.innerHTML='';
  poseLib.forEach((p,i)=>{
    const d=document.createElement('button');
    d.className='chip teal';
    d.textContent='✦ '+p.name;
    d.title='ক্লিক: রোবোটে পাঠান';
    d.onclick=()=>{goPose(p.j);toast(p.name+' পোজে গেল');};
    L.appendChild(d);
  });
}
$('btnCapture').onclick=()=>{
  const name='পোজ '+(poseLib.length);
  poseLib.push({name,j:joint.slice()});
  renderPoseLib();toast('পোজ সেভ হয়েছে');
};

/* ================= program blocks ================= */
let program=[
  {type:'comment',text:'উদাহরণ: সামনে এগিয়ে হাত নাড়া'},
  {type:'moveJ',pose:[0,0.9,1.5,Math.PI-2.4,0.6],speed:1},
  {type:'moveJ',pose:[0,0.9,1.5,Math.PI-2.4,-0.6],speed:1},
  {type:'wait',ms:300},
];
const PLIMITS={j0:LIMITS[0],j1:LIMITS[1],j2:LIMITS[2],j3:LIMITS[3],j4:LIMITS[4]};

function progBlockEl(b,ctxList,idx,depth){
  const el=document.createElement('div');
  el.style.cssText='background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:10px 12px';
  let inner='';
  if(b.type==='moveJ'){
    const degs=b.pose.slice(0,5).map(v=>Math.round(DEG(v)));
    inner=`<div style="font-weight:700;font-size:12.5px;color:var(--teal-d);margin-bottom:5px">MoveJ — জয়েন্ট পোজ</div>
      <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px">
        ${degs.map((d,i)=>`<span class="chip" style="padding:3px 7px;font-size:10.5px">J${i}=${d}°</span>`).join('')}
      </div>`;
  }else if(b.type==='grip'){
    inner=`<div style="font-weight:700;font-size:12.5px;color:var(--green)">গ্রিপার: <select class="field" style="display:inline-flex;width:110px;padding:3px 8px" data-k="v">
      <option value="open" ${b.v==='open'?'selected':''}>খোলো</option>
      <option value="close" ${b.v==='close'?'selected':''}>বন্ধ</option></select></div>`;
  }else if(b.type==='wait'){
    inner=`<div style="font-weight:700;font-size:12.5px">⏱ অপেক্ষা: <span class="slot-num" style="background:var(--bg2);border-color:var(--line2)"><input type="number" value="${b.ms}" data-k="ms" style="color:var(--ink);width:60px"> <small style="opacity:.7">ms</small></span></div>`;
  }else if(b.type==='comment'){
    inner=`<div style="font-size:12px;color:var(--muted);font-weight:600">✏ <input type="text" value="${b.text}" data-k="text" style="border:none;background:transparent;outline:none;width:80%;font-size:12px;color:var(--muted)"></div>`;
  }else if(b.type==='repeat'){
    inner=`<div style="font-weight:700;font-size:12.5px;color:var(--amber);margin-bottom:5px">🔁 <span class="slot-num" style="background:var(--amber-l);border-color:transparent;color:var(--amber)"><input type="number" value="${b.n}" data-k="n" style="color:var(--amber);width:52px"> <small>বার</small></span> পুনরাবৃত্তি</div>
      <div class="c-body" style="background:var(--bg2);border-left-color:var(--amber)"></div>
      <button class="btn btn-ghost btn-sm" data-act="addinner" style="margin-top:6px">+ ভেতরে পোজ</button>`;
  }
  el.innerHTML=inner+`
    <div style="display:flex;gap:4px;margin-top:8px">
      ${b.type==='moveJ'?`<button class="btn btn-ghost btn-sm" data-act="torobot">↻ রোবোটে</button><button class="btn btn-ghost btn-sm" data-act="fromrobot">📸 রোবোট থেকে</button>`:''}
      <span style="flex:1"></span>
      <button class="btn btn-ghost btn-icon btn-sm" data-act="up">↑</button>
      <button class="btn btn-ghost btn-icon btn-sm" data-act="down">↓</button>
      <button class="btn btn-ghost btn-icon btn-sm" data-act="dup">⧉</button>
      <button class="btn btn-danger btn-icon btn-sm" data-act="del">✕</button>
    </div>`;
  if(b.type==='repeat'){
    const body=el.querySelector('.c-body');
    if(!b.children.length)body.innerHTML='<div class="empty" style="padding:8px;font-size:11px">ভেতরে পোজ যোগ করুন</div>';
    b.children.forEach((c,ci)=>body.appendChild(progBlockEl(c,b.children,ci,depth+1)));
  }
  el.addEventListener('click',e=>{
    const btn=e.target.closest('button[data-act]');
    if(!btn)return;
    const act=btn.dataset.act;
    const i=ctxList.indexOf(b);
    if(act==='del'){ctxList.splice(i,1);}
    if(act==='up'&&i>0){ctxList.splice(i,1);ctxList.splice(i-1,0,b);}
    if(act==='down'&&i<ctxList.length-1){ctxList.splice(i,1);ctxList.splice(i+1,0,b);}
    if(act==='dup'){ctxList.splice(i+1,0,JSON.parse(JSON.stringify(b)));}
    if(act==='torobot'){goPose(b.pose.slice());}
    if(act==='fromrobot'){b.pose=joint.slice();toast('রোবোটের পোজ ব্লকে বসানো হলো');}
    if(act==='addinner'){b.children.push({type:'moveJ',pose:joint.slice(),speed:1});}
    renderProg();
  });
  el.addEventListener('input',e=>{
    const k=e.target.dataset.k;
    if(!k)return;
    if(k==='ms')b.ms=parseFloat(e.target.value)||0;
    else if(k==='n')b.n=Math.max(1,parseInt(e.target.value)||1);
    else if(k==='text')b.text=e.target.value;
    else if(k==='v')b.v=e.target.value;
    else if(k.startsWith('j')){}
    renderProgSummary();
  });
  el.addEventListener('change',e=>{
    if(e.target.dataset.k==='v')b.v=e.target.value;
  });
  return el;
}
function renderProgSummary(){}
function renderProg(){
  const L=$('progList'); L.innerHTML='';
  $('progEmpty').style.display=program.length?'none':'';
  program.forEach((b,i)=>L.appendChild(progBlockEl(b,program,i,0)));
}
document.querySelectorAll('[data-add]').forEach(btn=>{
  btn.onclick=()=>{
    const t=btn.dataset.add;
    if(t==='moveJ')program.push({type:'moveJ',pose:joint.slice(),speed:1});
    if(t==='grip')program.push({type:'grip',v:'open'});
    if(t==='wait')program.push({type:'wait',ms:400});
    if(t==='repeat')program.push({type:'repeat',n:2,children:[{type:'moveJ',pose:joint.slice(),speed:1}]});
    if(t==='comment')program.push({type:'comment',text:'নোট'});
    renderProg();
  };
});

/* ================= animation ================= */
let running=false,abort=false,animSpeed=1;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function ease(t){return t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;}
function goPose(target,speedFactor){
  return new Promise(resolve=>{
    const start=joint.slice();
    const dist=Math.max(...target.map((v,i)=>Math.abs(v-start[i])));
    const dur=Math.max(280,dist/(1.6*(speedFactor||animSpeed)))*1.0;
    const t0=performance.now();
    (function step(){
      if(abort){resolve();return;}
      const u=Math.min(1,(performance.now()-t0)/dur);
      const e=ease(u);
      for(let i=0;i<5;i++)joint[i]=start[i]+(target[i]-start[i])*e;
      syncJoints();render();
      if(u<1)requestAnimationFrame(step); else resolve();
    })();
  });
}
async function gripTo(close){
  const target=close?0:1;
  const start=grip;
  const t0=performance.now();
  await new Promise(resolve=>{
    (function step(){
      if(abort){resolve();return;}
      const u=Math.min(1,(performance.now()-t0)/260);
      setGrip(start+(target-start)*u);
      render();
      if(u<1)requestAnimationFrame(step); else resolve();
    })();
  });
  if(close)tryPick(); else tryDrop();
  close?E.sfx.grip():E.sfx.drop();
  syncJoints();render();
}
async function runBlocks(list,depth){
  for(const b of list||program){
    if(abort)return;
    if(b.type==='moveJ'){
      const p=b.pose.slice(0,5);
      await goPose(p,(b.speed||1)*animSpeed);
    }else if(b.type==='grip'){
      await gripTo(b.v==='close');
    }else if(b.type==='wait'){
      await wait(b.ms);
    }else if(b.type==='repeat'){
      for(let i=0;i<b.n;i++){if(abort)return;await runBlocks(b.children,depth+1);}
    }else if(b.type==='comment'){
      toast('✏ '+b.text);
      await wait(250);
    }
  }
}
$('btnRun').onclick=async()=>{
  if(running)return;
  running=true;abort=false;
  $('runDot').className='dot run';$('runStatus').textContent='চলছে…';
  E.sfx.run();
  await runBlocks(program);
  running=false;
  if(!abort){$('runDot').className='dot';$('runStatus').textContent='সম্পন্ন ✓';toast('প্রোগ্রাম শেষ!');E.sfx.done();}
  else{$('runDot').className='dot';$('runStatus').textContent='থামানো';}
};
$('btnStop').onclick=()=>{
  abort=true;running=false;
  $('runDot').className='dot';$('runStatus').textContent='থামানো';
};
$('segSpeed').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b)return;
  $('segSpeed').querySelectorAll('button').forEach(x=>x.classList.remove('on'));
  b.classList.add('on'); animSpeed=parseFloat(b.dataset.sp);
});

/* ================= examples ================= */
function poseAt(x,y,z,roll){
  const j=ikTo(x,y,z);
  j[4]=roll||0;
  return j;
}
const EXAMPLES={
  wave(){
    return [
      {type:'comment',text:'হাত নাড়ানো — MoveJ ধাপ'},
      {type:'moveJ',pose:[0,1.0,1.4,Math.PI-2.4,0.8],speed:1},
      {type:'moveJ',pose:[0,1.0,1.4,Math.PI-2.4,-0.8],speed:1},
      {type:'moveJ',pose:[0,1.0,1.4,Math.PI-2.4,0.8],speed:1},
      {type:'moveJ',pose:[0,0.6,1.0,Math.PI-1.6,0],speed:1},
    ];
  },
  pick(){
    return [
      {type:'comment',text:'পিক অ্যান্ড প্লেস — কমলা ঘন → সবুজ জোন'},
      {type:'grip',v:'open'},
      {type:'moveJ',pose:poseAt(26,26,14),speed:1},
      {type:'moveJ',pose:poseAt(26,12,14),speed:0.6},
      {type:'grip',v:'close'},
      {type:'moveJ',pose:poseAt(26,28,14),speed:0.8},
      {type:'moveJ',pose:poseAt(-34,26,-26),speed:1},
      {type:'moveJ',pose:poseAt(-34,11,-26),speed:0.6},
      {type:'grip',v:'open'},
      {type:'moveJ',pose:[0,0.6,1.0,Math.PI-1.6,0],speed:1},
    ];
  },
  stack(){
    return [
      {type:'comment',text:'স্ট্যাক — দুই ঘন একের উপর এক'},
      {type:'grip',v:'open'},
      {type:'moveJ',pose:poseAt(-22,26,22),speed:1},
      {type:'moveJ',pose:poseAt(-22,11,22),speed:0.6},
      {type:'grip',v:'close'},
      {type:'moveJ',pose:poseAt(-22,30,22),speed:0.8},
      {type:'moveJ',pose:poseAt(26,26,14),speed:1},
      {type:'moveJ',pose:poseAt(26,15,14),speed:0.6},
      {type:'grip',v:'open'},
      {type:'moveJ',pose:[0,0.6,1.0,Math.PI-1.6,0],speed:1},
    ];
  },
  sort(){
    return [
      {type:'comment',text:'রং বাছাই — নীল ঘন → ডান জোন'},
      {type:'grip',v:'open'},
      {type:'moveJ',pose:poseAt(-22,26,22),speed:1},
      {type:'moveJ',pose:poseAt(-22,11,22),speed:0.6},
      {type:'grip',v:'close'},
      {type:'moveJ',pose:poseAt(-22,30,22),speed:0.8},
      {type:'moveJ',pose:poseAt(38,24,32),speed:1},
      {type:'moveJ',pose:poseAt(38,11,32),speed:0.6},
      {type:'grip',v:'open'},
      {type:'moveJ',pose:[0,0.6,1.0,Math.PI-1.6,0],speed:1},
    ];
  },
};
document.querySelectorAll('[data-ex]').forEach(m=>{
  m.onclick=()=>{
    const ex=EXAMPLES[m.dataset.ex];
    if(!ex)return;
    program=ex();
    renderProg();
    switchTab('prog');
    toast('উদাহরণ লোড হয়েছে');
  };
});

/* ================= tabs / actions ================= */
function switchTab(t){
  $('rightTabs').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.tab===t));
  $('tabJoints').style.display=t==='joints'?'':'none';
  $('tabProg').style.display=t==='prog'?'':'none';
  $('tabEx').style.display=t==='ex'?'':'none';
}
$('rightTabs').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(b)switchTab(b.dataset.tab);
});

$('btnNew').onclick=()=>{
  if(!confirm('নতুন খালি প্রোগ্রাম?'))return;
  program=[];renderProg();
};
$('btnSave').onclick=()=>{
  store.set('rocksi_program',JSON.stringify(program));
  store.set('rocksi_poses',JSON.stringify(poseLib));
  toast('সেভ হয়েছে');
};
$('btnLoad').onclick=()=>{
  const s=store.get('rocksi_program');
  if(!s){toast('সেভ করা প্রোগ্রাম নেই','err');return;}
  try{
    program=JSON.parse(s);
    const pl=store.get('rocksi_poses');
    if(pl)poseLib.splice(0,poseLib.length,...JSON.parse(pl));
    renderProg();renderPoseLib();toast('লোড হয়েছে');
  }catch(e){toast('লোড ব্যর্থ','err');}
};
$('toolDrag').onclick=function(){
  dragMode=!dragMode;
  this.classList.toggle('on',dragMode);
  toast('গ্রিপার ড্র্যাগ '+(dragMode?'চালু':'বন্ধ')+' — এখন ক্লিকে সিলেক্ট/ঘোরানো');
};
$('toolFrame').onclick=()=>{
  cam.target=[0,22,0];cam.dist=110;render();
};
window.addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;
  if(e.key==='f'||e.key==='F')$('toolFrame').click();
  if(e.key===' '){e.preventDefault();running?$('btnStop').click():$('btnRun').click();}
  if(e.key==='g'||e.key==='G')gripTo(grip>0.5);
});

/* ================= init ================= */
renderJoints();
renderPoseLib();
renderProg();
syncJoints();
setGrip(1);
render();
E.loop(()=>render());
setTimeout(()=>{const h=$('vpHint');if(h)h.style.opacity='0';},10000);
if(!store.get('rocksi_tour')){
  $('helpModal').classList.add('show');
  store.set('rocksi_tour','1');
}
$('btnHelp').onclick=()=>$('helpModal').classList.add('show');
$('btnHelpClose').onclick=()=>$('helpModal').classList.remove('show');
})();
