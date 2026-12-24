const c=document.getElementById('c'),x=c.getContext('2d');
const calma=false; // animación siempre activa
const colores=['#ffd582','#ff5c73','#7fe0b0','#8fc7ff','#ffffff'];
let W,H,arbol=[],nieve=[],chispas=[],inicio=0;
const azar=(a,b)=>a+Math.random()*(b-a);
function medir(){
  const d=Math.min(devicePixelRatio||1,2);
  W=innerWidth;H=innerHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);
  arbol=[];
  for(let i=0;i<520;i++){
    const t=i/520; // 0 punta, 1 base
    arbol.push({t,a:i*2.39996,r:(.12+.88*((t*5)%1))*.35+t*.65,
      col:i%9===0?colores[1+(i/9|0)%4]:(i%3?'#3fbf7f':'#1f8f63'),tam:i%9===0?3.4:azar(1.2,2.6),f:azar(0,6)});
  }
  nieve=Array.from({length:Math.min(160,W/6)},()=>({x:azar(0,W),y:azar(0,H),r:azar(.6,2.4),f:azar(0,6)}));
}
function punto(px,py,r,col,al){x.globalAlpha=al;x.fillStyle=col;x.beginPath();x.arc(px,py,r,0,7);x.fill();}
function corazon(px,py,r,col,al){
  x.globalAlpha=al;x.fillStyle=col;x.beginPath();x.moveTo(px,py+r);
  x.bezierCurveTo(px-r*2,py-r*.3,px-r*.7,py-r*1.5,px,py-r*.4);
  x.bezierCurveTo(px+r*.7,py-r*1.5,px+r*2,py-r*.3,px,py+r);x.fill();
}
function estrella(px,py,R){
  x.globalAlpha=1;x.fillStyle='#ffd582';x.shadowColor='#ffb83d';x.shadowBlur=30;x.beginPath();
  for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?R*.45:R;x.lineTo(px+Math.cos(a)*r,py+Math.sin(a)*r);}
  x.fill();x.shadowBlur=0;
}
function deseo(px,py){
  const col=colores[Math.random()*4|0];
  for(let i=0;i<50;i++){const a=azar(0,6.28),v=azar(.5,4);chispas.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vida:1,col});}
}
function pintar(ahora){
  x.clearRect(0,0,W,H);
  if(!inicio && !document.hidden) inicio=ahora;
  const seg=inicio?(ahora-inicio)/1000:0, giro=calma?0:seg*.35;
  const alto=H*.46, arriba=H*.27, ancho=Math.min(W*.38,alto*.45);
  // luna, resplandor, nieve del suelo y regalos
  x.shadowColor='#fff3c4';x.shadowBlur=40;punto(W*.12,H*.07,18,'#fff3c4',1);x.shadowBlur=0;
  for(let i=0;i<40;i++) punto((i*137.5)%W,(i*89.3)%(H*.7),1.3,'#fff',.35+.3*Math.sin(seg*2+i));
  const halo=x.createRadialGradient(W/2,arriba+alto*.6,0,W/2,arriba+alto*.6,alto*.7);
  halo.addColorStop(0,'#ffcf7044');halo.addColorStop(1,'#ffcf7000');
  x.globalAlpha=1;x.fillStyle=halo;x.fillRect(0,0,W,H);
  const suelo=arriba+alto+H*.035;
  x.globalAlpha=.9;x.fillStyle='#dbe7ff';x.beginPath();x.ellipse(W/2,suelo+8,ancho*1.3,14,0,0,7);x.fill();
  [[-.75,34,'#c22f45'],[-.38,24,'#d9a94e'],[.42,28,'#7a4fb5'],[.78,36,'#c22f45']].forEach(([d,t,col])=>{
    const gx=W/2+d*ancho-t/2;x.globalAlpha=1;x.fillStyle=col;x.fillRect(gx,suelo-t+8,t,t);
    x.fillStyle='#ffe3a3';x.fillRect(gx+t/2-2,suelo-t+8,4,t);x.fillRect(gx,suelo-t/2+6,t,4);
  });
  if(!calma) for(let i=0;i<12;i++){const y=H-((seg*(18+i%4*7)+i*97)%(H+40));corazon((i*.618%1)*W+Math.sin(seg+i)*14,y,5+i%3*2,'#ff7d96',.55);}
  const luz=Math.min(Math.max(seg-1,0)/5,1); // espera 1 s y se arma en 5 s
  x.globalAlpha=1;x.fillStyle='#8a5a3b';x.fillRect(W/2-9,arriba+alto,18,H*.035);
  for(const p of arbol){
    if(1-p.t>luz) continue; // se enciende de abajo hacia arriba
    const a=p.a+giro, z=Math.sin(a);
    const px=W/2+Math.cos(a)*p.r*ancho, py=arriba+p.t*alto+z*p.r*10;
    const brillo=.65+.35*z, titila=p.tam>3?.7+.3*Math.sin(seg*3+p.f):1;
    if(p.tam>3) punto(px,py,p.tam*3,p.col,.18*titila);
    punto(px,py,p.tam,p.col,brillo*titila);
  }
  if(luz===1) estrella(W/2,arriba-8,17+(calma?0:Math.sin(seg*2)*2));
  for(const n of nieve){
    if(!calma){n.y+=n.r*.4;n.x+=Math.sin(seg+n.f)*.3;if(n.y>H){n.y=-5;n.x=azar(0,W);}}
    punto(n.x,n.y,n.r,'#f5f8ff',.75);
  }
  chispas=chispas.filter(s=>(s.vida-=.014)>0);
  for(const s of chispas){s.x+=s.vx;s.y+=s.vy;s.vy+=.035;s.vx*=.98;corazon(s.x,s.y,4,s.col,s.vida);}
  requestAnimationFrame(pintar);
}
const velo=document.getElementById('velo'),abrir=document.getElementById('abrir'),cerrar=document.getElementById('cerrar');
const deseos=['Que se cumplan tus sueños','Salud para ti y los tuyos','Mucha alegría en tu hogar','Que nunca te falte una sonrisa','Paz para tu corazón'];
let n=0;
c.addEventListener('pointerdown',e=>{deseo(e.clientX,e.clientY);document.getElementById('pista').textContent=deseos[n++%deseos.length];});
abrir.onclick=()=>{velo.classList.add('ver');cerrar.focus({preventScroll:true});deseo(W*.25,H*.3);deseo(W*.75,H*.25);};
const ocultar=()=>{velo.classList.remove('ver');abrir.focus();};
cerrar.onclick=ocultar;
addEventListener('keydown',e=>{if(e.key==='Escape'&&velo.classList.contains('ver'))ocultar();});
addEventListener('resize',medir);
medir();requestAnimationFrame(pintar);

// música
const cancion=document.getElementById('cancion'),musica=document.getElementById('musica');
function estado(){const si=!cancion.paused;musica.classList.toggle('sonando',si);musica.setAttribute('aria-pressed',si);}
cancion.addEventListener('play',estado);
cancion.addEventListener('pause',estado);
musica.onclick=()=>cancion.paused?cancion.play().catch(()=>{}):cancion.pause();
abrir.addEventListener('click',()=>cancion.play().catch(()=>{}));
