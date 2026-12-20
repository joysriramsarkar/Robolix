/* RoboGuru Labs — mini 3D engine v2 (canvas 2D, painter's algorithm, gradient shading) */
(function(global){
"use strict";

/* ---------- vectors & matrices (column-major mat4) ---------- */
const V = {
  add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],
  sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
  dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  len:a=>Math.hypot(a[0],a[1],a[2]),
  norm(a){const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},
  lerp:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
};

const M = {
  ident:()=>[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1],
  mul(a,b){
    const o=new Array(16);
    for(let c=0;c<4;c++)for(let r=0;r<4;r++){
      let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];
      o[c*4+r]=s;
    }
    return o;
  },
  translate:(x,y,z)=>[1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1],
  scale:(x,y,z)=>[x,0,0,0, 0,y,0,0, 0,0,z,0, 0,0,0,1],
  rotX(t){const c=Math.cos(t),s=Math.sin(t);return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1];},
  rotY(t){const c=Math.cos(t),s=Math.sin(t);return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1];},
  rotZ(t){const c=Math.cos(t),s=Math.sin(t);return [c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1];},
  perspective(fov,aspect,near,far){
    const f=1/Math.tan(fov/2), nf=1/(near-far);
    return [f/aspect,0,0,0, 0,f,0,0, 0,0,(far+near)*nf,-1, 0,0,2*far*near*nf,0];
  },
  lookAt(eye,target,up){
    const z=V.norm(V.sub(eye,target));
    const x=V.norm(V.cross(up,z));
    const y=V.cross(z,x);
    return [x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0,
            -V.dot(x,eye),-V.dot(y,eye),-V.dot(z,eye),1];
  },
  apply(m,p){
    const x=p[0],y=p[1],z=p[2];
    return [m[0]*x+m[4]*y+m[8]*z+m[12], m[1]*x+m[5]*y+m[9]*z+m[13], m[2]*x+m[6]*y+m[10]*z+m[14]];
  },
  applyDir(m,p){
    const x=p[0],y=p[1],z=p[2];
    return [m[0]*x+m[4]*y+m[8]*z, m[1]*x+m[5]*y+m[9]*z, m[2]*x+m[6]*y+m[10]*z];
  },
  trs(pos,rot,scale){
    const s=scale||[1,1,1], r=rot||[0,0,0];
    let m=M.translate(pos[0],pos[1],pos[2]);
    m=M.mul(m,M.rotY(r[1]||0));
    m=M.mul(m,M.rotX(r[0]||0));
    m=M.mul(m,M.rotZ(r[2]||0));
    m=M.mul(m,M.scale(s[0],s[1],s[2]));
    return m;
  }
};

/* ---------- color helpers ---------- */
function hexRgb(hex){
  hex=String(hex).replace('#','');
  if(hex.length===3)hex=hex.split('').map(c=>c+c).join('');
  const n=parseInt(hex,16);
  return [(n>>16)&255,(n>>8)&255,n&255];
}
function rgbHex(r,g,b){
  return '#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
}
function shade(hex,f,warm){
  const [r,g,b]=hexRgb(hex);
  let R=r,G=g,B=b;
  if(f<=1){R=r*f;G=g*f;B=b*f;}
  else{const t=f-1;R=r+(255-r)*t;G=g+(255-g)*t;B=b+(255-b)*t;}
  // warm/cool tint: warm>0 → earth bounce, warm<0 → sky cool
  if(warm>0){R+=14*warm;G+=7*warm;B-=6*warm;}
  else if(warm<0){R+=2*warm;G+=6*warm;B+=16*warm;}
  return rgbHex(R,G,B);
}

/* ---------- mesh builders ---------- */
function Mesh(verts,faces,closed){return {verts,faces,closed:closed!==false};}

