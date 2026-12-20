/* hub page — entrance animation + hero canvas */
(function(){
  "use strict";
  const cards=document.querySelectorAll('.lab-card');
  cards.forEach((c,i)=>{
    c.style.opacity='0';c.style.transform='translateY(16px)';
    setTimeout(()=>{
      c.style.transition='opacity .5s ease, transform .5s ease';
      c.style.opacity='1';c.style.transform='none';
    },80+i*110);
  });

  /* hero: little robot drives across, waves arm, grid scrolls */
  const cv=document.getElementById('heroArt');
  if(!cv)return;
  const ctx=cv.getContext('2d');
  let t=0;
  function draw(){
    const W=cv.clientWidth,H=cv.clientHeight;
    if(W>4&&H>4){
      if(cv.width!==W*2){cv.width=W*2;cv.height=H*2;}
      ctx.setTransform(2,0,0,2,0,0);
      // bg
      const g=ctx.createLinearGradient(0,0,0,H);
      g.addColorStop(0,'#F0FDFA');g.addColorStop(1,'#F8FAFC');
      ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      // scrolling grid floor
      ctx.strokeStyle='rgba(13,148,136,0.12)';
      ctx.lineWidth=1;
      const off=(t*0.35)%28;
      for(let x=-28+off;x<W+28;x+=28){
        ctx.beginPath();ctx.moveTo(x,H*0.62);ctx.lineTo(x+(x-W/2)*0.35,H);ctx.stroke();
      }
      for(let y=H*0.62;y<H;y+=14+(y-H*0.62)*0.22){
        ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();
      }
      // moving robot
      const rx=W*0.5+Math.sin(t*0.012)*W*0.30;
      const ry=H*0.62;
      const bob=Math.sin(t*0.08)*1.6;
      // shadow
      ctx.fillStyle='rgba(13,148,136,0.12)';
      ctx.beginPath();ctx.ellipse(rx,ry+20,34,7,0,0,Math.PI*2);ctx.fill();
      // wheels
      const spin=t*0.12;
      for(const dx of [-18,18]){
        ctx.save();
        ctx.translate(rx+dx,ry+16+bob);
        ctx.rotate(spin);
        ctx.fillStyle='#292524';
        ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle='#A8A29E';ctx.lineWidth=2.4;
        ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(6,0);ctx.moveTo(0,-6);ctx.lineTo(0,6);ctx.stroke();
        ctx.restore();
      }
      // chassis
      const rg=ctx.createLinearGradient(rx,ry-16,rx,ry+14);
      rg.addColorStop(0,'#0D9488');rg.addColorStop(1,'#0F766E');
      ctx.fillStyle=rg;
      roundRect(ctx,rx-30,ry-12+bob,60,24,8);ctx.fill();
      // mast + eye
      ctx.fillStyle='#115E59';
      roundRect(ctx,rx-4,ry-34+bob,8,24,4);ctx.fill();
      const blink=(Math.sin(t*0.05)>-0.96);
      ctx.fillStyle='#FDE047';
      ctx.beginPath();ctx.arc(rx,ry-38+bob,6,0,Math.PI*2);ctx.fill();
      if(blink){
        ctx.fillStyle='#292524';
        ctx.beginPath();ctx.arc(rx,ry-38+bob,2.6,0,Math.PI*2);ctx.fill();
      }
      // waving arm
      const wave=Math.sin(t*0.06)*0.7;
      ctx.save();
      ctx.translate(rx+22,ry-12+bob);
      ctx.rotate(-0.9+wave);
      ctx.fillStyle='#14B8A6';
      roundRect(ctx,-3,0,6,26,3);ctx.fill();
      ctx.translate(0,26);
      ctx.rotate(0.9+wave*1.6);
      ctx.fillStyle='#5EEAD4';
      roundRect(ctx,-3,0,6,20,3);ctx.fill();
      ctx.restore();
      // floating chips
      const chips=['বানাও','প্রোগ্রাম','চালাও'];
      chips.forEach((c,i)=>{
        const cx=W*0.16+i*W*0.34, cy=H*0.20+Math.sin(t*0.025+i*2)*7;
        ctx.fillStyle='rgba(255,255,255,0.9)';
        roundRect(ctx,cx-34,cy-13,68,26,13);ctx.fill();
        ctx.strokeStyle='rgba(13,148,136,0.35)';ctx.lineWidth=1.2;ctx.stroke();
        ctx.fillStyle='#0F766E';
        ctx.font='600 12.5px sans-serif';
        ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText(c,cx,cy+1);
      });
    }
    t+=1;
    requestAnimationFrame(draw);
  }
  function roundRect(c,x,y,w,h,r){
    c.beginPath();
    c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
    c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
  }
  requestAnimationFrame(draw);
})();
