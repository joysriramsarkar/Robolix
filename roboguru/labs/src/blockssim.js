/* BlockSim — block programming + differential-drive simulator */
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

/* ================= block definitions ================= */
const CATS=[
  {id:'move',label:'গতি',cls:'b-move'},
  {id:'grip',label:'গ্রিপার',cls:'b-grip'},
  {id:'sense',label:'সেন্সর',cls:'b-sense'},
  {id:'logic',label:'লজিক',cls:'b-logic'},
  {id:'loop',label:'লুপ',cls:'b-loop'},
  {id:'var',label:'ভেরিয়েবল',cls:'b-var'},
  {id:'util',label:'ইউটিল',cls:'b-util'},
];
const DEFS={
  move:{cat:'move',label:'▶ সামনে যাও',params:{cm:{t:'num',v:50,min:-500,max:500},speed:{t:'sel',v:'0.5',opts:[['0.25','২৫%'],['0.5','৫০%'],['1','১০০%']]}}},
  back:{cat:'move',label:'◀ পিছনে যাও',params:{cm:{t:'num',v:30},speed:{t:'sel',v:'0.5',opts:[['0.25','২৫%'],['0.5','৫০%'],['1','১০০%']]}}},
  turn:{cat:'move',label:'⟲ ঘোরো',params:{deg:{t:'num',v:90,min:-360,max:360},speed:{t:'sel',v:'0.5',opts:[['0.25','২৫%'],['0.5','৫০%'],['1','১০০%']]}}},
  setPower:{cat:'move',label:'⚙ মোটর পাওয়ার',params:{left:{t:'num',v:50,min:-100,max:100},right:{t:'num',v:50,min:-100,max:100}}},
  stop:{cat:'move',label:'■ থামো',params:{}},
  gripClose:{cat:'grip',label:'✊ গ্রিপার বন্ধ',params:{}},
  gripOpen:{cat:'grip',label:'🖐 গ্রিপার খোলো',params:{}},
  wait:{cat:'util',label:'⏱ অপেক্ষা',params:{ms:{t:'num',v:500,min:0,max:60000}}},
  telemetry:{cat:'sense',label:'📟 টেলিমেট্রি',params:{text:{t:'txt',v:'hello'}}},
  dist:{cat:'sense',label:'📏 দূরত্ব দেখাও',params:{}},
  ifDist:{cat:'logic',label:'❓ যদি সামনে দূরত্ব',params:{op:{t:'sel',v:'<',opts:[['<','<'],['>','>'],['<=','≤'],['>=','≥']]},cm:{t:'num',v:30,min:0,max:400}},cblock:true},
  ifLine:{cat:'logic',label:'❓ যদি লাইন পাওয়া যায়',params:{},cblock:true},
  repeat:{cat:'loop',label:'🔁 পুনরাবৃত্তি',params:{n:{t:'num',v:4,min:1,max:200}},cblock:true},
  setVar:{cat:'var',label:'🟣 ভেরিয়েবল সেট',params:{name:{t:'txt',v:'score'},value:{t:'num',v:0}}},
  changeVar:{cat:'var',label:'🟣 ভেরিয়েবল বদল',params:{name:{t:'txt',v:'score'},value:{t:'num',v:1}}},
  printVar:{cat:'sense',label:'📟 ভেরিয়েবল দেখাও',params:{name:{t:'txt',v:'score'}}},
  arc:{cat:'move',label:'◔ বাঁক ধরে যাও',params:{deg:{t:'num',v:90,min:-360,max:360},radius:{t:'num',v:30,min:5,max:200}}},
  beep:{cat:'util',label:'🔔 বিপ',params:{}},
  flash:{cat:'sense',label:'💡 ফ্ল্যাশ',params:{}},
  comment:{cat:'util',label:'✏ মন্তব্য',params:{text:{t:'txt',v:'নোট'}}},
};
const FIELDS={cm:'cm',deg:'°',ms:'ms',value:'',left:'%',right:'%',n:'বার',speed:''};

let idc=1;
function mkBlock(type,params,children){
  const def=DEFS[type];
  const p={};
  for(const k in def.params)p[k]=params&&params[k]!==undefined?params[k]:def.params[k].v;
  return {id:'b'+(idc++),type,params:p,children:children||[]};
}

/* ================= program state ================= */
let program=[
  mkBlock('comment',{text:'মিশন ১: সামনে গিয়ে ঘন তোলো'}),
  mkBlock('move',{cm:65}),
  mkBlock('beep'),
  mkBlock('gripClose'),
  mkBlock('arc',{deg:-90,radius:40}),
  mkBlock('move',{cm:35}),
  mkBlock('gripOpen'),
  mkBlock('telemetry',{text:'ঘন জোনে রাখা হলো!'}),
];

/* ================= workspace render & drag ================= */
const ws=$('workspace');
let dragState=null;

function slotHTML(b,key,extraCls){
  const def=DEFS[b.type], pd=def.params[key];
  const val=b.params[key];
  if(pd.t==='num')return `<span class="slot-num"><input type="number" value="${val}" data-b="${b.id}" data-k="${key}">${FIELDS[key]?'<small style="opacity:.75">'+FIELDS[key]+'</small>':''}</span>`;
  if(pd.t==='sel'){
    let o=pd.opts.map(([v,l])=>`<option value="${v}" ${v==val?'selected':''}>${l}</option>`).join('');
    return `<select class="slot-sel" data-b="${b.id}" data-k="${key}">${o}</select>`;
  }
  return `<span class="slot-num"><input type="text" value="${val}" data-b="${b.id}" data-k="${key}" style="width:90px"></span>`;
}