function box(w,h,d){
  const x=w/2,y=h/2,z=d/2;
  const verts=[[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]];
  const faces=[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]];
  return Mesh(verts,faces);
}
function cylinder(r,h,seg,rt){
  seg=seg||18; const y=h/2, rTop=(rt===undefined)?r:rt;
  const verts=[],faces=[];
  for(let i=0;i<seg;i++){
    const a=i/seg*Math.PI*2;
    verts.push([Math.cos(a)*r,-y,Math.sin(a)*r]);
    verts.push([Math.cos(a)*rTop,y,Math.sin(a)*rTop]);
  }
  for(let i=0;i<seg;i++){
    const j=(i+1)%seg;
    faces.push([i*2,j*2,j*2+1,i*2+1]);
  }
  // single n-gon caps (no triangle fans)
  const top=[],bot=[];
  for(let i=0;i<seg;i++){
    top.push(i*2+1);
    bot.push((seg-1-i)*2);
  }
  faces.push(top);
  faces.push(bot);
  return Mesh(verts,faces);
}
function cone(r,h,seg){return cylinder(r,h,seg,0.001);}
function sphere(r,segU,segV){
  segU=segU||14; segV=segV||10;
  const verts=[],faces=[];
  for(let v=0;v<=segV;v++){
    const phi=v/segV*Math.PI;
    for(let u=0;u<segU;u++){
      const th=u/segU*Math.PI*2;
      verts.push([Math.sin(phi)*Math.cos(th)*r, Math.cos(phi)*r, Math.sin(phi)*Math.sin(th)*r]);
    }
  }
  for(let v=0;v<segV;v++)for(let u=0;u<segU;u++){
    const u2=(u+1)%segU;
    faces.push([v*segU+u, v*segU+u2, (v+1)*segU+u2, (v+1)*segU+u]);
  }
  return Mesh(verts,faces);
}
function torus(R,r,segU,segV){
  segU=segU||18; segV=segV||10;
  const verts=[],faces=[];
  for(let i=0;i<segU;i++){
    const u=i/segU*Math.PI*2;
    for(let j=0;j<segV;j++){
      const v=j/segV*Math.PI*2;
      const cx=R+Math.cos(v)*r;
      verts.push([Math.cos(u)*cx, Math.sin(v)*r, Math.sin(u)*cx]);
    }
  }
  for(let i=0;i<segU;i++)for(let j=0;j<segV;j++){
    const i2=(i+1)%segU, j2=(j+1)%segV;
    faces.push([i*segV+j, i2*segV+j, i2*segV+j2, i*segV+j2]);
  }
  return Mesh(verts,faces);
}
/* merge composite parts: list of {mesh, pos?, rot?} → single mesh */
function merge(parts){
  const verts=[],faces=[];
  for(const p of parts){
    const m=M.trs(p.pos||[0,0,0],p.rot||[0,0,0],[1,1,1]);
    const off=verts.length;
    for(const v of p.mesh.verts)verts.push(M.apply(m,v));
    for(const f of p.mesh.faces)faces.push(f.map(i=>i+off));
  }
  return Mesh(verts,faces,false);
}

/* ---------- camera ---------- */
function camPos(cam){
  const t=cam.target, d=cam.dist, yp=cam.yaw, pp=cam.pitch;
  return [
    t[0]+d*Math.cos(pp)*Math.sin(yp),
    t[1]+d*Math.sin(pp),
    t[2]+d*Math.cos(pp)*Math.cos(yp)
  ];
}
function camAxes(cam){
  const eye=camPos(cam);
  const fwd=V.norm(V.sub(cam.target,eye));
  const right=V.norm(V.cross(fwd,[0,1,0]));
  const up=V.cross(right,fwd);
  return {eye,fwd,right,up};
}
function screenRay(cam,x,y,W,H){
  const {eye,fwd,right,up}=camAxes(cam);
  const t=Math.tan((cam.fov||42)*Math.PI/360);
  const nx=(2*x/W-1)*t*(W/H), ny=(1-2*y/H)*t;
  return {eye,dir:V.norm(V.add(V.add(V.mul(right,nx),V.mul(up,ny)),fwd))};
}
function rayPlaneY(cam,x,y,W,H,planeY){
  const {eye,dir}=screenRay(cam,x,y,W,H);
  if(Math.abs(dir[1])<1e-5)return null;
  const t=(planeY-eye[1])/dir[1];
  if(t<0)return null;
  return V.add(eye,V.mul(dir,t));
}

/* ---------- renderer ---------- */
const LIGHT=V.norm([-0.45,-1,-0.38]);

function worldFaces(obj,model){
  const mesh=obj.mesh, out=[];
  const verts=mesh.verts.map(p=>M.apply(model,p));
  for(const f of mesh.faces){
    const w=f.map(i=>verts[i]);
    const n=V.norm(V.cross(V.sub(w[1],w[0]),V.sub(w[2],w[0])));
    let cx=0,cy=0,cz=0;
    for(const p of w){cx+=p[0];cy+=p[1];cz+=p[2];}
    const k=w.length;
    out.push({w,n,centroid:[cx/k,cy/k,cz/k]});
  }
  return out;
}

