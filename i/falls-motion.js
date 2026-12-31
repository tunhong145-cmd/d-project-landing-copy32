// Transparent, artwork-registered animation: units are the painting's coordinates.
window.mountFalls = function mountFalls(art, img) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
  art.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const { sin, cos, PI } = Math;
  const fract = n => n - Math.floor(n);
  const width = Math.min(1692,Math.max(860,Math.round(art.clientWidth*devicePixelRatio)));
  canvas.width = width;
  canvas.height = Math.round(width * (img.naturalHeight || 930) / (img.naturalWidth || 1692));
  ctx.setTransform(width/1692,0,0,canvas.height/930,0,0);

  // Soft, elliptical wash; cache offscreen so that the cloud edges stay velvety.
  function wash(r,g,b) {
    const brush = document.createElement('canvas');
    brush.width = brush.height = 192;
    const c = brush.getContext('2d');
    const color = c.createRadialGradient(96,96,0,96,96,96);
    for (const [p,a] of [[0,1],[.23,.86],[.56,.36],[.87,.035],[1,0]])
      color.addColorStop(p,'rgba('+r+','+g+','+b+','+a+')');
    c.fillStyle = color;
    c.fillRect(0,0,192,192);
    return (x,y,w,h,opacity) => {
      ctx.globalAlpha = Math.max(0, Math.min(opacity,1));
      ctx.drawImage(brush,x-w,y-h,2*w,2*h);
    };
  }
  const pearl = wash(255,250,236), light = wash(255,214,104), ice = wash(234,255,250);

  // S-shaped rolls with hairline contours echo the clouds in the painting.
  function vapor(x,y,size,tilt,opacity,phase) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(tilt);
    ctx.scale(size,size);
    pearl(-18,3,182,40,opacity*.57);
    for(let i=0;i<6;i++) {
      const wave = 1.53*i+phase;
      pearl(-102+i*41,6*sin(wave),70,20+6*cos(wave),opacity*.54);
    }
    ctx.strokeStyle = '#fffcec';
    for(let i=0;i<3;i++) {
      const yy=5*sin(phase+i*.31)+i*4;
      ctx.globalAlpha=opacity*(.58-i*.12);
      ctx.lineWidth=3-i*.65;
      ctx.beginPath();
      ctx.moveTo(-173,yy+8);
      ctx.bezierCurveTo(-97,-36+yy,-104,yy+29,-30,yy-3);
      ctx.bezierCurveTo(27,yy-27,44,yy+21,154,yy-6);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Each stream follows its own curved path; moving translucent strokes, not dots.
  function cascade(small,time) {
    ctx.save();
    ctx.lineCap='round';
    for(let n=0;n<(small?10:17);n++) {
      const u = n/(small?9:16), d = u-.5;
      const k = n*1.624+(small?2:0);
      const span = small?310:475;
      const cycle = fract(time*(.88+.19*sin(k))+.71*n);
      const z = cycle*cycle*.68+cycle*.32;
      const lower = 50+64*cycle+18*sin(k);
      const y = (small?492:302) + z*span;
      const shade = n%3===1;
      const grad=ctx.createLinearGradient(0,y-lower,0,y+lower*.56);
      const rgb=shade?'40,121,111':'255,255,255';
      for(const [p,a] of [[0,0],[.42,.45],[.69,1],[1,0]])
        grad.addColorStop(p,'rgba('+rgb+','+a+')');
      ctx.strokeStyle=grad;
      ctx.globalAlpha=(shade?.23:.91)*Math.min(1,sin(PI*cycle)*2.3);
      ctx.lineWidth=(small?4.1:6.6)+2.2*sin(k);
      ctx.beginPath();
      if(small) {
        ctx.moveTo(1552+d*32,480);
        ctx.bezierCurveTo(1493+d*29,540,1492+d*42,647,1480+d*47,766);
      } else {
        ctx.moveTo(1401+d*34,276);
        ctx.bezierCurveTo(1347+d*72,301,1353+d*78,500,1307+d*96+sin(k+time*3)*4,765);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function flash(x,y,scale,intensity) {
    if(intensity<.025) return;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(-.37);
    const s=scale*(.55+.45*intensity);
    light(0,0,52*s,32*s,intensity*.87);
    pearl(0,0,55*s,4*s,intensity);
    pearl(0,0,4*s,29*s,intensity);
    pearl(0,0,11*s,11*s,intensity);
    ctx.restore();
  }

  let t=0, target=0, drift=0, pulse=0, last=0, frame=0, shown=true;
  function paint(now) {
    frame=0;
    if(!canvas.isConnected || !shown || motion.matches || document.hidden) return;
    frame=requestAnimationFrame(paint);
    if(now-last<29) return;
    const delta=Math.min(.065,(now-last)/1000);
    last=now;
    t+=delta;
    drift+=(target-drift)*(1-Math.exp(-delta*3.7));
    pulse*=Math.exp(-delta*1.65);
    ctx.clearRect(0,0,1692,930);
    light(1318,133,215,189,.12+.07*cos(t*1.45)+.17*pulse);
    vapor(1208+124*sin(t*.45)+drift,145+10*sin(t*.87),1.23,.15,.63,t*.83);
    vapor(1081+74*cos(t*.56)+drift*.58,326,1.04,-.17,.44,t*.91);
    cascade(false,t);
    cascade(true,t+.47);
    vapor(1510+51*cos(t*.62)-drift*.41,371,1.03,-.15,.41,t*.88);
    vapor(1183+65*sin(t*.55)-drift*.85,458+6*cos(t),.94,-.31,.59,t*.89);
    for(let i=0;i<18;i++) {
      const side=i<11, p=fract(t*.55+i*.381);
      const a=(1-p)*.73;
      const x=(side?1294:1477)+sin(i*2.51)*(22+58*p);
      ice(x,780-p*(31+32*cos(i*.92)),35+p*45,18+p*29,a*(side?1:.7));
    }
    for(let i=0;i<14;i++) {
      const y=793+5.4*i, k=2.1*i;
      const x=1286+42*sin(k+t*.83)+10*cos(t*1.8+k);
      light(x,y,46+24*sin(k+t),2.7,.76+.2*sin(t*3+k));
      pearl(x+18,y,24,2,.54+.43*sin(t*2+k));
    }
    vapor(1119+67*cos(.6*t)-drift,708-14*sin(t*.7),1.02,-.34,.52,t*.72);
    flash(1568,321,1.08,Math.pow((1+cos(t*1.64-.96))*.5,10));
    flash(1121,603,1.19,Math.pow((1+cos(t*1.31-3.37))*.5,9));
    flash(1257,358,.8,Math.pow((1+cos(t*1.72-5.25))*.5,14));
    flash(1275,809,1.05,Math.min(1,pulse+.44*(1+cos(t*3))));
  }
  function sync() {
    cancelAnimationFrame(frame);
    canvas.hidden=motion.matches;
    if(shown && !motion.matches && !document.hidden) frame=requestAnimationFrame(paint);
  }
  new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;sync()}).observe(art);
  motion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  sync();
  let turn=1;
  return (ratio,months,cause)=>{
    if(cause==='term'||cause==='tap'||cause==='apply') turn*=-1;
    target=64*(ratio||0)+25*((months||60)-60)/300+turn*28;
    if(cause!=='init') pulse=1;
  };
};
