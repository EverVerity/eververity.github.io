const video=document.querySelector('video'), button=document.querySelector('button'),
 label=button.querySelector('span'), clock=document.querySelector('time'), link=document.querySelector('a');
let heard=false;
const go=()=>location.replace(link.href);
function update(){
 const on=!video.muted&&!video.paused;
 button.setAttribute('aria-pressed',String(on));
 label.textContent=on?'Mute':heard?'Sound on':'Play with sound';
}
video.ontimeupdate=()=>{
 const seconds=video.currentTime;
 document.getElementById('played').style.transform='scaleX('+Math.min(1,seconds/(video.duration||38))+')';
 clock.textContent='00:'+String(Math.floor(seconds)).padStart(2,'0')+' / 00:38';
};
video.onended=go;
video.onerror=()=>{button.hidden=true;clock.hidden=true;setTimeout(go,2700)};
video.onplaying=update;
video.onpause=update;
button.onclick=async()=>{
 if(!video.muted&&!video.paused){video.muted=true;update();return}
 if(!heard)video.currentTime=0;
 video.muted=false;
 try{await video.play();heard=true;update()}catch{video.muted=true;label.textContent='Play intro'}
};
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 video.muted=true;video.play().catch(()=>{if(!heard)update()});
}else{
 const fallback=setTimeout(go,5000);
 button.addEventListener('click',()=>clearTimeout(fallback),{once:true});
}