function render(ctx,W,H,cam,scene){
  if(W<4||H<4)return {vp:null,projPt:()=>null,eye:[0,0,0]};
  const dpr=window.devicePixelRatio||1;
  if(ctx.canvas.width!==Math.round(W*dpr)||ctx.canvas.height!==Math.round(H*dpr)){
    ctx.canvas.width=Math.round(W*dpr); ctx.canvas.height=Math.round(H*dpr);
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);

  /* sky-ground gradient background */
  {
    const g=ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,scene.bgTop||'#FFFFFF');
    g.addColorStop(0.55,scene.bg||'#FAFAF9');
    g.addColorStop(1,scene.bgBottom||'#F2F1EE');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    // vignette
    const v=ctx.createRadialGradient(W*0.5,H*0.42,Math.min(W,H)*0.28,W*0.5,H*0.5,Math.max(W,H)*0.78);
    v.addColorStop(0,'rgba(255,255,255,0)');
    v.addColorStop(1,'rgba(28,25,23,0.05)');
    ctx.fillStyle=v; ctx.fillRect(0,0,W,H);
  }

  const eye=camPos(cam);
  const view=M.lookAt(eye,cam.target,[0,1,0]);
  const proj=M.perspective((cam.fov||42)*Math.PI/180,W/H,0.12,400);
  const vp=M.mul(proj,view);

  function projPt(p){
    const c=[vp[0]*p[0]+vp[4]*p[1]+vp[8]*p[2]+vp[12],
             vp[1]*p[0]+vp[5]*p[1]+vp[9]*p[2]+vp[13],
             vp[2]*p[0]+vp[6]*p[1]+vp[10]*p[2]+vp[14],
             vp[3]*p[0]+vp[7]*p[1]+vp[11]*p[2]+vp[15]];
    if(c[3]<=0.05)return null;
    return [(c[0]/c[3]*0.5+0.5)*W, (0.5-c[1]/c[3]*0.5)*H, c[3]];
  }

  /* grid with distance fade */
  if(scene.grid!==false){
    const gs=scene.gridSize||12, gc=scene.gridCell||1;
    for(let i=-gs;i<=gs;i+=gc){
      const major=Math.abs(i%5)<1e-6;
      const a=projPt([i,0,-gs]),b=projPt([i,0,gs]);
      const c=projPt([-gs,0,i]),d=projPt([gs,0,i]);
      // fade lines far from center
      const fade=k=>Math.max(0.25,1-Math.abs(k)/gs*0.55);
      if(a&&b){
        const gr=ctx.createLinearGradient(a[0],a[1],b[0],b[1]);
        const col=major?'182,179,175':'214,211,209';
        gr.addColorStop(0,`rgba(${col},${0.28*fade(i)})`);
        gr.addColorStop(0.5,`rgba(${col},${major?0.85:0.6})`);
        gr.addColorStop(1,`rgba(${col},${0.28*fade(i)})`);
        ctx.strokeStyle=gr; ctx.lineWidth=major?1.15:0.85;
        ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
      }
      if(c&&d){
        const gr=ctx.createLinearGradient(c[0],c[1],d[0],d[1]);
        const col=major?'182,179,175':'214,211,209';
        gr.addColorStop(0,`rgba(${col},${0.28*fade(i)})`);
        gr.addColorStop(0.5,`rgba(${col},${major?0.85:0.6})`);
        gr.addColorStop(1,`rgba(${col},${0.28*fade(i)})`);
        ctx.strokeStyle=gr; ctx.lineWidth=major?1.15:0.85;
        ctx.beginPath();ctx.moveTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.stroke();
      }
    }
  }

  /* soft ground shadows (blurred convex hull) */
  if(scene.shadows!==false){
    ctx.save();
    for(const obj of scene.objects){
      if(obj.visible===false||obj.noShadow)continue;
      const model=obj.mat||M.trs(obj.pos,obj.rot,obj.scale);
      const pts=[];
      for(const p of obj.mesh.verts){
        const w=M.apply(model,p);
        const yy=obj.shadowY||0;
        const t=(w[1]-yy)/(-LIGHT[1]);
        const s=[w[0]-LIGHT[0]*t, yy, w[2]-LIGHT[2]*t];
        const q=projPt(s);
        if(q)pts.push([q[0],q[1]]);
      }
      if(pts.length<3)continue;
      const hull=convexHull(pts);
      if(hull.length<3)continue;
      // soft shadow: blurred fill
      ctx.shadowColor='rgba(28,25,23,0.16)';
      ctx.shadowBlur=Math.max(9,Math.min(22,cam.dist*0.16));
      ctx.shadowOffsetX=2; ctx.shadowOffsetY=5;
      ctx.fillStyle='rgba(28,25,23,0.055)';
      ctx.beginPath();
      ctx.moveTo(hull[0][0],hull[0][1]);
      for(let i=1;i<hull.length;i++)ctx.lineTo(hull[i][0],hull[i][1]);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  /* faces — gradient shading */
  const drawList=[];
  for(const obj of scene.objects){
    if(obj.visible===false)continue;
    const model=obj.mat||M.trs(obj.pos,obj.rot,obj.scale);
    const faces=worldFaces(obj,model);
    for(const fc of faces){
      const pts=[];
      let ok=true, depth=0;
      for(const p of fc.w){
        const q=projPt(p);
        if(!q){ok=false;break;}
        pts.push(q); depth+=q[2];
      }
      if(!ok)continue;
      depth/=pts.length;
      if(obj.mesh.closed!==false){
        let area=0;
        for(let i=0;i<pts.length;i++){
          const a=pts[i],b=pts[(i+1)%pts.length];
          area+=a[0]*b[1]-b[0]*a[1];
        }
        if(area>=0)continue;
      }
      const wn=V.norm(M.applyDir(model,fc.n));
      const lambert=Math.abs(V.dot(wn,LIGHT));
      const bounce=Math.max(0,-wn[1]);   // faces looking down get ground bounce
      const sky=Math.max(0,wn[1]);       // faces looking up get sky cool
      drawList.push({
        pts,depth,
        base:obj.color||'#94A3B8',
        light:lambert, warm:bounce*0.55-sky*0.5,
        sel:obj.selected, glassy:obj.glassy
      });
    }
  }
  drawList.sort((a,b)=>b.depth-a.depth);
  for(const f of drawList){
    let minX=1e9,minY=1e9,maxX=-1e9,maxY=-1e9;
    for(const p of f.pts){
      if(p[0]<minX)minX=p[0]; if(p[0]>maxX)maxX=p[0];
      if(p[1]<minY)minY=p[1]; if(p[1]>maxY)maxY=p[1];
    }
    const hi=0.98+f.light*0.38;   // lit side multiplier
    const lo=0.74+f.light*0.32;   // shadow side multiplier (dark parts keep their form)
    const g=ctx.createLinearGradient(minX,minY,maxX,maxY);
    g.addColorStop(0,shade(f.base,Math.min(1.42,hi),f.warm));
    g.addColorStop(1,shade(f.base,Math.max(0.55,lo),f.warm));
    ctx.beginPath();
    ctx.moveTo(f.pts[0][0],f.pts[0][1]);
    for(let i=1;i<f.pts.length;i++)ctx.lineTo(f.pts[i][0],f.pts[i][1]);
    ctx.closePath();
    ctx.fillStyle=g;
    ctx.fill();
    if(f.glassy){
      ctx.fillStyle='rgba(255,255,255,0.10)';ctx.fill();
    }
    ctx.strokeStyle=f.sel?'rgba(13,148,136,0.55)':'rgba(28,25,23,0.055)';
    ctx.lineWidth=f.sel?1.25:0.55;
    ctx.stroke();
    // specular kiss on strongly lit faces
    if(f.light>0.82){
      ctx.fillStyle='rgba(255,255,255,0.12)';
      ctx.fill();
    }
  }

  /* axes gizmo */
  if(scene.axes){
    const o=projPt([0,0.02,0]), x=projPt([1.4,0.02,0]), y=projPt([0,1.4,0]), z=projPt([0,0.02,1.4]);
    if(o&&x&&y&&z){
      const seg=(p,c,label)=>{
        ctx.strokeStyle=c;ctx.lineWidth=2.4;
        ctx.beginPath();ctx.moveTo(o[0],o[1]);ctx.lineTo(p[0],p[1]);ctx.stroke();
        ctx.fillStyle=c;ctx.font='700 10px sans-serif';
        ctx.fillText(label,p[0]+5,p[1]-5);
      };
      seg(x,'#EF4444','X'); seg(y,'#16A34A','Y'); seg(z,'#2563EB','Z');
    }
  }
  return {vp,projPt,eye};
}

function convexHull(pts){
  const p=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const lower=[],upper=[];
  for(const pt of p){
    while(lower.length>=2&&cross(lower[lower.length-2],lower[lower.length-1],pt)<=0)lower.pop();
    lower.push(pt);
  }
  for(let i=p.length-1;i>=0;i--){
    const pt=p[i];
    while(upper.length>=2&&cross(upper[upper.length-2],upper[upper.length-1],pt)<=0)upper.pop();
    upper.push(pt);
  }
  return lower.slice(0,-1).concat(upper.slice(0,-1));
}

/* ---------- picking ---------- */
function pick(scene,cam,x,y,W,H,projPt){
  let best=null;
  for(const obj of scene.objects){
    if(obj.visible===false||obj.pickable===false)continue;
    const model=obj.mat||M.trs(obj.pos,obj.rot,obj.scale);
    let minX=1e9,minY=1e9,maxX=-1e9,maxY=-1e9,depth=0,cnt=0;
    for(const p of obj.mesh.verts){
      const q=projPt(M.apply(model,p));
      if(!q)continue;
      if(q[0]<minX)minX=q[0]; if(q[0]>maxX)maxX=q[0];
      if(q[1]<minY)minY=q[1]; if(q[1]>maxY)maxY=q[1];
      depth+=q[2];cnt++;
    }
    if(!cnt)continue;
    depth/=cnt;
    if(x>=minX-4&&x<=maxX+4&&y>=minY-4&&y<=maxY+4){
      if(!best||depth<best.depth)best={obj,depth};
    }
  }
  return best?best.obj:null;
}

/* ---------- orbit binding ---------- */
function bindOrbit(canvas,cam,opts){
  opts=opts||{};
  let mode=null, lx=0, ly=0, moved=0;
  let pinch=null;

  canvas.addEventListener('contextmenu',e=>e.preventDefault());

  canvas.addEventListener('pointerdown',e=>{
    try{canvas.setPointerCapture(e.pointerId);}catch(_){}
    lx=e.clientX; ly=e.clientY; moved=0;
    const r=canvas.getBoundingClientRect();
    const x=e.clientX-r.left, y=e.clientY-r.top;
    if(e.button===2||e.button===1){mode='pan';return;}
    let obj=null;
    if(opts.onPick)obj=opts.onPick(x,y);
    if(obj&&opts.onDragStart){
      const handled=opts.onDragStart(obj,x,y,e);
      if(handled){mode='drag';return;}
    }
    if(obj){mode='maybeOrbit';opts.onSelect&&opts.onSelect(obj);}
    else{mode='orbit';opts.onSelect&&opts.onSelect(null);}
  });
  canvas.addEventListener('pointermove',e=>{
    const r=canvas.getBoundingClientRect();
    const x=e.clientX-r.left, y=e.clientY-r.top;
    if(!mode){
      if(opts.onHover)opts.onHover(x,y);
      return;
    }
    const dx=e.clientX-lx, dy=e.clientY-ly;
    lx=e.clientX; ly=e.clientY;
    moved+=Math.abs(dx)+Math.abs(dy);
    if(mode==='orbit'||mode==='maybeOrbit'){
      if(mode==='maybeOrbit'&&moved<4)return;
      mode='orbit';
      cam.yaw-=dx*0.0072;
      cam.pitch=Math.max(-0.06,Math.min(1.45,cam.pitch+dy*0.0062));
    }else if(mode==='pan'){
      const {right,up}=camAxes(cam);
      const k=cam.dist*0.0016;
      cam.target=V.add(cam.target,V.add(V.mul(right,-dx*k),V.mul(up,dy*k)));
    }else if(mode==='drag'&&opts.onDragMove){
      opts.onDragMove(x,y,e);
    }
    opts.onChange&&opts.onChange();
  });
  const up=e=>{
    if(mode==='drag'&&opts.onDragEnd)opts.onDragEnd();
    if(mode==='maybeOrbit'&&moved<4&&opts.onTap)opts.onTap(lx,ly);
    mode=null;
  };
  canvas.addEventListener('pointerup',up);
  canvas.addEventListener('pointercancel',up);

  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    if(mode)return; // never zoom while dragging/orbiting — kills accidental trackpad zoom
    const r=canvas.getBoundingClientRect();
    const x=e.clientX-r.left, y=e.clientY-r.top;
    const {eye,fwd}=camAxes(cam);
    const oldDist=cam.dist;
    const newDist=Math.max(opts.minDist||18,Math.min(240,oldDist*Math.exp(e.deltaY*0.00085)));
    // cursor-anchored zoom: keep the point under the cursor stable
    const {dir}=screenRay(cam,x,y,r.width,r.height);
    const depth=V.dot(V.sub(cam.target,eye),fwd);
    const t=depth/Math.max(1e-6,V.dot(dir,fwd));
    if(t>0){
      const P=V.add(eye,V.mul(dir,t));
      cam.target=V.add(P,V.mul(V.sub(cam.target,P),newDist/oldDist));
    }
    cam.dist=newDist;
    opts.onChange&&opts.onChange();
  },{passive:false});

  const touches=new Map();
  canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touches.set(e.pointerId,e);});
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType!=='touch')return;
    if(touches.has(e.pointerId))touches.set(e.pointerId,e);
    if(touches.size===2){
      const [a,b]=[...touches.values()];
      const d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
      if(pinch)cam.dist=Math.max(8,Math.min(220,cam.dist*(pinch/d)));
      pinch=d;
      mode=null;
    }
  });
  const tclear=e=>{if(e.pointerType==='touch'){touches.delete(e.pointerId);if(touches.size<2)pinch=null;}};
  canvas.addEventListener('pointerup',tclear);
  canvas.addEventListener('pointercancel',tclear);

  return {
    frame(scene,W,H){
      if(!scene.objects.length){cam.target=[0,2,0];cam.dist=30;return;}
      let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
      for(const o of scene.objects){
        for(let i=0;i<3;i++){
          mn[i]=Math.min(mn[i],o.pos[i]-3);mx[i]=Math.max(mx[i],o.pos[i]+3);
        }
      }
      cam.target=[(mn[0]+mx[0])/2,(mn[1]+mx[1])/2,(mn[2]+mx[2])/2];
      const size=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]);
      cam.dist=Math.max(14,size*2.1);
    }
  };
}

