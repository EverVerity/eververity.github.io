'use strict';
const $=s=>document.querySelector(s), cut=$('#cut'), scene=$('.scene'), title=$('section'),
 btn=$('button'), audio=$('audio'), canvas=$('#fx'), c=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-clamp(x))**3;
let w,h,origin=performance.now(),sound=false,started=false,timer,epoch=0;
const lengthMs=6800,go=()=>location.replace($('a').href);
function resize(){
 w=innerWidth;h=$('main').clientHeight;
 const ratio=Math.min(devicePixelRatio,1.75);
 canvas.width=w*ratio;canvas.height=h*ratio;c.setTransform(ratio,0,0,ratio,0,0);
}
resize();addEventListener('resize',resize);
const rand=Math.random;
const rain=Array.from({length:430},()=>[rand(),rand(),.3+rand()**2]);
const glass=Array.from({length:44},()=>[rand(),rand(),rand()*3.8,1+rand()*3]);
const stars=Array.from({length:52},()=>[rand()*.47,.82+rand()*.15,rand()*7]);
const streaks=Array.from({length:125},()=>[rand()*Math.PI*2,rand(),rand()]);
function glow(x,y,r,a){
 let g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,'rgba(255,255,255,'+a+')');g.addColorStop(1,'rgba(255,255,255,0)');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function line(x,y,X,Y,width,a){
 c.strokeStyle='rgba(255,255,255,'+a+')';c.lineWidth=width;
 c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
}
const bolt=[];
function branch(x,y,dx,dy,n){
 for(let i=0;i<n;i++){
  let nx=x+dx+(rand()-.5)*.045,ny=y+dy*(.35+rand()*1.35);
  bolt.push([x,y,nx,ny,n>20?1.55:.62]);x=nx;y=ny;
  if(n>20&&i%8===3)branch(x,y,(rand()-.5)*.036,.013,9);
 }
}
branch(.32,-.03,-.003,.019,39);
function draw(t){
 c.clearRect(0,0,w,h);
 const wide=w/h>1.4;
 const imageWidth=Math.max(w,h*2),imageHeight=imageWidth/2;
 const px=x=>x*imageWidth+(w-imageWidth)*(wide?.70:.86);
 const py=y=>y*imageHeight+(h-imageHeight)*(wide?.38:.35);
 // A narrow panel expands around the eye, then breaks apart along an ink edge.
 const p=ease(t/1.25),s=clamp((t-1.9)/.55);
 cut.style.visibility=s===1?'hidden':'visible';
 if(s<1){
  const top=(1-p)*32,bot=100-(1-p)*53;
  const edge=115-135*s;
  cut.style.clipPath='polygon(0 '+top+'%, '+(edge+7)+'% '+top+'%, '+(edge-5)+'% 37%, '+edge+'% 34%, '+(edge-11)+'% 72%, '+(edge-4)+'% 63%, '+(edge-15)+'% '+bot+'%, 0 '+bot+'%)';
 }
 if(t<1.94){
  const cw=Math.max(w,h*1920/795),ch=cw*795/1920;
  const x=cw*.641+(w-cw)*(wide?.68:.66),y=ch*.364+(h-ch)*(wide?.38:.40);
  const pulse=Math.exp(-(((t-1.11)/.28)**2));
  glow(x,y,cw*.035,pulse*.64);
  for(let i=0;i<3;i++){
   const u=clamp((t-.6-i*.14)/.87);
   c.strokeStyle='rgba(255,255,255,'+Math.sin(Math.PI*u)*.53+')';c.lineWidth=1.1;
   c.beginPath();c.arc(x,y,cw*(.004+.029*u*u),0,2*Math.PI);c.stroke();
  }
 }
 const light=Math.exp(-Math.max(0,t-2.38)*4.8)*clamp((t-2.24)/.14);
 if(light>.004){
  glow(w*.22,h*.19,w*.92,.56*light);
  c.save();c.shadowColor='white';c.shadowBlur=9;
  for(const [x,y,X,Y,r] of bolt)if(y<(t-2.24)*6)line(x*w,y*h,X*w,Y*h,r,light);
  c.restore();
 }
 if(t>2.35){
  for(const [x,y,k] of stars)if(px(x)>0)glow(px(x),py(y),2+k,.2*(1+Math.sin(t*2+k)));
  const glint=Math.exp(-(((t-3.48)/.23)**2));
  if(glint>.001){
   let x=px(.795),y=py(.368),r=glint*38;
   glow(x,y,r,.85);line(x-r,y,x+r,y,1,glint);line(x,y-r*.55,x,y+r*.55,1,glint);
  }
 }
 const punch=Math.max(0,1-Math.abs(t-2.18)/.48);
 if(punch>0){
  c.save();c.translate(w*.65,h*.38);c.scale(w,h);
  for(let [a,k,b] of streaks){
   let r=.29+.36*k-.12*punch;
   c.rotate(a);c.fillStyle='rgba(255,255,255,'+(.7*punch*b)+')';
   c.beginPath();c.moveTo(r,0);c.lineTo(1,.002+b*.004);c.lineTo(1,-.001);c.fill();c.rotate(-a);
  }
  c.restore();
 }
 const drift=.15+.05*Math.sin(t);
 for(let i=0;i<Math.min(430,w*.46);i++){
  const [u,v,d]=rain[i],y=(v*(h+90)+t*770*d)%(h+90)-50;
  const x=u*(w+h*.24)-y*drift,dy=d*d*28;
  line(x,y,x-drift*dy,y+dy,.4+d*.58,.08+d*.22);
 }
 for(const [u,v,k,d] of glass){
  let life=(t+k)%3.8;if(life>2.7)continue;
  let a=Math.min(1,life*6)*clamp(2.7-life),x=u*w,y=v*h+d*life**3*1.4;
  c.strokeStyle='rgba(255,255,255,'+a*.56+')';c.lineWidth=1;
  c.beginPath();c.ellipse(x,y,d,d*(1.3+life*.38),.1,.1,2.6);c.stroke();
  line(x-d*.5,y-d,x,y-d,.75,a*.6);
 }
 title.classList.toggle('show',t>2.75);
 const ink=ease((t-2.75)/1.55)*125-10;
 title.style.clipPath='polygon(-10% -15%, '+ink+'% -15%, '+(ink-8)+'% 47%, '+ink+'% 44%, '+(ink-12)+'% 120%, -10% 120%)';
 document.body.style.setProperty('--fade',clamp((t-6.23)/.55));
}
function tick(now){
 if(!started)return;
 const t=Math.max(0,(now-origin)/1000);
 $('.track').style.transform='scaleX('+clamp(t/6.8)+')';
 if(!reduced)draw(t);
 if(t<6.8)requestAnimationFrame(tick);
}
function begin(){
 clearTimeout(timer);timer=setTimeout(go,lengthMs);
 origin=performance.now();
 if(!started){started=true;requestAnimationFrame(tick)}
}
btn.hidden=false;btn.style.display='flex';
function label(on){sound=on;btn.setAttribute('aria-pressed',String(on));$('button span').textContent=on?'Mute':'Play with sound'}
btn.onclick=async()=>{
 const token=++epoch;
 if(sound){audio.pause();label(false);return}
 audio.currentTime=0;label(true);begin();
 try{await audio.play();if(epoch===token&&sound){origin=performance.now()-audio.currentTime*1000;clearTimeout(timer);timer=setTimeout(go,Math.max(0,lengthMs-audio.currentTime*1000))}}
 catch{if(epoch===token){label(false);$('button span').textContent='Retry sound'}}
};
if(!reduced)document.body.classList.add('motion');
Promise.race([Promise.allSettled([...document.images].map(img=>img.decode())),new Promise(done=>setTimeout(done,1400))]).then(()=>{if(!started)begin()});