function blockEl(b,depth){
  const def=DEFS[b.type];
  const wrap=document.createElement('div');
  if(def.cblock){
    wrap.className='c-block';
    const head=document.createElement('div');
    head.className='block c-head '+catCls(def.cat);
    head.dataset.id=b.id;
    let slots='';
    for(const k in def.params)slots+=` <span style="opacity:.92">${paramLabel(b.type,k)}</span> `+slotHTML(b,k);
    head.innerHTML=`<span style="cursor:grab">⠿</span><span>${def.label}</span>${slots}<span class="b-actions"><button data-act="run" title="এই ব্লক">▶</button><button data-act="dup">⧉</button><button data-act="del">✕</button></span>`;
    wrap.appendChild(head);
    const body=document.createElement('div');
    body.className='c-body'; body.dataset.zone=b.id;
    if(!b.children.length)body.innerHTML='<div style="font-size:11px;opacity:.7;padding:3px 6px">এখানে ব্লক ছাড়ুন</div>';
    for(const c of b.children)body.appendChild(blockEl(c,depth+1));
    wrap.appendChild(body);
    const foot=document.createElement('div');
    foot.className='block c-foot '+catCls(def.cat);
    foot.style.height='14px'; foot.dataset.id=b.id;
    wrap.appendChild(foot);
    return wrap;
  }
  wrap.className='block '+catCls(def.cat);
  wrap.dataset.id=b.id;
  let slots='';
  for(const k in def.params)slots+=` <span style="opacity:.92">${paramLabel(b.type,k)}</span> `+slotHTML(b,k);
  wrap.innerHTML=`<span style="cursor:grab">⠿</span><span>${def.label}</span>${slots}<span class="b-actions"><button data-act="run">▶</button><button data-act="dup">⧉</button><button data-act="del">✕</button></span>`;
  return wrap;
}
function catCls(c){const d=CATS.find(x=>x.id===c);return d?d.cls:'b-util';}
function paramLabel(type,k){
  const m={cm:'',deg:'',ms:'সময়',speed:'গতি',n:'বার',left:'বাম',right:'ডান',op:'',text:'',name:'',value:''};
  return m[k]!==undefined?m[k]:k;
}

function renderWS(){
  ws.innerHTML='';
  if(!program.length){
    ws.innerHTML='<div class="empty"><div class="big">🧩</div>বাঁ প্যানেল থেকে ব্লক টেনে আনুন</div>';
    return;
  }
  for(const b of program)ws.appendChild(blockEl(b,0));
}

/* find block & parent list */
function findBlock(id,list){
  list=list||program;
  for(let i=0;i<list.length;i++){
    if(list[i].id===id)return {b:list[i],list,i};
    if(list[i].children){
      const r=findBlock(id,list[i].children);
      if(r)return r;
    }
  }
  return null;
}

/* param & action events (delegated) */
ws.addEventListener('input',e=>{
  const t=e.target;
  if(t.dataset&&t.dataset.b){
    const r=findBlock(t.dataset.b);
    if(r){r.b.params[t.dataset.k]=t.type==='number'?parseFloat(t.value):t.value;updateCode();}
  }
});
ws.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset&&t.dataset.b){
    const r=findBlock(t.dataset.b);
    if(r){r.b.params[t.dataset.k]=t.type==='number'?parseFloat(t.value):t.value;updateCode();}
  }
});
ws.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-act]');
  if(!btn)return;
  const blkEl=btn.closest('[data-id]');
  const id=blkEl.dataset.id;
  const r=findBlock(id);
  if(!r)return;
  const act=btn.dataset.act;
  if(act==='del'){r.list.splice(r.i,1);renderWS();updateCode();toast('ব্লক মুছেছ');E.sfx.del();}
  if(act==='dup'){
    const copy=JSON.parse(JSON.stringify(r.b));
    copy.id='b'+(idc++);
    copy.children.forEach(function reid(c){c.id='b'+(idc++);c.children.forEach(reid);});
    r.list.splice(r.i+1,0,copy);renderWS();updateCode();toast('কপি হয়েছে');
  }
  if(act==='run'){runSingle(r.b);}
});

/* ---- custom pointer drag: reorder / nest ---- */
function collectZones(){
  // returns list of {arr, idx, rect, el}
  const zones=[];
  const rootRects=[];
  const kids=[...ws.children].filter(el=>el.dataset&&el.dataset.id||el.classList.contains('c-block'));
  // root gaps
  const rootListEl=ws;
  const childEls=[...ws.children].filter(el=>el.classList.contains('block')||el.classList.contains('c-block'));
  childEls.forEach((el,i)=>{
    const r=el.getBoundingClientRect();
    zones.push({arr:program,idx:i,rect:{x:r.left,y:r.top,w:r.width,h:5},type:'gap',top:r.top+6});
    zones.push({arr:program,idx:i+1,rect:{x:r.left,y:r.bottom-6,w:r.width,h:10},type:'gap',top:r.bottom-6});
  });
  if(!childEls.length)zones.push({arr:program,idx:0,rect:ws.getBoundingClientRect(),type:'gap',top:ws.getBoundingClientRect().top+20});
  // C bodies
  ws.querySelectorAll('.c-body').forEach(body=>{
    const pid=body.parentElement.dataset.id;
    const r=findBlock(pid);
    if(!r)return;
    const arr=r.b.children;
    const bodyRect=body.getBoundingClientRect();
    const els=[...body.children].filter(el=>el.classList.contains('block')||el.classList.contains('c-block'));
    if(!els.length)zones.push({arr,idx:0,rect:bodyRect,type:'gap',top:bodyRect.top+bodyRect.height/2});
    els.forEach((el,i)=>{
      const rr=el.getBoundingClientRect();
      zones.push({arr,idx:i,type:'gap',top:rr.top+6,rect:{x:rr.left,y:rr.top,w:rr.width,h:5}});
      zones.push({arr,idx:i+1,type:'gap',top:rr.bottom-6,rect:{x:rr.left,y:rr.bottom-6,w:rr.width,h:8}});
    });
  });
  return zones;
}