/* ---------- sound (WebAudio, lazy) ---------- */
let actx=null, muted=false;
function ac(){
  if(!actx){
    try{actx=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return null;}
  }
  if(actx.state==='suspended')actx.resume().catch(()=>{});
  return actx;
}
function tone(freq,dur,type,gain,slideTo){
  if(muted)return;
  const a=ac(); if(!a)return;
  const o=a.createOscillator(), g=a.createGain();
  o.type=type||'sine'; o.frequency.value=freq;
  if(slideTo)o.frequency.exponentialRampToValueAtTime(Math.max(30,slideTo),a.currentTime+dur);
  g.gain.value=0;
  g.gain.linearRampToValueAtTime(gain||0.05,a.currentTime+0.012);
  g.gain.exponentialRampToValueAtTime(0.0001,a.currentTime+dur);
  o.connect(g);g.connect(a.destination);
  o.start();o.stop(a.currentTime+dur+0.03);
}
const sfx={
  get muted(){return muted;},
  set muted(v){muted=v;},
  click(){tone(880,0.05,'triangle',0.038);},
  add(){tone(520,0.07,'triangle',0.045,760);},
  del(){tone(300,0.08,'triangle',0.04,180);},
  grip(){tone(220,0.12,'square',0.03,420);},
  drop(){tone(420,0.12,'triangle',0.035,210);},
  hit(){tone(130,0.14,'sawtooth',0.045,70);},
  run(){tone(440,0.09,'triangle',0.04,660);},
  done(){tone(523,0.11,'triangle',0.05);setTimeout(()=>tone(659,0.11,'triangle',0.05),95);setTimeout(()=>tone(784,0.16,'triangle',0.05),190);},
  tick(){tone(1200,0.028,'sine',0.02);}
};

/* ---------- rAF render loop (dirty-flag) ---------- */
function loop(fn){
  let raf=null;
  function tick(){
    fn();
    raf=requestAnimationFrame(tick);
  }
  raf=requestAnimationFrame(tick);
  return ()=>cancelAnimationFrame(raf);
}

global.E={V,M,
  mesh:{box,cylinder,cone,sphere,torus,merge,Mesh},
  color:{hexRgb,rgbHex,shade},
  cam:{camPos,camAxes,screenRay,rayPlaneY},
  render,pick,bindOrbit,convexHull,sfx,loop};
})(window);