let ghost=null, insertLine=null, dragBlock=null, dragFromTool=null, startXY=null, origEl=null;

function makeGhost(label,cls){
  const g=document.createElement('div');
  g.className='block ghost '+cls;
  g.innerHTML=`<span>⠿</span><span>${label}</span>`;
  document.body.appendChild(g);
  return g;
}
function showInsert(zone){
  if(!insertLine){
    insertLine=document.createElement('div');
    insertLine.className='insert-line';
    document.body.appendChild(insertLine);
    insertLine.style.position='fixed';
    insertLine.style.zIndex='998';
  }
  insertLine.style.display='block';
  const r=zone.rect||{x:0,y:zone.top,w:300};
  insertLine.style.left=(r.x!==undefined?r.x+18:100)+'px';
  insertLine.style.width=((r.w||260)-36)+'px';
  insertLine.style.top=(zone.top-2)+'px';
}
function hideInsert(){if(insertLine)insertLine.style.display='none';}

function pointerDown(e,inTool,type){
  if(e.target.closest('input,select,button'))return;
  startXY=[e.clientX,e.clientY];
  dragFromTool=inTool?type:null;
  dragBlock=inTool?null:(e.target.closest('[data-id]')||{dataset:{}}).dataset.id||null;
  origEl=inTool?null:e.target.closest('.block,.c-block');
  window.addEventListener('pointermove',pointerMove);
  window.addEventListener('pointerup',pointerUp,{once:true});
}
function pointerMove(e){
  if(!ghost&&startXY){
    const dx=e.clientX-startXY[0], dy=e.clientY-startXY[1];
    if(Math.abs(dx)+Math.abs(dy)<6)return;
    if(dragFromTool){
      const def=DEFS[dragFromTool];
      ghost=makeGhost(def.label,catCls(def.cat));
    }else if(dragBlock){
      const r=findBlock(dragBlock);
      if(!r){cleanupDrag();return;}
      ghost=makeGhost(DEFS[r.b.type].label,catCls(DEFS[r.b.type].cat));
      origEl&&origEl.classList.add('dragging');
    }else{cleanupDrag();return;}
  }
  if(!ghost)return;
  ghost.style.left=(e.clientX-30)+'px';
  ghost.style.top=(e.clientY-18)+'px';
  // find nearest zone
  const zones=collectZones();
  let best=null,bestD=1e9;
  for(const z of zones){
    const d=Math.abs(z.top-e.clientY)+(Math.abs(z.rect.x+80-e.clientX))*0.15;
    if(d<bestD){bestD=d;best=z;}
  }
  if(best&&bestD<90)showInsert(best); else hideInsert();
}
function pointerUp(e){
  window.removeEventListener('pointermove',pointerMove);
  if(!ghost){cleanupDrag();return;}
  const zones=collectZones();
  let best=null,bestD=1e9;
  for(const z of zones){
    const d=Math.abs(z.top-e.clientY)+(Math.abs(z.rect.x+80-e.clientX))*0.15;
    if(d<bestD){bestD=d;best=z;}
  }
  if(best&&bestD<90){
    let blk;
    if(dragFromTool){
      blk=mkBlock(dragFromTool);
    }else{
      const r=findBlock(dragBlock);
      if(r){
        blk=r.b;
        // remove from old spot (guard: dropping into own descendant)
        if(best.arr===blk.children){cleanupDrag();return;}
        r.list.splice(r.i,1);
        // adjust idx if same list
        if(best.arr===r.list&&best.idx>r.i)best.idx--;
      }
    }
    if(blk){best.arr.splice(best.idx,0,blk);renderWS();updateCode();E.sfx.add();}
  }
  cleanupDrag();
}
function cleanupDrag(){
  if(ghost){ghost.remove();ghost=null;}
  hideInsert();
  if(origEl){origEl.classList.remove('dragging');origEl=null;}
  dragBlock=null;dragFromTool=null;startXY=null;
}

/* toolbox */
let curCat='move';
function renderTool(){
  const cats=$('toolCats'); cats.innerHTML='';
  for(const c of CATS){
    const d=document.createElement('button');
    d.className='cat-chip'+(c.id===curCat?' on':'');
    d.textContent=c.label;
    d.onclick=()=>{curCat=c.id;renderTool();};
    cats.appendChild(d);
  }
  const list=$('toolList'); list.innerHTML='';
  for(const type in DEFS){
    const def=DEFS[type];
    if(def.cat!==curCat)continue;
    const d=document.createElement('div');
    d.className='tblock '+catCls(def.cat);
    d.innerHTML=`<span>⠿</span><span>${def.label}</span>`;
    d.addEventListener('pointerdown',e=>pointerDown(e,true,type));
    list.appendChild(d);
  }
}

/* ================= code generation ================= */
let lang='py';
function genCode(){
  const L=[];
  const timeScale=1;
  if(lang==='py'){
    L.push('# RoboGuru ব্লক-সিম — স্বয়ংক্রিত তৈরি কোড (Python)');
    L.push('robot = Robot()');
    L.push('');
    emitPy(L,program,0);
    L.push('');
    L.push('robot.stop()');
    L.push('print("মিশন শেষ, স্কোর:", robot.score)');
  }else{
    L.push('// RoboGuru ব্লক-সিম — FTC-স্টাইল Java');
    L.push('public class MyOpMode extends LinearOpMode {');
    L.push('  @Override');
    L.push('  public void runOpMode() {');
    L.push('    robot.init(hardwareMap);');
    L.push('    waitForStart();');
    emitJava(L,program,2);
    L.push('  }');
    L.push('}');
  }
  return L.join('\n');
}
function pfmt(v){return (Math.round(v*100)/100).toString();}
function emitPy(L,list,ind){
  const pad='  '.repeat(ind);
  for(const b of list){
    switch(b.type){
      case 'move': L.push(pad+`robot.drive(${pfmt(b.params.cm)}, speed=${pfmt(b.params.speed)})  # ${b.params.cm} cm সামনে`); break;
      case 'back': L.push(pad+`robot.drive(${pfmt(-b.params.cm)}, speed=${pfmt(b.params.speed)})  # পিছনে`); break;
      case 'turn': L.push(pad+`robot.turn(${pfmt(b.params.deg)})  # ${b.params.deg}°`); break;
      case 'setPower': L.push(pad+`robot.set_power(${pfmt(b.params.left/100)}, ${pfmt(b.params.right/100)})`); break;
      case 'stop': L.push(pad+'robot.stop()'); break;
      case 'gripClose': L.push(pad+'robot.gripper(close=True)'); break;
      case 'gripOpen': L.push(pad+'robot.gripper(close=False)'); break;
      case 'wait': L.push(pad+`robot.sleep(${pfmt(b.params.ms)})  # ms`); break;
      case 'telemetry': L.push(pad+`telemetry("${b.params.text}")`); break;
      case 'dist': L.push(pad+`telemetry("distance", robot.distance())`); break;
      case 'ifDist': L.push(pad+`if robot.distance() ${b.params.op} ${pfmt(b.params.cm)}:`); emitPy(L,b.children,ind+1); break;
      case 'ifLine': L.push(pad+'if robot.line_sensor():'); emitPy(L,b.children,ind+1); break;
      case 'repeat': L.push(pad+`for _ in range(${pfmt(b.params.n)}):`); emitPy(L,b.children,ind+1); break;
      case 'setVar': L.push(pad+`${b.params.name} = ${pfmt(b.params.value)}`); break;
      case 'changeVar': L.push(pad+`${b.params.name} += ${pfmt(b.params.value)}`); break;
      case 'printVar': L.push(pad+`telemetry("${b.params.name}", ${b.params.name})`); break;
      case 'arc': L.push(pad+`robot.arc(radius=${pfmt(b.params.radius)}, angle=${pfmt(b.params.deg)})  # বাঁক ধরে`); break;
      case 'beep': L.push(pad+'robot.beep()'); break;
      case 'flash': L.push(pad+'robot.flash()'); break;
      case 'comment': L.push(pad+`# ${b.params.text}`); break;
    }
  }
}
function emitJava(L,list,ind){
  const pad='  '.repeat(ind);
  for(const b of list){
    switch(b.type){
      case 'move': L.push(pad+`robot.drive(${pfmt(b.params.cm)}, ${pfmt(b.params.speed)});`); break;
      case 'back': L.push(pad+`robot.drive(${pfmt(-b.params.cm)}, ${pfmt(b.params.speed)});`); break;
      case 'turn': L.push(pad+`robot.turn(${pfmt(b.params.deg)});`); break;
      case 'setPower': L.push(pad+`robot.setPower(${pfmt(b.params.left/100)}, ${pfmt(b.params.right/100)});`); break;
      case 'stop': L.push(pad+'robot.stop();'); break;
      case 'gripClose': L.push(pad+'robot.gripper(true);'); break;
      case 'gripOpen': L.push(pad+'robot.gripper(false);'); break;
      case 'wait': L.push(pad+`sleep(${pfmt(b.params.ms)});`); break;
      case 'telemetry': L.push(pad+`telemetry.addData("msg", "${b.params.text}");`); break;
      case 'dist': L.push(pad+'telemetry.addData("dist", robot.distance());'); break;
      case 'ifDist': L.push(pad+`if (robot.distance() ${b.params.op} ${pfmt(b.params.cm)}) {`); emitJava(L,b.children,ind+1); L.push(pad+'}'); break;
      case 'ifLine': L.push(pad+'if (robot.lineSensor()) {'); emitJava(L,b.children,ind+1); L.push(pad+'}'); break;
      case 'repeat': L.push(pad+`for (int i = 0; i < ${pfmt(b.params.n)}; i++) {`); emitJava(L,b.children,ind+1); L.push(pad+'}'); break;
      case 'setVar': L.push(pad+`double ${b.params.name} = ${pfmt(b.params.value)};`); break;
      case 'changeVar': L.push(pad+`${b.params.name} += ${pfmt(b.params.value)};`); break;
      case 'printVar': L.push(pad+`telemetry.addData("${b.params.name}", ${b.params.name});`); break;
      case 'arc': L.push(pad+`robot.arc(${pfmt(b.params.radius)}, ${pfmt(b.params.deg)});`); break;
      case 'beep': L.push(pad+'robot.beep();'); break;
      case 'flash': L.push(pad+'robot.flash();'); break;
      case 'comment': L.push(pad+`// ${b.params.text}`); break;
    }
  }
}
function updateCode(){
  $('codePane').innerHTML=highlightCode(genCode(),lang);
}
/* lightweight syntax highlighting */
function escapeHTML(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function highlightCode(code,lang){
  let s=escapeHTML(code);
  const store=[];
  const hold=(html)=>{const t=String.fromCharCode(0xE100+store.length);store.push([t,html]);return t;};
  // comments & strings → placeholder
  const cmt=lang==='py'?/(#[^\n]*)|(\/\*[\s\S]*?\*\/)/:/(\/\/[^\n]*)|(\/\*[\s\S]*?\*\/)/;
  s=s.replace(cmt,m=>hold('<span class="tk-c">'+m+'</span>'));
  s=s.replace(/("([^"\n]*)"|'([^'\n]*)')/g,m=>hold('<span class="tk-s">'+m+'</span>'));
  // numbers & keywords on remaining code
  s=s.replace(/\b(\d+\.?\d*)\b/g,'<span class="tk-n">$1</span>');
  const kw=lang==='py'
    ?/\b(def|for|in|if|else|elif|return|import|from|class|print|range|while|not|and|or|True|False|None)\b/g
    :/\b(public|private|class|void|int|double|boolean|new|return|if|else|for|while|import|package|extends|implements|this|true|false|null)\b/g;
  s=s.replace(kw,'<span class="tk-k">$1</span>');
  s=s.replace(/\b([a-zA-Z_]\w*)\(/g,'<span class="tk-f">$1</span>(');
  // restore placeholders
  for(const [t,html] of store)s=s.split(t).join(html);
  return s;
}
$('langTabs').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b)return;
  $('langTabs').querySelectorAll('button').forEach(x=>x.classList.remove('on'));
  b.classList.add('on'); lang=b.dataset.lang; updateCode();
});
$('btnCopyCode').onclick=()=>{
  navigator.clipboard.writeText(genCode()).then(()=>toast('কোড কপি হয়েছে'));
};
$('btnDlCode').onclick=()=>{
  const blob=new Blob([genCode()],{type:'text/plain'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=lang==='py'?'program.py':'MyOpMode.java';
  a.click(); toast('ডাউনলোড হয়েছে');
};

/* ================= simulator ================= */
const simCanvas=$('simCanvas');
const simCtx=simCanvas.getContext('2d');
const cam={yaw:0.85,pitch:0.62,dist:120,target:[0,0,0],fov:42};

const world={
  walls:[
    {pos:[0,5,-110],size:[230,10,8]},{pos:[0,5,110],size:[230,10,8]},
    {pos:[-110,5,0],size:[8,10,230]},{pos:[110,5,0],size:[8,10,230]},
  ],
  obstacle:{pos:[20,9,25],size:[36,18,36],color:'#78716C'},
  cubes:[
    {pos:[45,6,-30],size:[12,12,12],color:'#D97706',held:false},
    {pos:[-40,6,40],size:[12,12,12],color:'#0284C7',held:false},
    {pos:[70,6,60],size:[12,12,12],color:'#E11D48',held:false},
  ],
  zones:[
    {pos:[-70,0.3,-70],r:22,color:'#16A34A'},
    {pos:[80,0.3,-60],r:20,color:'#0D9488'},
  ],
  lines:[ // dark strips on floor (L path)
    {pos:[-60,0.35,0],size:[6,0.7,180]},
    {pos:[30,0.35,90],size:[180,0.7,6]},
    {pos:[115-25,0.35,10],size:[6,0.7,160],hidden:true},
  ],
};
// simpler line path: L-shape strips
world.lines=[{pos:[-60,0.4,10],size:[7,0.8,180]},{pos:[25,0.4,95],size:[175,0.8,7]}];

const robot={
  x:-60,y:0,z:-80,th:0,  // forward = [sin th, cos th]; th=0 → +z
  vMax:110, grip:false, holding:null,
};

function resetWorld(){
  robot.x=-60;robot.z=-80;robot.th=0;
  robot.grip=false;robot.holding=null;
  world.cubes[0].pos=[45,6,-30];world.cubes[1].pos=[-40,6,40];world.cubes[2].pos=[70,6,60];
  world.cubes.forEach(c=>c.held=false);
  state.score=0;state.hits=0;state.time=0;
  telemetryLines=[];renderTel();
}

/* distance sensor: ray forward to walls/obstacle/cubes */
function frontDistance(){
  const dirx=Math.sin(robot.th), dirz=Math.cos(robot.th);
  let best=400;
  const targets=[...world.walls.map(w=>({pos:w.pos,size:w.size})),{pos:world.obstacle.pos,size:world.obstacle.size},...world.cubes.filter(c=>!c.held).map(c=>({pos:c.pos,size:c.size}))];
  for(const t of targets){
    const d=rayBox(robot.x,robot.z,dirx,dirz,t);
    if(d!==null&&d<best)best=d;
  }
  return Math.round(best);
}
function rayBox(x,z,dx,dz,t){
  const hw=t.size[0]/2+2, hd=t.size[2]/2+2;
  const minx=t.pos[0]-hw,maxx=t.pos[0]+hw,minz=t.pos[2]-hd,maxz=t.pos[2]+hd;
  let tmin=0,tmax=1e9;
  if(Math.abs(dx)>1e-6){
    let t1=(minx-x)/dx,t2=(maxx-x)/dx;
    if(t1>t2)[t1,t2]=[t2,t1];
    tmin=Math.max(tmin,t1);tmax=Math.min(tmax,t2);
  }else if(x<minx||x>maxx)return null;
  if(Math.abs(dz)>1e-6){
    let t1=(minz-z)/dz,t2=(maxz-z)/dz;
    if(t1>t2)[t1,t2]=[t2,t1];
    tmin=Math.max(tmin,t1);tmax=Math.min(tmax,t2);
  }else if(z<minz||z>maxz)return null;
  if(tmax<tmin)return null;
  return tmin>=0?tmin:(tmax>=0?0:null);
}
function lineDetected(){
  for(const l of world.lines){
    const hw=l.size[0]/2+3,hd=l.size[2]/2+3;
    if(Math.abs(robot.x-l.pos[0])<hw&&Math.abs(robot.z-l.pos[2])<hd)return true;
  }
  return false;
}

/* collisions & scoring */
const state={score:0,hits:0,time:0,running:false};
let flashUntil=0, activeMission='m1', hitSoundAt=0;
function checkCollisions(){
  const targets=[...world.walls.map(w=>({pos:w.pos,size:w.size})),{pos:world.obstacle.pos,size:world.obstacle.size}];
  for(const t of targets){
    const hw=t.size[0]/2+9,hd=t.size[2]/2+9;
    if(Math.abs(robot.x-t.pos[0])<hw&&Math.abs(robot.z-t.pos[2])<hd){
      // push out & penalty
      state.hits++;
      const dx=robot.x-t.pos[0],dz=robot.z-t.pos[2];
      const ex=Math.abs(dx)-hw,ez=Math.abs(dz)-hd;
      if(ex>ez)robot.x+=ex*Math.sign(dx)*1.1;
      else robot.z+=ez*Math.sign(dz)*1.1;
      if(performance.now()-hitSoundAt>500){hitSoundAt=performance.now();E.sfx.hit();}
      return true;
    }
  }
  return false;
}
function updateZones(){
  for(const c of world.cubes){
    if(c.held)continue;
    for(const z of world.zones){
      const d=Math.hypot(c.pos[0]-z.pos[0],c.pos[2]-z.pos[2]);
      if(d<z.r&&!c.scored){c.scored=true;state.score+=30;addTel('score','ঘন জোনে! +৩০');}
    }
  }
}

/* ================= scene render (engine) ================= */
function simScene(){
  const objs=[];
  // floor
  objs.push({mesh:E.mesh.box(220,1.6,220),pos:[0,-0.8,0],rot:[0,0,0],color:'#EFEDEA',noShadow:true});
  for(const l of world.lines)
    objs.push({mesh:E.mesh.box(l.size[0],l.size[1],l.size[2]),pos:l.pos,rot:[0,0,0],color:'#292524',noShadow:true});
  for(const w of world.walls)
    objs.push({mesh:E.mesh.box(w.size[0],w.size[1],w.size[2]),pos:w.pos,rot:[0,0,0],color:'#A8A29E'});
  objs.push({mesh:E.mesh.box(world.obstacle.size[0],world.obstacle.size[1],world.obstacle.size[2]),pos:world.obstacle.pos,rot:[0,0,0],color:world.obstacle.color});
  for(const z of world.zones)
    objs.push({mesh:E.mesh.cylinder(z.r,1,26),pos:z.pos,rot:[0,0,0],color:z.color,noShadow:true});
  for(const c of world.cubes)
    if(!c.held)objs.push({mesh:E.mesh.box(c.size[0],c.size[1],c.size[2]),pos:c.pos,rot:[0,0,0],color:c.color});
  // robot
  const th=robot.th;
  const fwd=[Math.sin(th),0,Math.cos(th)], right=[Math.cos(th),0,-Math.sin(th)];
  const P=(fx,ry,sx)=>[robot.x+fwd[0]*fx+right[0]*sx, ry, robot.z+fwd[2]*fx+right[2]*sx];
  objs.push({mesh:E.mesh.box(16,6,24),pos:P(0,7,0),rot:[0,th,0],color:'#292524'});
  objs.push({mesh:E.mesh.box(16,10,1),pos:P(4,14,0),rot:[0,th,0],color:'#0D9488'}); // mast
  objs.push({mesh:E.mesh.box(3,3,3),pos:P(10,13,0),rot:[0,th,0],color:'#D97706'}); // eye
  // wheels
  objs.push({mesh:E.mesh.cylinder(4,3,16),pos:P(-2,4,-10),rot:[0,th,Math.PI/2],color:'#44403C'});
  objs.push({mesh:E.mesh.cylinder(4,3,16),pos:P(-2,4,10),rot:[0,th,Math.PI/2],color:'#44403C'});
  objs.push({mesh:E.mesh.sphere(2.2,10,8),pos:P(9,2.2,0),rot:[0,0,0],color:'#57534E'});
  // gripper fingers
  const g=robot.grip?0.42:1.0;
  objs.push({mesh:E.mesh.box(1.6,5,1.6),pos:P(13,8,g*4.5),rot:[0,th,0],color:'#0F766E'});
  objs.push({mesh:E.mesh.box(1.6,5,1.6),pos:P(13,8,-g*4.5),rot:[0,th,0],color:'#0F766E'});
  objs.push({mesh:E.mesh.box(4,1.6,2),pos:P(13,11,0),rot:[0,th,0],color:'#0F766E'});
  // antenna + LED (flash)
  const flashing=performance.now()<flashUntil;
  objs.push({mesh:E.mesh.cylinder(0.4,6,8),pos:P(-8,14,-6),rot:[0,0,0],color:'#57534E'});
  objs.push({mesh:E.mesh.sphere(flashing?1.6:0.9,8,6),pos:P(-8,17,-6),rot:[0,0,0],color:flashing?'#FDE047':'#E11D48',noShadow:true});
  // held cube
  if(robot.holding){
    const c=robot.holding;
    objs.push({mesh:E.mesh.box(c.size[0],c.size[1],c.size[2]),pos:P(13,8,0),rot:[0,th,0],color:c.color});
  }
  return objs;
}
function renderSim(){
  const W=simCanvas.clientWidth,H=simCanvas.clientHeight;
  E.render(simCtx,W,H,cam,{objects:simScene(),grid:true,gridSize:120,gridCell:10,bg:'#F5F5F4'});
}

/* orbit on sim canvas */
E.bindOrbit(simCanvas,cam,{onChange:renderSim});

new ResizeObserver(renderSim).observe(simCanvas.parentElement);
E.loop(()=>renderSim());

/* ================= telemetry ================= */
let telemetryLines=[];
function addTel(k,v){telemetryLines.push(k+': '+v);if(telemetryLines.length>60)telemetryLines.shift();renderTel();}
function renderTel(){
  const html='<div class="t-h">— Telemetry —</div>'+telemetryLines.slice(-30).map(l=>'<div>'+l+'</div>').join('');
  $('telShort').innerHTML=html;
  $('telFull').innerHTML=html;
}
function updateHud(){
  $('rX').textContent=Math.round(robot.x);
  $('rY').textContent=Math.round(robot.z);
  $('rTh').textContent=Math.round((robot.th*180/Math.PI%360+360)%360)+'°';
  $('rDist').textContent=frontDistance();
  $('rLine').textContent=lineDetected()?'লাইন ✓':'—';
  $('rGrip').textContent=robot.grip?'বন্ধ':'খোলা';
  $('mScore').textContent=state.score;
  $('mHit').textContent=state.hits;
  $('mTime').textContent=state.time.toFixed(1);
  // mission checklist
  const checks={
    m1: world.cubes.filter(c=>c.scored).length>=2,
    m2: robot.z>92&&Math.abs(robot.x+60)<22,
    m3: robot.x>55&&state.hits===0
  };
  document.querySelectorAll('.mission[data-m]').forEach(m=>{
    const done=checks[m.dataset.m];
    const chip=m.querySelector('.chip');
    if(chip)chip.textContent=done?'✓ সম্পন্ন':({'m1':'৩০ পয়েন্ট','m2':'২৫ পয়েন্ট','m3':'২০ পয়েন্ট'})[m.dataset.m];
  });
}

/* ================= interpreter ================= */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let running=false, paused=false, abort=false, speed=1;

function setRunUI(s){
  $('runStatus').textContent=s;
  $('runDot').className='dot'+(running?' run':'');
}
async function animDrive(dist,spd){
  // duration from speed: v = vMax * spd (cm/s) → scale to realtime: use 60cm per sec at 1x * speed
  const v=60*spd*speed;
  const dur=Math.abs(dist)/v*1000;
  const steps=Math.max(4,Math.round(dur/40));
  for(let i=0;i<steps;i++){
    if(abort)return;
    while(paused)await wait(60);
    const d=dist/steps;
    robot.x+=Math.sin(robot.th)*d;
    robot.z+=Math.cos(robot.th)*d;
    if(checkCollisions())state.score=Math.max(0,state.score-2);
    updateHeld();
    state.time+=40/1000;
    renderSim();updateHud();
    await wait(40);
  }
}
async function animTurn(deg){
  const dur=Math.abs(deg)/120*1000/speed; // 120°/s
  const steps=Math.max(3,Math.round(dur/40));
  for(let i=0;i<steps;i++){
    if(abort)return;
    while(paused)await wait(60);
    robot.th+=deg/steps*Math.PI/180;
    state.time+=40/1000;
    renderSim();updateHud();
    await wait(40);
  }
}
function updateHeld(){
  if(robot.holding){
    const fwd=[Math.sin(robot.th),0,Math.cos(robot.th)];
    robot.holding.pos=[robot.x+fwd[0]*13,8,robot.z+fwd[2]*13];
  }
}
async function gripAction(close){
  robot.grip=close;
  if(close){
    // pick nearest cube within reach
    for(const c of world.cubes){
      if(c.held)continue;
      const d=Math.hypot(c.pos[0]-robot.x,c.pos[2]-robot.z);
      if(d<26){c.held=true;robot.holding=c;addTel('grip','ঘন ধরা হলো');E.sfx.grip();break;}
    }
  }else if(robot.holding){
    robot.holding.held=false;
    robot.holding.scored=false;
    const fwd=[Math.sin(robot.th),0,Math.cos(robot.th)];
    robot.holding.pos=[robot.x+fwd[0]*22,6,robot.z+fwd[2]*22];
    robot.holding=null;
    addTel('grip','ঘন ছাড়া হলো');
    E.sfx.drop();
    updateZones();
  }
  renderSim();updateHud();
  await wait(220/speed);
}

async function execBlock(b,depth){
  if(abort)return;
  while(paused)await wait(60);
  const p=b.params;
  switch(b.type){
    case 'move': await animDrive(p.cm,p.speed); addTel('drive',p.cm+' cm'); break;
    case 'back': await animDrive(-p.cm,p.speed); break;
    case 'turn': await animTurn(p.deg); addTel('turn',p.deg+'°'); break;
    case 'setPower':
      // approximate: brief drive with given powers
      await animDrive((p.left+p.right)/2*0.4,Math.abs((p.left+p.right)/200)+0.2);
      break;
    case 'stop': await wait(120); break;
    case 'gripClose': await gripAction(true); break;
    case 'gripOpen': await gripAction(false); break;
    case 'wait': await wait(p.ms/speed); break;
    case 'telemetry': addTel('msg',p.text); break;
    case 'dist': addTel('dist',frontDistance()+' cm'); break;
    case 'ifDist': {
      const d=frontDistance();
      const ok=p.op==='<'?d<p.cm:p.op==='>'?d>p.cm:p.op==='<='?d<=p.cm:d>=p.cm;
      addTel('if dist '+p.op+p.cm,d+' → '+(ok?'true':'false'));
      if(ok)await execList(b.children,depth+1);
      break;
    }
    case 'ifLine':
      addTel('if line',lineDetected()?'true':'false');
      if(lineDetected())await execList(b.children,depth+1);
      break;
    case 'repeat':
      for(let i=0;i<p.n;i++){
        if(abort)return;
        addTel('loop',(i+1)+'/'+p.n);
        await execList(b.children,depth+1);
      }
      break;
    case 'setVar': vars[p.name]=p.value; addTel(p.name,'= '+p.value); break;
    case 'changeVar': vars[p.name]=(vars[p.name]||0)+p.value; addTel(p.name,'= '+vars[p.name]); break;
    case 'printVar': addTel(p.name,String(vars[p.name]||0)); break;
    case 'arc': {
      // arc motion: radius, total angle
      const total=p.deg*Math.PI/180;
      const steps=Math.max(6,Math.round(Math.abs(total)*18));
      const dist=p.radius*Math.abs(total);
      for(let i=0;i<steps;i++){
        if(abort)return;
        while(paused)await wait(60);
        const dth=total/steps, dd=dist/steps*Math.sign(total||1);
        robot.th+=dth;
        robot.x+=Math.sin(robot.th)*dd;
        robot.z+=Math.cos(robot.th)*dd;
        checkCollisions();updateHeld();
        state.time+=40/1000;
        renderSim();updateHud();
        await wait(40/Math.max(1,speed));
      }
      addTel('arc',p.radius+'cm '+p.deg+'°');
      break;
    }
    case 'beep': E.sfx.tick(); addTel('beep','♪'); break;
    case 'flash': flashUntil=performance.now()+700; E.sfx.add(); renderSim(); break;
    case 'comment': addTel('note',p.text); break;
  }
  updateZones();
  updateHud();
}
const vars={};
async function execList(list,depth){
  for(const b of list){
    if(abort)return;
    await execBlock(b,depth||0);
  }
}

async function runAll(){
  if(running)return;
  running=true;abort=false;paused=false;
  setRunUI('চলছে…');
  vars.score=0;
  E.sfx.run();
  await execList(program,0);
  running=false;
  if(!abort){setRunUI('সম্পন্ন ✓');toast('প্রোগ্রাম শেষ — স্কোর '+state.score);E.sfx.done();}
  else setRunUI('থামানো');
}
function stopAll(){
  abort=true;paused=false;running=false;
  setRunUI('থামানো');
}
$('btnRun').onclick=()=>{if(!running)runAll();else{paused=false;setRunUI('চলছে…');}};
$('btnPause').onclick=()=>{if(running){paused=!paused;setRunUI(paused?'বিরতি':'চলছে…');}};
$('btnStop').onclick=stopAll;
$('btnStep').onclick=async()=>{
  if(running)return;
  abort=false;paused=false;running=true;setRunUI('এক ধাপ');
  // execute next top-level block not yet done this session
  stepIdx=Math.min(stepIdx+1,program.length);
  if(stepIdx>0)await execBlock(program[stepIdx-1],0);
  running=false;setRunUI('ধাপ '+stepIdx);
};
let stepIdx=0;
$('rightTabs').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b)return;
  $('rightTabs').querySelectorAll('button').forEach(x=>x.classList.remove('on'));
  b.classList.add('on');
  const t=b.dataset.tab;
  for(const id of ['sim','code','tel','mission'])$('tab'+id.charAt(0).toUpperCase()+id.slice(1)).style.display=id===t?'':'none';
  $('tabSim').style.display=t==='sim'?'flex':'none';
  $('tabCode').style.display=t==='code'?'flex':'none';
  if(t==='sim')setTimeout(renderSim,30);
});
document.querySelector('.tabs[data-speed], .runbar .tabs')&&null;
document.querySelectorAll('.runbar .tabs button').forEach(b=>{
  b.onclick=()=>{
    document.querySelectorAll('.runbar .tabs button').forEach(x=>x.classList.remove('on'));
    b.classList.add('on'); speed=parseFloat(b.dataset.speed);
  };
});

/* missions */
document.querySelectorAll('.mission[data-m]').forEach(m=>{
  m.onclick=()=>{
    document.querySelectorAll('.mission[data-m]').forEach(x=>x.classList.remove('on'));
    m.classList.add('on');
    activeMission=m.dataset.m;
    resetWorld();
    E.sfx.click();
    const id=m.dataset.m;
    if(id==='m2'){
      robot.x=-60;robot.z=-80;robot.th=0; // লাইন বরাবর (+z)
    }else if(id==='m3'){
      robot.x=-70;robot.z=20;robot.th=Math.PI/2; // বাধার দিকে (+x)
    }
    renderSim();updateHud();
    toast('মিশন রিসেট হয়েছে');
  };
});

/* top actions */
$('btnNew').onclick=()=>{
  if(!confirm('নতুন খালি প্রোগ্রাম?'))return;
  program=[];renderWS();updateCode();stopAll();stepIdx=0;resetWorld();renderSim();updateHud();
};
$('btnSave').onclick=()=>{
  store.set('blocksim_program',JSON.stringify(program));
  toast('প্রোগ্রাম সেভ হয়েছে');
};
$('btnLoad').onclick=()=>{
  const s=store.get('blocksim_program');
  if(!s){toast('সেভ করা প্রোগ্রাম নেই','err');return;}
  try{
    const data=JSON.parse(s);
    const fix=(list)=>list.forEach(b=>{b.id='b'+(idc++);b.children=b.children||[];fix(b.children);});
    program=data;fix(program);
    renderWS();updateCode();toast('লোড হয়েছে');
  }catch(e){toast('লোড ব্যর্থ','err');}
};
$('btnClearProg').onclick=()=>{
  if(!program.length||confirm('সব ব্লক মুছে দেব?')){
    program=[];renderWS();updateCode();
  }
};
$('btnDupBlock').onclick=()=>{
  if(!program.length)return;
  const copy=JSON.parse(JSON.stringify(program[program.length-1]));
  const reid=(b)=>{b.id='b'+(idc++);b.children=b.children||[];b.children.forEach(reid);};
  reid(copy);
  program.push(copy);renderWS();updateCode();toast('শেষ ব্লক কপি হয়েছে');
};
$('btnHelp').onclick=()=>$('helpModal').classList.add('show');
$('btnHelpClose').onclick=()=>$('helpModal').classList.remove('show');

/* toolbox drag start */
window.addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT')return;
  if(e.key===' '){e.preventDefault();running?$('btnPause').click():$('btnRun').click();}
});

/* ================= init ================= */
renderTool();
renderWS();
updateCode();
renderSim();
updateHud();
resetWorld();
updateHud();
if(!store.get('blocksim_tour')){
  $('helpModal').classList.add('show');
  store.set('blocksim_tour','1');
}
})();
